import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { MapPin, PackageCheck } from 'lucide-react';
import { ViewportCanvas } from './CanvasWrapper';
import { SoftShadowPlane } from './SoftShadowPlane';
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
 * Builds a monotonically descending, gentle S-curve map route around `[data-route-block]` elements.
 * Every horizontal crossover descends smoothly across the gap (never flat y=const) so scroll
 * animation stays silky-smooth with zero sudden jumps.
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

  const minLeft = Math.min(...blocks.map((b) => b.left));
  const maxRight = Math.max(...blocks.map((b) => b.right));

  const leftCorridor = minLeft > 72 ? minLeft * 0.5 : 22;
  const rightCorridor = docW - maxRight > 72 ? maxRight + (docW - maxRight) * 0.5 : docW - 22;

  const points = [];
  const pushPt = (x, y) => {
    const last = points[points.length - 1];
    if (!last || y > last.y + 8) {
      points.push(new THREE.Vector3(x, y, 0));
    }
  };

  const heroBlock = blocks[0];
  let currentSide = 'right';
  const startY = heroBlock.bottom + 24;
  pushPt(rightCorridor, startY);

  const stopWaypoints = [];

  for (let i = 1; i < blocks.length; i++) {
    const prev = blocks[i - 1];
    const curr = blocks[i];

    const verticalGap = curr.top - prev.bottom;
    const gapY = (prev.bottom + curr.top) * 0.5;
    const currX = currentSide === 'right' ? rightCorridor : leftCorridor;
    const hasCleanCrossoverGap = verticalGap >= 72;
    const nextSide = hasCleanCrossoverGap
      ? currentSide === 'right'
        ? 'left'
        : 'right'
      : currentSide;
    const nextX = nextSide === 'right' ? rightCorridor : leftCorridor;

    const prevSafeBottom = Math.max(startY + 20, prev.bottom - 10);
    if (prevSafeBottom < gapY - 30) {
      pushPt(currX, prevSafeBottom);
    }

    if (hasCleanCrossoverGap) {
      // Wide, lazy S-curve descent across generous inter-section gaps
      const halfSlope = Math.min(80, Math.max(34, verticalGap * 0.44));
      const spanX = nextX - currX;
      pushPt(currX, gapY - halfSlope);
      pushPt(currX + spanX * 0.25, gapY - halfSlope * 0.45);
      pushPt(currX + spanX * 0.5, gapY);
      pushPt(currX + spanX * 0.75, gapY + halfSlope * 0.45);
      pushPt(nextX, gapY + halfSlope);
    }

    const midY = (curr.top + curr.bottom) * 0.5;
    const safeTopY = Math.max(gapY + 22, curr.top + 28);
    if (safeTopY < midY - 16) {
      pushPt(nextX, safeTopY);
    }
    pushPt(nextX, midY);

    if (curr.height > 180) {
      pushPt(nextX, Math.max(midY + 24, curr.bottom - 28));
    }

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

  const lastBlock = blocks[blocks.length - 1];
  const endY = Math.min(docH - 125, lastBlock.bottom + 42);
  const lastX = currentSide === 'right' ? rightCorridor : leftCorridor;
  pushPt(lastX, Math.max(endY - 36, lastBlock.bottom - 10));
  pushPt((lastX + docW * 0.5) * 0.5, endY - 16);
  pushPt(docW * 0.5, endY);

  const finalStopMeta = MAP_STOPS[MAP_STOPS.length - 1];
  const existingFinal = stopWaypoints.findIndex((s) => s.id === finalStopMeta.id);
  if (existingFinal >= 0) {
    stopWaypoints[existingFinal] = { ...finalStopMeta, x: docW * 0.5, y: endY };
  } else {
    stopWaypoints.push({ ...finalStopMeta, x: docW * 0.5, y: endY });
  }

  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.35);

  // IMPORTANT: getSpacedPoints uses arc-length parameterization (getPointAt), matching getPointAt(u) in useFrame!
  const samples = 500;
  const sampledPts = curve.getSpacedPoints(samples);
  const svgPath = sampledPts
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const yTable = sampledPts.map((pt, i) => ({ t: i / samples, y: pt.y }));

  const stopsWithT = stopWaypoints.map((sw) => {
    let bestT = 0;
    let bestDist = Infinity;
    for (let i = 0; i <= samples; i++) {
      const p = sampledPts[i];
      const d = Math.hypot(p.x - sw.x, p.y - sw.y);
      if (d < bestDist) {
        bestDist = d;
        bestT = i / samples;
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
  // Binary search for fast O(log N) lookup every frame
  let lo = 0;
  let hi = table.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (table[mid].y <= targetY) lo = mid;
    else hi = mid;
  }
  const prev = table[lo];
  const curr = table[hi];
  const span = Math.max(0.0001, curr.y - prev.y);
  const frac = THREE.MathUtils.clamp((targetY - prev.y) / span, 0, 1);
  return prev.t + (curr.t - prev.t) * frac;
}

function screenToWorld(sx, sy, winW, winH, camera) {
  const dist = camera.position.z;
  const fovRad = THREE.MathUtils.degToRad(camera.fov);
  const visH = 2 * dist * Math.tan(fovRad / 2);
  const visW = visH * (winW / Math.max(1, winH));
  return {
    wx: (sx / Math.max(1, winW) - 0.5) * visW,
    wy: (0.5 - sy / Math.max(1, winH)) * visH,
  };
}

const ptScratch = new THREE.Vector3();
const tanScratch = new THREE.Vector3();

/**
 * Zero-React-Rerender 3D Route Truck:
 * Uses frame-rate-independent THREE.MathUtils.damp for silk-smooth scroll gliding, steering,
 * wheel rotation, door hinges, and cargo loading with zero React reconciliations per scroll tick.
 */
function MapRouteTruck3D({ routeRef, onStatusChange }) {
  const { camera } = useThree();
  const rootRef = useRef();
  const yawRef = useRef();
  const pitchRef = useRef();
  const bodySpringRef = useRef();
  const leftDoorRef = useRef();
  const rightDoorRef = useRef();
  const wheelRefs = useRef([]);
  const cargoRefs = useRef([]);
  const incomingCrateRef = useRef();
  const incomingMatRef = useRef();
  const dockRingRef = useRef();
  const dockRingMatRef = useRef();

  const lastScrollYRef = useRef(0);
  const wheelSpeedRef = useRef(1.2);
  const smoothTRef = useRef(0);
  const facingDirRef = useRef(1); // +1 facing right, -1 facing left
  const suspensionOffsetRef = useRef(0);
  const suspensionVelRef = useRef(0);
  const lastVisibleRef = useRef(false);
  const lastLoadedRef = useRef(0);
  const lastStopIdxRef = useRef(-1);
  const lastFinishedRef = useRef(false);

  const boxTex = useSeSBoxTexture();

  useFrame((state, rawDelta) => {
    const route = routeRef.current;
    if (!route || !rootRef.current) return;

    const delta = Math.min(rawDelta, 0.05);
    const tClock = state.clock.elapsedTime;
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const scrollY = window.scrollY;
    const scrollVel = Math.abs(scrollY - lastScrollYRef.current) / Math.max(0.001, delta);
    lastScrollYRef.current = scrollY;

    const focusDocY = scrollY + winH * 0.52;
    const visible = focusDocY >= route.startY - 30 && scrollY > 180;
    rootRef.current.visible = visible;

    if (!visible) {
      smoothTRef.current = 0;
      if (lastVisibleRef.current) {
        lastVisibleRef.current = false;
        lastLoadedRef.current = 0;
        lastStopIdxRef.current = -1;
        lastFinishedRef.current = false;
        onStatusChange({ visible: false, loaded: 0, activeStop: null, finished: false });
      }
      return;
    }

    // Tight high-responsiveness damp along exact spline keeps truck glued right on the road line
    const rawT = getTForDocY(route, focusDocY);
    smoothTRef.current = THREE.MathUtils.damp(smoothTRef.current, rawT, 18, delta);
    const u = smoothTRef.current;

    route.curve.getPointAt(u, ptScratch);
    route.curve.getTangentAt(u, tanScratch);

    const screenX = ptScratch.x;
    const screenY = ptScratch.y - scrollY;
    const { wx, wy } = screenToWorld(screenX, screenY, winW, winH, camera);

    rootRef.current.position.set(wx, wy, 0);

    const baseScale = winW < 640 ? 0.36 : winW < 1024 ? 0.44 : winW < 1280 ? 0.52 : 0.62;
    rootRef.current.scale.setScalar(baseScale);

    const loadingStops = route.stops.slice(0, 6);
    let currentStop = -1;
    let passedCount = 0;
    for (let i = 0; i < loadingStops.length; i++) {
      const st = loadingStops[i].t;
      if (Math.abs(u - st) < 0.036) {
        currentStop = i;
      }
      if (u >= st + 0.02) {
        passedCount = i + 1;
      }
    }
    const finalStop = route.stops[route.stops.length - 1];
    const isFinished = finalStop ? u >= finalStop.t - 0.02 : false;
    if (isFinished) passedCount = loadingStops.length;

    const isLoading = currentStop !== -1;
    const doorsOpen = isLoading || isFinished;

    cargoRefs.current.forEach((slot, idx) => {
      if (!slot) return;
      const shouldShow = idx < passedCount;
      slot.visible = shouldShow;
      if (shouldShow) {
        const s = THREE.MathUtils.damp(slot.scale.x, 1, 10, delta);
        slot.scale.setScalar(s);
      } else {
        slot.scale.setScalar(0.01);
      }
    });

    // Trigger tactile suspension dip when a new cargo load lands inside the baú!
    if (passedCount > lastLoadedRef.current) {
      suspensionVelRef.current = -0.65;
    }

    if (bodySpringRef.current) {
      // Critically damped spring bounce + subtle road vibration
      const springForce = -48 * suspensionOffsetRef.current - 9.5 * suspensionVelRef.current;
      suspensionVelRef.current += springForce * delta;
      suspensionOffsetRef.current += suspensionVelRef.current * delta;
      const roadHum = isLoading ? 0 : Math.sin(tClock * 11) * 0.008;
      bodySpringRef.current.position.y = suspensionOffsetRef.current + roadHum;
    }

    if (
      !lastVisibleRef.current ||
      passedCount !== lastLoadedRef.current ||
      currentStop !== lastStopIdxRef.current ||
      isFinished !== lastFinishedRef.current
    ) {
      lastVisibleRef.current = true;
      lastLoadedRef.current = passedCount;
      lastStopIdxRef.current = currentStop;
      lastFinishedRef.current = isFinished;
      onStatusChange({
        visible: true,
        loaded: passedCount,
        activeStop: currentStop >= 0 ? loadingStops[currentStop] : null,
        finished: isFinished,
      });
    }

    // Smooth upright 3D vehicle steering (roof always UP, turns cleanly left <-> right via Y-axis yaw!)
    if (tanScratch.x > 0.16) facingDirRef.current = 1;
    else if (tanScratch.x < -0.16) facingDirRef.current = -1;

    if (yawRef.current) {
      let targetYaw;
      if (isLoading || isFinished) {
        // Angle slightly rear-quarter toward camera so open baú & incoming crate are clearly visible
        targetYaw = facingDirRef.current > 0 ? -0.95 : -Math.PI + 0.95;
      } else {
        // Dynamic 3/4 view turning smoothly between right-facing and left-facing through front 3/4
        const curveBias = THREE.MathUtils.clamp(tanScratch.x, -1, 1);
        targetYaw =
          facingDirRef.current > 0
            ? -0.45 + (1 - Math.abs(curveBias)) * -0.25
            : -Math.PI + 0.45 + (1 - Math.abs(curveBias)) * 0.25;
      }
      yawRef.current.rotation.y = THREE.MathUtils.damp(
        yawRef.current.rotation.y,
        targetYaw,
        6.5,
        delta
      );
    }

    if (pitchRef.current) {
      // Gentle downhill pitch along road slope without ever tipping past -24 degrees
      const slopeRatio = THREE.MathUtils.clamp(
        tanScratch.y / Math.max(0.25, Math.abs(tanScratch.x) + Math.abs(tanScratch.y)),
        0,
        1
      );
      const targetPitch = isLoading || isFinished ? -0.05 : -slopeRatio * 0.36;
      pitchRef.current.rotation.z = THREE.MathUtils.damp(
        pitchRef.current.rotation.z,
        targetPitch,
        6.5,
        delta
      );
    }

    const targetSpin = isLoading ? 0.15 : Math.min(14, scrollVel * 0.008 + 1.25);
    wheelSpeedRef.current = THREE.MathUtils.damp(wheelSpeedRef.current, targetSpin, 6, delta);
    wheelRefs.current.forEach((w) => {
      if (w) w.rotation.z -= delta * wheelSpeedRef.current;
    });

    const targetDoor = doorsOpen ? 2.1 : 0;
    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.damp(
        leftDoorRef.current.rotation.y,
        -targetDoor,
        7.5,
        delta
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = THREE.MathUtils.damp(
        rightDoorRef.current.rotation.y,
        targetDoor,
        7.5,
        delta
      );
    }

    // Update crate colors directly without triggering React render
    const activeColor = currentStop >= 0 ? MAP_STOPS[currentStop].color : '#d99b26';
    if (incomingMatRef.current) {
      incomingMatRef.current.color.set(activeColor);
      incomingMatRef.current.emissive.set(activeColor);
    }
    if (dockRingMatRef.current) {
      dockRingMatRef.current.color.set(activeColor);
    }

    if (incomingCrateRef.current) {
      if (isLoading) {
        incomingCrateRef.current.visible = true;
        const stopT = loadingStops[currentStop].t;
        const localU = THREE.MathUtils.clamp((u - (stopT - 0.036)) / 0.072, 0, 1);
        const animU = localU * 0.72 + ((tClock * 0.65) % 1) * 0.28;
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

  return (
    <>
      <ambientLight intensity={1.05} />
      <directionalLight position={[6, 9, 10]} intensity={1.7} color="#ffffff" />
      <directionalLight position={[-6, -4, 6]} intensity={0.85} color="#1e6bb8" />
      <pointLight position={[0, 2, 6]} intensity={0.9} color="#f0b840" distance={20} />

      <group ref={rootRef} visible={false}>
        {/* Gentle elevated 3/4 isometric tilt, upright roof ALWAYS up */}
        <group rotation={[0.3, 0, 0]}>
          <group ref={yawRef} rotation={[0, -0.45, 0]}>
            <group ref={pitchRef}>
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

            {/* Suspended Body Group (Chassis, Cab & Baú with cargo bounce) */}
            <group ref={bodySpringRef}>
            <mesh position={[-0.1, 0.4, 0]}>
              <boxGeometry args={[3.5, 0.12, 0.72]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0.72, 0.34, 0.42]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.13, 0.13, 0.46, 16]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Rear Bumper & LED Tail Lights */}
            <RoundedBox position={[-1.95, 0.28, 0]} args={[0.08, 0.09, 1.02]} radius={0.02} smoothness={2}>
              <meshStandardMaterial color="#1e293b" />
            </RoundedBox>
            {[-0.4, 0.4].map((tz, ti) => (
              <mesh key={`tl-${ti}`} position={[-1.99, 0.36, tz]}>
                <boxGeometry args={[0.03, 0.07, 0.16]} />
                <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.6} />
              </mesh>
            ))}

            {/* Sculpted White Cab with Sun Visor, Mirrors, Grille & Roof Markers */}
            <RoundedBox position={[1.25, 0.92, 0]} args={[0.92, 0.96, 0.98]} radius={0.09} smoothness={3}>
              <meshStandardMaterial color="#ffffff" roughness={0.22} />
            </RoundedBox>
            <RoundedBox position={[1.1, 1.48, 0]} rotation={[0, 0, 0.28]} args={[0.62, 0.22, 0.92]} radius={0.05} smoothness={2}>
              <meshStandardMaterial color="#f8fafc" roughness={0.24} />
            </RoundedBox>
            {/* Sun Visor + 3 Amber Clearance LEDs */}
            <RoundedBox position={[1.71, 1.32, 0]} rotation={[0, 0, -0.15]} args={[0.12, 0.06, 0.96]} radius={0.02} smoothness={2}>
              <meshStandardMaterial color="#0f172a" />
            </RoundedBox>
            {[-0.28, 0, 0.28].map((az, ai) => (
              <mesh key={`amb-${ai}`} position={[1.7, 1.37, az]}>
                <boxGeometry args={[0.03, 0.028, 0.07]} />
                <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={2.0} />
              </mesh>
            ))}
            {/* Windshield & Side Mirrors */}
            <RoundedBox position={[1.68, 1.08, 0]} args={[0.08, 0.42, 0.88]} radius={0.02} smoothness={2}>
              <meshStandardMaterial color="#0b1526" roughness={0.08} metalness={0.86} />
            </RoundedBox>
            {[-0.56, 0.56].map((mz, mi) => (
              <RoundedBox key={`mir-${mi}`} position={[1.64, 1.08, mz]} args={[0.08, 0.22, 0.06]} radius={0.02} smoothness={2}>
                <meshStandardMaterial color="#0f172a" />
              </RoundedBox>
            ))}
            {/* Slatted Grille + Emblem + Headlights */}
            <RoundedBox position={[1.71, 0.7, 0]} args={[0.05, 0.3, 0.64]} radius={0.02} smoothness={2}>
              <meshStandardMaterial color="#181c24" />
            </RoundedBox>
            <mesh position={[1.74, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.075, 0.075, 0.03, 16]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.2} />
            </mesh>
            {[-0.36, 0.36].map((hz, hi) => (
              <mesh key={hi} position={[1.71, 0.54, hz]}>
                <boxGeometry args={[0.04, 0.1, 0.16]} />
                <meshStandardMaterial color="#ffffff" emissive="#fde68a" emissiveIntensity={2.4} />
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

              {/* Pre-mounted Cargo Slots toggled smoothly via refs (Zero React re-renders) */}
              {CARGO_SLOT_POSITIONS.map(([cx, cy, cz], idx) => (
                <group
                  key={idx}
                  ref={(el) => (cargoRefs.current[idx] = el)}
                  position={[cx, cy, cz]}
                  visible={false}
                >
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
            </group>

            <mesh ref={dockRingRef} position={[-2.2, 0.08, 0.88]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
              <ringGeometry args={[0.25, 0.38, 24]} />
              <meshBasicMaterial ref={dockRingMatRef} color="#d99b26" transparent opacity={0.85} />
            </mesh>
            <group ref={incomingCrateRef} visible={false}>
              <RoundedBox args={[0.46, 0.44, 0.44]} radius={0.04} smoothness={2}>
                <meshStandardMaterial
                  ref={incomingMatRef}
                  color="#d99b26"
                  emissive="#d99b26"
                  emissiveIntensity={0.45}
                  roughness={0.35}
                />
              </RoundedBox>
              <mesh position={[0, 0.23, 0]}>
                <boxGeometry args={[0.42, 0.02, 0.09]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            </group>

            <SoftShadowPlane position={[0, 0.01, 0]} scale={[4.8, 2.2]} opacity={0.28} />
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

/**
 * Memoized static SVG road layer so scroll status updates NEVER re-render the 440-point path!
 */
const RouteMapSvg = React.memo(({ routeLayout }) => {
  if (!routeLayout) return null;
  return (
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
          opacity="0.82"
          className="ses-route-flow"
        />

        {routeLayout.stops.map((stop) => (
          <g key={stop.id} transform={`translate(${stop.x}, ${stop.y})`}>
            <circle
              r={18}
              fill="rgba(30, 107, 184, 0.08)"
              stroke="#1e6bb8"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <circle r={7} fill="#ffffff" stroke="#081b38" strokeWidth="2.5" />
          </g>
        ))}
      </svg>
    </div>
  );
});

export function MapRouteExperience({ containerRef }) {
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
    const el = containerRef?.current;
    const updateRoute = () => {
      const data = buildObstacleAvoidanceRoute(el);
      if (data) {
        routeRef.current = data;
        setRouteLayout(data);
      }
    };

    updateRoute();
    const t1 = setTimeout(updateRoute, 350);
    const t2 = setTimeout(updateRoute, 1000);
    window.addEventListener('resize', updateRoute, { passive: true });

    let ro = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        updateRoute();
      });
      ro.observe(el);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', updateRoute);
      if (ro) ro.disconnect();
    };
  }, [containerRef]);

  return (
    <>
      <RouteMapSvg routeLayout={routeLayout} />

      <div className="pointer-events-none fixed inset-0 z-[2]">
        <ViewportCanvas camera={{ position: [0, 0, 14], fov: 40 }} dpr={[1, 1.35]} shadows={false} alwaysActive>
          <MapRouteTruck3D routeRef={routeRef} onStatusChange={handleStatusChange} />
        </ViewportCanvas>
      </div>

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
