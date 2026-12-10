import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { MapPin, PackageCheck } from 'lucide-react';
import { ViewportCanvas } from './CanvasWrapper';
import { useSeSBoxTexture } from './TruckModel3D';

export const MAP_STOPS = [
  { id: 'quem-somos', label: 'Quem Somos', cargo: 'Segurança & Agilidade', color: '#d99b26' },
  { id: 'servicos', label: 'Serviços', cargo: 'Direto & Dedicado', color: '#1e6bb8' },
  { id: 'como-funciona', label: 'Como Funciona', cargo: 'Triagem Fracionada', color: '#081b38' },
  { id: 'base-rj', label: 'Base RJ', cargo: 'Roteirização RJ', color: '#5aa5e6' },
  { id: 'solucoes', label: 'Soluções', cargo: 'Operação Sob Medida', color: '#f0b840' },
  { id: 'clientes', label: 'Clientes', cargo: 'Parcerias Corporativas', color: '#10b981' },
  { id: 'contato', label: 'Destino Final', cargo: 'Entrega & Cotação', color: '#1e6bb8' },
];

const CARGO_SLOT_POSITIONS = [
  [0.52, -0.34, -0.22],
  [0.52, -0.34, 0.22],
  [0.02, -0.34, -0.22],
  [0.02, -0.34, 0.22],
  [-0.48, -0.34, -0.22],
  [-0.48, -0.34, 0.22],
];

/**
 * Builds an obstacle-avoiding map spline that wraps STRICTLY AROUND every `[data-route-block]`
 * (text blocks, cards, photos, and 3D service scenes), crossing horizontally ONLY through the empty
 * vertical gaps between elements and running vertically along outer page corridors.
 */
function buildObstacleAvoidanceRoute(containerEl) {
  if (!containerEl) return null;

  const docW = Math.max(320, containerEl.clientWidth || window.innerWidth);
  const docH = Math.max(1200, containerEl.scrollHeight);
  const containerTop = containerEl.getBoundingClientRect().top + window.scrollY;

  const rawBlocks = Array.from(containerEl.querySelectorAll('[data-route-block]'));
  const blocks = rawBlocks
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        id: el.getAttribute('data-route-block') || '',
        stopId: el.getAttribute('data-stop-id') || '',
        top: r.top + window.scrollY - containerTop,
        bottom: r.bottom + window.scrollY - containerTop,
        left: r.left,
        right: r.right,
        height: r.height,
      };
    })
    .filter((b) => b.height > 20)
    .sort((a, b) => a.top - b.top);

  if (blocks.length < 2) return null;

  // Compute safe outer left & right corridors strictly outside all content blocks
  const minLeft = Math.min(...blocks.map((b) => b.left));
  const maxRight = Math.max(...blocks.map((b) => b.right));

  const leftCorridor = minLeft > 72 ? minLeft * 0.5 : 22;
  const rightCorridor = docW - maxRight > 72 ? maxRight + (docW - maxRight) * 0.5 : docW - 22;

  const points = [];
  const pushPt = (x, y) => {
    const last = points[points.length - 1];
    if (!last || Math.hypot(x - last.x, y - last.y) > 12) {
      points.push(new THREE.Vector3(x, y, 0));
    }
  };

  // Start in the gap right below the Hero block on the right corridor
  const heroBlock = blocks[0];
  let currentSide = 'right';
  const startY = heroBlock.bottom + 32;
  pushPt(rightCorridor, startY);

  const stopWaypoints = [];

  for (let i = 1; i < blocks.length; i++) {
    const prev = blocks[i - 1];
    const curr = blocks[i];

    const verticalGap = curr.top - prev.bottom;
    const gapY =
      verticalGap > 16
        ? (prev.bottom + curr.top) * 0.5
        : Math.max(prev.bottom + 8, curr.top - 8);

    const currX = currentSide === 'right' ? rightCorridor : leftCorridor;
    const hasCleanCrossoverGap = verticalGap >= 52;
    const nextSide = hasCleanCrossoverGap
      ? currentSide === 'right'
        ? 'left'
        : 'right'
      : currentSide;
    const nextX = nextSide === 'right' ? rightCorridor : leftCorridor;

    // Anchor strictly along the outer lane past the bottom of the previous block
    if (prev.bottom - 24 > startY) {
      pushPt(currX, Math.min(gapY - 18, prev.bottom - 16));
    }

    if (hasCleanCrossoverGap) {
      // Cross horizontally strictly inside the empty gap between blocks with flat anchor points
      const spanX = nextX - currX;
      pushPt(currX, gapY);
      pushPt(currX + spanX * 0.22, gapY);
      pushPt(currX + spanX * 0.5, gapY);
      pushPt(currX + spanX * 0.78, gapY);
      pushPt(nextX, gapY);
    }

    // Anchor down the outer corridor strictly outside the current block
    const safeTopY = Math.max(gapY + 18, curr.top + 24);
    const midY = (curr.top + curr.bottom) * 0.5;
    const safeBottomY = Math.max(midY + 16, curr.bottom - 24);

    pushPt(nextX, safeTopY);
    pushPt(nextX, midY);
    if (curr.height > 140) {
      pushPt(nextX, safeBottomY);
    }

    // Place the map waypoint pin strictly on the outer corridor beside this section
    if (curr.stopId) {
      const meta = MAP_STOPS.find((m) => m.id === curr.stopId);
      if (meta && !stopWaypoints.some((sw) => sw.id === meta.id)) {
        stopWaypoints.push({
          ...meta,
          x: nextX,
          y: midY,
        });
      }
    }

    currentSide = nextSide;
  }

  // Final loop past last block into clean open space above footer
  const lastBlock = blocks[blocks.length - 1];
  const endY = Math.min(docH - 125, lastBlock.bottom + 36);
  const lastX = currentSide === 'right' ? rightCorridor : leftCorridor;
  pushPt(lastX, endY - 16);
  pushPt(docW * 0.5, endY);

  // Ensure Contact stop sits right at final arrival if present
  const finalStopMeta = MAP_STOPS[MAP_STOPS.length - 1];
  const existingFinal = stopWaypoints.findIndex((s) => s.id === finalStopMeta.id);
  if (existingFinal >= 0) {
    stopWaypoints[existingFinal] = { ...finalStopMeta, x: docW * 0.5, y: endY };
  } else {
    stopWaypoints.push({ ...finalStopMeta, x: docW * 0.5, y: endY });
  }

  // Smooth curve with low tension (0.28) so corners wrap around elements without bowing inward into text
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.28);

  const samples = 420;
  const sampledPts = curve.getPoints(samples);
  const svgPath = sampledPts
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  // Table mapping arc-length t -> y so truck stays locked to viewport scroll position
  const yTable = sampledPts.map((pt, i) => ({ t: i / samples, y: pt.y }));

  const stopsWithT = stopWaypoints.map((sw) => {
    let bestT = 0;
    let bestDist = Infinity;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const p = curve.getPointAt(t);
      const d = Math.hypot(p.x - sw.x, p.y - sw.y);
      if (d < bestDist) {
        bestDist = d;
        bestT = t;
      }
    }
    return { ...sw, t: bestT };
  });

  return {
    docW,
    docH,
    startY,
    endY,
    curve,
    yTable,
    svgPath,
    stops: stopsWithT,
  };
}

function getTForDocY(route, targetY) {
  const table = route.yTable;
  if (!table || table.length === 0) return 0;
  if (targetY <= table[0].y) return 0;
  if (targetY >= table[table.length - 1].y) return 1;
  for (let i = 1; i < table.length; i++) {
    if (table[i].y >= targetY) {
      const prev = table[i - 1];
      const curr = table[i];
      const span = Math.max(0.0001, curr.y - prev.y);
      const frac = THREE.MathUtils.clamp((targetY - prev.y) / span, 0, 1);
      return prev.t + (curr.t - prev.t) * frac;
    }
  }
  return 1;
}

/**
 * Maps screen pixels (sx, sy) to Three.js world coordinates (wx, wy, 0)
 */
function screenToWorld(sx, sy, winW, winH, camera) {
  const dist = camera.position.z;
  const fovRad = THREE.MathUtils.degToRad(camera.fov);
  const visH = 2 * dist * Math.tan(fovRad / 2);
  const visW = visH * (winW / Math.max(1, winH));
  const wx = (sx / Math.max(1, winW) - 0.5) * visW;
  const wy = (0.5 - sy / Math.max(1, winH)) * visH;
  return { wx, wy };
}

/**
 * 3D SeS Truck following the obstacle-avoiding map curve, loading crates at each stop
 */
function MapRouteTruck3D({ routeRef, onStatusChange }) {
  const { camera } = useThree();
  const rootRef = useRef();
  const orientRef = useRef();
  const leftDoorRef = useRef();
  const rightDoorRef = useRef();
  const wheelRefs = useRef([]);
  const incomingCrateRef = useRef();
  const dockRingRef = useRef();

  const lastScrollYRef = useRef(0);
  const wheelSpeedRef = useRef(1.2);
  const smoothTRef = useRef(0);
  const loadedRef = useRef(0);
  const stopIdxRef = useRef(-1);

  const [loadedCount, setLoadedCount] = useState(0);
  const [activeStopIdx, setActiveStopIdx] = useState(-1);
  const boxTex = useSeSBoxTexture();

  useFrame((state, delta) => {
    const route = routeRef.current;
    if (!route || !rootRef.current) return;

    const tClock = state.clock.elapsedTime;
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const scrollY = window.scrollY;
    const scrollVel = Math.abs(scrollY - lastScrollYRef.current);
    lastScrollYRef.current = scrollY;

    const focusDocY = scrollY + winH * 0.54;
    const visible = focusDocY >= route.startY - 40 && scrollY > 180;
    rootRef.current.visible = visible;

    if (!visible) {
      if (loadedRef.current !== 0 || stopIdxRef.current !== -1) {
        loadedRef.current = 0;
        stopIdxRef.current = -1;
        setLoadedCount(0);
        setActiveStopIdx(-1);
        onStatusChange({ visible: false, loaded: 0, activeStop: null, finished: false });
      }
      return;
    }

    // Lookup exact spline parameter matching the vertical viewport center along the route
    const rawT = getTForDocY(route, focusDocY);

    smoothTRef.current = THREE.MathUtils.lerp(smoothTRef.current, rawT, Math.min(1, delta * 7.5));
    const u = smoothTRef.current;

    const pt = route.curve.getPointAt(u);
    const tan = route.curve.getTangentAt(u);

    const screenX = pt.x;
    const screenY = pt.y - scrollY;
    const { wx, wy } = screenToWorld(screenX, screenY, winW, winH, camera);

    rootRef.current.position.set(wx, wy, 0);

    // Compact size so truck fits cleanly inside the map lanes & gaps without touching elements
    const baseScale = winW < 640 ? 0.36 : winW < 1024 ? 0.44 : winW < 1280 ? 0.48 : 0.58;
    rootRef.current.scale.setScalar(baseScale);

    const loadingStops = route.stops.slice(0, 6);
    let currentStop = -1;
    let passedCount = 0;
    for (let i = 0; i < loadingStops.length; i++) {
      const st = loadingStops[i].t;
      if (Math.abs(u - st) < 0.036) {
        currentStop = i;
      }
      if (u >= st + 0.022) {
        passedCount = i + 1;
      }
    }
    const finalStop = route.stops[route.stops.length - 1];
    const isFinished = finalStop ? u >= finalStop.t - 0.02 : false;
    if (isFinished) passedCount = loadingStops.length;

    if (passedCount !== loadedRef.current || currentStop !== stopIdxRef.current) {
      loadedRef.current = passedCount;
      stopIdxRef.current = currentStop;
      setLoadedCount(passedCount);
      setActiveStopIdx(currentStop);
      onStatusChange({
        visible: true,
        loaded: passedCount,
        activeStop: currentStop >= 0 ? loadingStops[currentStop] : null,
        finished: isFinished,
      });
    }

    const isLoading = currentStop !== -1;
    const doorsOpen = isLoading || isFinished;

    if (orientRef.current) {
      const targetAngle = Math.atan2(-tan.y, tan.x);
      let diff = targetAngle - orientRef.current.rotation.z;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      orientRef.current.rotation.z += diff * Math.min(1, delta * 7);
    }

    const targetSpin = isLoading ? 0.1 : Math.min(12, scrollVel * 0.25 + 1.2);
    wheelSpeedRef.current = THREE.MathUtils.lerp(wheelSpeedRef.current, targetSpin, delta * 6);
    wheelRefs.current.forEach((w) => {
      if (w) w.rotation.z -= delta * wheelSpeedRef.current;
    });

    const targetDoor = doorsOpen ? 2.1 : 0;
    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        leftDoorRef.current.rotation.y,
        -targetDoor,
        delta * 6
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        rightDoorRef.current.rotation.y,
        targetDoor,
        delta * 6
      );
    }

    if (incomingCrateRef.current) {
      if (isLoading) {
        incomingCrateRef.current.visible = true;
        const stopT = loadingStops[currentStop].t;
        const localU = THREE.MathUtils.clamp((u - (stopT - 0.036)) / 0.07, 0, 1);
        const animU = localU * 0.7 + ((tClock * 0.7) % 1) * 0.3;
        const ease = animU * animU * (3 - 2 * animU);
        incomingCrateRef.current.position.set(
          THREE.MathUtils.lerp(-2.2, -0.55, ease),
          THREE.MathUtils.lerp(0.25, 0.72, ease) + Math.sin(ease * Math.PI) * 0.72,
          THREE.MathUtils.lerp(0.88, 0, ease)
        );
        incomingCrateRef.current.rotation.y = ease * Math.PI;
        incomingCrateRef.current.scale.setScalar(1 - ease * 0.32);
      } else {
        incomingCrateRef.current.visible = false;
      }
    }

    if (dockRingRef.current) {
      dockRingRef.current.visible = isLoading;
      dockRingRef.current.scale.setScalar(1 + Math.sin(tClock * 4.5) * 0.1);
    }
  });

  const activeColor = activeStopIdx >= 0 ? MAP_STOPS[activeStopIdx].color : '#d99b26';

  return (
    <>
      <ambientLight intensity={1.05} />
      <directionalLight position={[6, 9, 10]} intensity={1.7} color="#ffffff" />
      <directionalLight position={[-6, -4, 6]} intensity={0.85} color="#1e6bb8" />
      <pointLight position={[0, 2, 6]} intensity={0.9} color="#f0b840" distance={20} />

      <group ref={rootRef} visible={false}>
        <group ref={orientRef}>
          <group rotation={[0.72, 0, 0]}>
            {[1.18, 0.35, -0.95, -1.48].map((ax, ai) => (
              <React.Fragment key={ai}>
                {[0.48, -0.48].map((az, zi) => (
                  <group
                    key={`${ai}-${zi}`}
                    ref={(el) => (wheelRefs.current[ai * 2 + zi] = el)}
                    position={[ax, 0.22, az]}
                  >
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.22, 0.22, 0.14, 18]} />
                      <meshStandardMaterial color="#111827" roughness={0.85} />
                    </mesh>
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.13, 0.13, 0.15, 14]} />
                      <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
                    </mesh>
                  </group>
                ))}
              </React.Fragment>
            ))}

            <mesh position={[-0.1, 0.4, 0]}>
              <boxGeometry args={[3.5, 0.12, 0.72]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0.72, 0.34, 0.42]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.13, 0.13, 0.46, 16]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
            </mesh>

            <RoundedBox position={[1.25, 0.92, 0]} args={[0.92, 0.96, 0.98]} radius={0.09} smoothness={3}>
              <meshStandardMaterial color="#ffffff" roughness={0.22} />
            </RoundedBox>
            <RoundedBox position={[1.1, 1.48, 0]} rotation={[0, 0, 0.28]} args={[0.62, 0.22, 0.92]} radius={0.05} smoothness={2}>
              <meshStandardMaterial color="#f8fafc" roughness={0.24} />
            </RoundedBox>
            <RoundedBox position={[1.68, 1.06, 0]} args={[0.08, 0.44, 0.88]} radius={0.02} smoothness={2}>
              <meshStandardMaterial color="#0b1526" roughness={0.08} metalness={0.86} />
            </RoundedBox>
            {[-0.36, 0.36].map((hz, hi) => (
              <mesh key={hi} position={[1.71, 0.56, hz]}>
                <boxGeometry args={[0.04, 0.1, 0.16]} />
                <meshStandardMaterial color="#ffffff" emissive="#fde68a" emissiveIntensity={2.2} />
              </mesh>
            ))}

            <group position={[-0.65, 1.05, 0]}>
              <mesh position={[0, -0.58, 0]}>
                <boxGeometry args={[2.56, 0.06, 1.04]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
              <RoundedBox position={[0, 0.58, 0]} args={[2.58, 0.06, 1.06]} radius={0.02} smoothness={2}>
                <meshStandardMaterial color="#f8fafc" roughness={0.28} />
              </RoundedBox>
              <mesh position={[1.26, 0, 0]}>
                <boxGeometry args={[0.06, 1.18, 1.04]} />
                <meshStandardMaterial color="#f1f5f9" />
              </mesh>

              <mesh position={[0, 0, 0.51]}>
                <boxGeometry args={[2.56, 1.16, 0.04]} />
                <meshStandardMaterial map={boxTex} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0, -0.51]} rotation={[0, Math.PI, 0]}>
                <boxGeometry args={[2.56, 1.16, 0.04]} />
                <meshStandardMaterial map={boxTex} roughness={0.3} />
              </mesh>

              {CARGO_SLOT_POSITIONS.slice(0, loadedCount).map(([cx, cy, cz], idx) => (
                <group key={idx} position={[cx, cy, cz]}>
                  <mesh position={[0, -0.21, 0]}>
                    <boxGeometry args={[0.42, 0.05, 0.38]} />
                    <meshStandardMaterial color="#9a6b38" />
                  </mesh>
                  <RoundedBox args={[0.4, 0.38, 0.36]} radius={0.03} smoothness={2}>
                    <meshStandardMaterial color={MAP_STOPS[idx].color} roughness={0.4} />
                  </RoundedBox>
                  <mesh position={[0, 0.195, 0]}>
                    <boxGeometry args={[0.36, 0.014, 0.07]} />
                    <meshStandardMaterial color="#fef3c7" />
                  </mesh>
                </group>
              ))}

              <group ref={rightDoorRef} position={[-1.27, 0, 0.51]}>
                <RoundedBox position={[0, 0, -0.255]} args={[0.05, 1.14, 0.51]} radius={0.015} smoothness={2}>
                  <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
                </RoundedBox>
              </group>
              <group ref={leftDoorRef} position={[-1.27, 0, -0.51]}>
                <RoundedBox position={[0, 0, 0.255]} args={[0.05, 1.14, 0.51]} radius={0.015} smoothness={2}>
                  <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
                </RoundedBox>
              </group>
            </group>

            <mesh ref={dockRingRef} position={[-2.2, 0.08, 0.88]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
              <ringGeometry args={[0.25, 0.38, 24]} />
              <meshBasicMaterial color={activeColor} transparent opacity={0.85} />
            </mesh>
            <group ref={incomingCrateRef} visible={false}>
              <RoundedBox args={[0.46, 0.44, 0.44]} radius={0.04} smoothness={2}>
                <meshStandardMaterial
                  color={activeColor}
                  emissive={activeColor}
                  emissiveIntensity={0.45}
                  roughness={0.35}
                />
              </RoundedBox>
              <mesh position={[0, 0.23, 0]}>
                <boxGeometry args={[0.42, 0.02, 0.09]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            </group>

            <ContactShadows position={[0, 0.01, 0]} opacity={0.24} scale={6} blur={2.0} resolution={256} color="#081b38" />
          </group>
        </group>
      </group>
    </>
  );
}

/**
 * Full-page Obstacle-Avoiding Map Route Experience:
 * Wraps the road and 3D truck strictly AROUND `[data-route-block]` elements using side lanes & horizontal gaps.
 */
export function MapRouteExperience({ containerRef }) {
  const { scrollYProgress } = useScroll();
  const routeRef = useRef(null);
  const [routeLayout, setRouteLayout] = useState(null);
  const [status, setStatus] = useState({
    visible: false,
    loaded: 0,
    activeStop: null,
    finished: false,
  });

  const handleStatusChange = useCallback((next) => {
    setStatus(next);
  }, []);

  useEffect(() => {
    const updateRoute = () => {
      const data = buildObstacleAvoidanceRoute(containerRef?.current);
      if (data) {
        routeRef.current = data;
        setRouteLayout(data);
      }
    };

    updateRoute();
    const t1 = setTimeout(updateRoute, 400);
    const t2 = setTimeout(updateRoute, 1200);
    window.addEventListener('resize', updateRoute, { passive: true });
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', updateRoute);
    };
  }, [containerRef]);

  useMotionValueEvent(scrollYProgress, 'change', () => {
    if (!routeRef.current && containerRef?.current) {
      const data = buildObstacleAvoidanceRoute(containerRef.current);
      if (data) {
        routeRef.current = data;
        setRouteLayout(data);
      }
    }
  });

  return (
    <>
      {/* 1. Full-Document Map Road Wrapping Around All Elements (z-[1]) */}
      {routeLayout && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
          <svg
            width={routeLayout.docW}
            height={routeLayout.docH}
            viewBox={`0 0 ${routeLayout.docW} ${routeLayout.docH}`}
            className="h-full w-full"
          >
            <path
              d={routeLayout.svgPath}
              fill="none"
              stroke="rgba(30, 107, 184, 0.08)"
              strokeWidth="56"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={routeLayout.svgPath}
              fill="none"
              stroke="rgba(30, 107, 184, 0.28)"
              strokeWidth="30"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={routeLayout.svgPath}
              fill="none"
              stroke="rgba(246, 250, 255, 0.96)"
              strokeWidth="24"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={routeLayout.svgPath}
              fill="none"
              stroke="#d99b26"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="12 12"
              opacity="0.78"
            />

            {routeLayout.stops.map((stop, idx) => {
              const isPassed = status.loaded > idx;
              const isActive = status.activeStop?.id === stop.id;
              return (
                <g key={stop.id} transform={`translate(${stop.x}, ${stop.y})`}>
                  <circle
                    r={isActive ? 24 : 18}
                    fill={isActive ? 'rgba(217, 155, 38, 0.16)' : 'rgba(30, 107, 184, 0.08)'}
                    stroke={isActive ? '#d99b26' : isPassed ? '#1e6bb8' : '#94a3b8'}
                    strokeWidth="2"
                    strokeDasharray={isActive ? 'none' : '4 4'}
                  />
                  <circle
                    r={7}
                    fill={isActive ? '#d99b26' : isPassed ? '#1e6bb8' : '#ffffff'}
                    stroke="#081b38"
                    strokeWidth="2.5"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* 2. Full-Viewport 3D Truck Canvas Following the Obstacle-Avoiding Road (z-[2]) */}
      <div className="pointer-events-none fixed inset-0 z-[2]">
        <ViewportCanvas camera={{ position: [0, 0, 14], fov: 40 }} dpr={[1, 1.5]} shadows={false}>
          <MapRouteTruck3D routeRef={routeRef} onStatusChange={handleStatusChange} />
        </ViewportCanvas>
      </div>

      {/* 3. Subtle Bottom-Left Route Telemetry Pill */}
      {status.visible && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-4 left-4 z-40 hidden items-center gap-2.5 rounded-full border border-ses-blue/25 bg-white/95 px-3.5 py-2 shadow-lg backdrop-blur-md sm:inline-flex"
        >
          {status.finished ? (
            <MapPin className="h-4 w-4 text-emerald-600" />
          ) : (
            <PackageCheck
              className={`h-4 w-4 ${status.activeStop ? 'text-ses-gold animate-bounce' : 'text-ses-blue'}`}
            />
          )}
          <span className="text-xs font-bold text-ses-navy">
            {status.finished ? (
              <>Destino Final • {status.loaded}/6 cargas entregues</>
            ) : status.activeStop ? (
              <>
                Parada: {status.activeStop.label} •{' '}
                <span className="text-ses-blue">+{status.activeStop.cargo}</span>
              </>
            ) : (
              <>
                Em rota pelo mapa • <span className="text-ses-gold">{status.loaded}/6 cargas</span>
              </>
            )}
          </span>
        </motion.div>
      )}
    </>
  );
}
