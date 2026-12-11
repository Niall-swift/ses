import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ViewportCanvas } from './CanvasWrapper';
import { SoftShadowPlane } from './SoftShadowPlane';
import { MiniDeliveryVan, MiniForklift, MiniSeSTruck, PalletCargo } from './TruckModel3D';

const wrap01 = (v) => ((v % 1) + 1) % 1;

function DioramaLighting({ accent = '#d99b26' }) {
  return (
    <>
      <ambientLight intensity={0.98} />
      <directionalLight position={[6, 11, 7]} intensity={1.75} color="#ffffff" />
      <directionalLight position={[-6, 5, -5]} intensity={0.9} color="#1e6bb8" />
      <pointLight position={[0, 3.8, 2.5]} intensity={0.9} color={accent} distance={14} />
    </>
  );
}

/**
 * 01. TRANSPORTE DIRETO:
 * Flat architectural express highway corridor connecting Origin Coleta Bay directly to
 * Client Distribution Hub, with grounded non-stop SeS Truck and dock forklift.
 */
function DiretoScene({ scrollProgress }) {
  const groupRef = useRef();
  const truckRef = useRef();
  const pulseRefs = useRef([]);
  const dockForkliftRef = useRef();
  const radarDishRef = useRef();
  const smoothPRef = useRef(0.35);

  // Ground-hugging S-curve expressway directly from Origin dock to Client receiving bay
  const roadCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.15, 0.065, 0.38),
        new THREE.Vector3(-0.75, 0.065, 0.16),
        new THREE.Vector3(0.75, 0.065, -0.16),
        new THREE.Vector3(2.15, 0.065, -0.38),
      ]),
    []
  );

  // Thin flattened asphalt road slab + yellow express centerline
  const roadDeckGeom = useMemo(() => {
    const geom = new THREE.TubeGeometry(roadCurve, 56, 0.34, 8, false);
    geom.scale(1, 0.08, 1);
    return geom;
  }, [roadCurve]);

  const roadShoulderGeom = useMemo(() => {
    const geom = new THREE.TubeGeometry(roadCurve, 56, 0.4, 8, false);
    geom.scale(1, 0.055, 1);
    return geom;
  }, [roadCurve]);

  const laneLineGeom = useMemo(() => {
    const geom = new THREE.TubeGeometry(roadCurve, 56, 0.028, 6, false);
    geom.scale(1, 0.12, 1);
    return geom;
  }, [roadCurve]);

  useEffect(
    () => () => {
      roadDeckGeom.dispose();
      roadShoulderGeom.dispose();
      laneLineGeom.dispose();
    },
    [roadDeckGeom, roadShoulderGeom, laneLineGeom]
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = THREE.MathUtils.clamp(scrollProgress ? scrollProgress.get() : 0.35, 0, 1);
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.0, delta);
    const p = smoothPRef.current;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        (p - 0.5) * 0.46,
        6.0,
        delta
      );
    }

    // Upright flat highway travel from origin bay to client bay
    const u = wrap01(p * 0.72 + t * 0.11);
    if (truckRef.current) {
      const pos = roadCurve.getPointAt(u);
      const tan = roadCurve.getTangentAt(u);
      truckRef.current.position.set(pos.x, 0.09, pos.z);
      truckRef.current.rotation.set(0, Math.atan2(-tan.z, tan.x), 0);
      // Fade scale smoothly at dock ends to avoid abrupt teleport pop
      const edgeScale = Math.min(1, Math.min(u / 0.1, (1 - u) / 0.1)) * 0.62;
      truckRef.current.scale.setScalar(Math.max(0.01, edgeScale));
    }

    pulseRefs.current.forEach((pMesh, pi) => {
      if (!pMesh) return;
      const pu = wrap01(p * 1.1 + t * 0.38 + pi * 0.33);
      const pt = roadCurve.getPointAt(pu);
      pMesh.position.set(pt.x, 0.11, pt.z);
    });

    if (dockForkliftRef.current) {
      dockForkliftRef.current.position.z = -0.35 + Math.sin(t * 1.8) * 0.2;
    }
    if (radarDishRef.current) {
      radarDishRef.current.rotation.y += delta * 1.4;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      <DioramaLighting accent="#d99b26" />

      {/* Clean Architectural Base Plinth */}
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[3.55, 3.65, 0.03, 64]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.42, 3.52, 64]} />
        <meshBasicMaterial color="#1e6bb8" transparent opacity={0.28} />
      </mesh>

      {/* Flattened Ground-Level Express Corridor Highway */}
      <mesh geometry={roadShoulderGeom} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>
      <mesh geometry={roadDeckGeom} position={[0, 0.06, 0]}>
        <meshStandardMaterial color="#0f2e5c" roughness={0.5} metalness={0.18} />
      </mesh>
      <mesh geometry={laneLineGeom} position={[0, 0.088, 0]}>
        <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={0.95} />
      </mesh>

      {/* Glowing Express Data Pulses Along Highway Centerline */}
      {[0, 1, 2].map((pi) => (
        <mesh key={`pb-${pi}`} ref={(el) => (pulseRefs.current[pi] = el)}>
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.8} />
        </mesh>
      ))}

      {/* Point A: Origin Industrial Dispatch Warehouse */}
      <group position={[-2.65, 0.03, 0.42]}>
        <RoundedBox position={[0, 0.56, 0]} args={[1.25, 1.12, 1.42]} radius={0.04} smoothness={3}>
          <meshStandardMaterial color="#081b38" roughness={0.35} metalness={0.18} />
        </RoundedBox>
        <RoundedBox position={[0, 1.16, 0]} args={[1.34, 0.1, 1.5]} radius={0.025} smoothness={2}>
          <meshStandardMaterial color="#d99b26" roughness={0.35} />
        </RoundedBox>
        {/* Dock Gate, Roll-up Door & Weather Canopy */}
        <mesh position={[0.6, 0.4, 0]}>
          <boxGeometry args={[0.08, 0.72, 0.78]} />
          <meshStandardMaterial color="#1e6bb8" roughness={0.38} />
        </mesh>
        <mesh position={[0.74, 0.8, 0]} rotation={[0, 0, -0.14]}>
          <boxGeometry args={[0.34, 0.05, 0.92]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.25} />
        </mesh>
        {[-0.44, 0.44].map((bz, bi) => (
          <mesh key={bi} position={[0.72, 0.15, bz]}>
            <cylinderGeometry args={[0.03, 0.03, 0.28, 8]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
        ))}
        <PalletCargo position={[0.88, 0.01, 0.52]} scale={0.44} />
        <group ref={dockForkliftRef} position={[0.92, 0.01, -0.35]}>
          <MiniForklift rotation={[0, Math.PI / 6, 0]} scale={0.5} />
        </group>
      </group>

      {/* Point B: Client Receiving Hub with Glass Curtain Wall */}
      <group position={[2.65, 0.03, -0.42]}>
        <RoundedBox position={[0, 0.66, 0]} args={[1.28, 1.32, 1.4]} radius={0.05} smoothness={3}>
          <meshStandardMaterial color="#f1f5f9" roughness={0.26} />
        </RoundedBox>
        {[-0.36, 0, 0.36].map((gz, gi) => (
          <mesh key={gi} position={[-0.65, 0.78, gz]}>
            <boxGeometry args={[0.04, 0.82, 0.28]} />
            <meshStandardMaterial color="#1e6bb8" roughness={0.12} metalness={0.8} />
          </mesh>
        ))}
        <RoundedBox position={[0, 1.36, 0]} args={[1.36, 0.11, 1.48]} radius={0.03} smoothness={2}>
          <meshStandardMaterial color="#1e6bb8" />
        </RoundedBox>
        <mesh position={[-0.76, 0.44, 0]}>
          <boxGeometry args={[0.28, 0.05, 0.94]} />
          <meshStandardMaterial color="#081b38" />
        </mesh>
        <PalletCargo position={[-0.86, 0.01, 0.52]} scale={0.42} />
        {/* Roof Telemetry Antenna */}
        <group ref={radarDishRef} position={[0, 1.54, 0]}>
          <mesh position={[0, -0.06, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.18, 10]} />
            <meshStandardMaterial color="#081b38" />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.4} />
          </mesh>
        </group>
      </group>

      {/* Grounded Non-Stop SeS Box Truck */}
      <group ref={truckRef}>
        <MiniSeSTruck scale={1} />
      </group>

      <SoftShadowPlane position={[0, 0, 0]} scale={[7.4, 4.0]} opacity={0.26} />
    </group>
  );
}

/**
 * 02. CARGA DEDICADA:
 * Precision dedicated showcase plinth, architectural SeS Telemetry Inspection Gantry Arch,
 * exclusive SeS Box Truck, staged palletized load, and clean GPS telemetry beacon.
 */
function DedicadaScene({ scrollProgress }) {
  const turntableRef = useRef();
  const scanBarRef = useRef();
  const haloRingRef = useRef();
  const satOrbitRef = useRef();
  const smoothPRef = useRef(0.4);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = THREE.MathUtils.clamp(scrollProgress ? scrollProgress.get() : 0.4, 0, 1);
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.0, delta);
    const p = smoothPRef.current;

    if (turntableRef.current) {
      turntableRef.current.rotation.y = THREE.MathUtils.damp(
        turntableRef.current.rotation.y,
        t * 0.22 + (p - 0.5) * 1.15,
        5.5,
        delta
      );
    }

    if (scanBarRef.current) {
      scanBarRef.current.position.x = Math.sin(t * 1.45 + p * 3) * 1.15;
    }

    if (haloRingRef.current) {
      haloRingRef.current.scale.setScalar(1 + Math.sin(t * 2.4) * 0.025);
    }

    if (satOrbitRef.current) {
      satOrbitRef.current.rotation.y = t * 0.65 + p * 2.4;
    }
  });

  return (
    <group position={[0, -0.52, 0]}>
      <DioramaLighting accent="#1e6bb8" />

      <group ref={turntableRef}>
        {/* Stepped Architectural Showcase Plinth */}
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[2.18, 2.32, 0.08, 56]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.085, 0]}>
          <cylinderGeometry args={[1.95, 2.02, 0.025, 56]} />
          <meshStandardMaterial color="#e8f1fb" roughness={0.35} />
        </mesh>
        {/* Dedicated Bay Perimeter Striping & Corner Bollards */}
        <mesh ref={haloRingRef} position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.96, 2.05, 64]} />
          <meshBasicMaterial color="#d99b26" transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.35, 2.46, 64]} />
          <meshBasicMaterial color="#1e6bb8" transparent opacity={0.32} />
        </mesh>

        {/* Dedicated Reserved Bay Yellow Safety Bollards */}
        {[
          [-1.45, 0.1, 0.85],
          [-1.45, 0.1, -0.85],
          [1.45, 0.1, 0.85],
          [1.45, 0.1, -0.85],
        ].map(([bx, by, bz], i) => (
          <group key={i} position={[bx, by, bz]}>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.042, 0.048, 0.32, 12]} />
              <meshStandardMaterial color="#081b38" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.06, 12]} />
              <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={0.65} />
            </mesh>
          </group>
        ))}

        {/* Exclusive Sculpted SeS Box Truck */}
        <MiniSeSTruck position={[0.08, 0.1, 0]} scale={1.24} wheelSpeed={0} />

        {/* Dedicated Wrapped Cargo Pallet Staged Beside Bay */}
        <PalletCargo position={[-1.08, 0.1, 1.05]} scale={0.5} />
        <PalletCargo position={[1.15, 0.1, -1.02]} scale={0.48} color="#1e6bb8" />

        {/* Overhead Architectural SeS Telemetry Gantry Portal */}
        <group position={[0, 0.1, 0]}>
          {[-1.12, 1.12].map((gz, gi) => (
            <RoundedBox key={gi} position={[0, 0.92, gz]} args={[0.14, 1.84, 0.14]} radius={0.02} smoothness={2}>
              <meshStandardMaterial color="#081b38" metalness={0.45} roughness={0.35} />
            </RoundedBox>
          ))}
          <RoundedBox position={[0, 1.84, 0]} args={[0.18, 0.14, 2.4]} radius={0.03} smoothness={2}>
            <meshStandardMaterial color="#1e6bb8" metalness={0.35} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 1.93, 0]}>
            <boxGeometry args={[0.12, 0.04, 1.65]} />
            <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.1} />
          </mesh>
        </group>

        {/* Moving Light Scanner Bar Sweeping Dedicated Vehicle */}
        <group ref={scanBarRef} position={[0, 1.72, 0]}>
          <mesh>
            <boxGeometry args={[0.06, 0.05, 1.95]} />
            <meshStandardMaterial color="#5aa5e6" emissive="#1e6bb8" emissiveIntensity={1.8} />
          </mesh>
          <mesh position={[0, -0.68, 0]}>
            <planeGeometry args={[0.03, 1.32]} />
            <meshBasicMaterial color="#5aa5e6" transparent opacity={0.18} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>

      {/* Clean Single High-Orbit GPS Satellite Ring (Subtle, Non-Obstructing) */}
      <group ref={satOrbitRef} position={[0, 2.35, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.65, 0.015, 8, 64]} />
          <meshBasicMaterial color="#1e6bb8" transparent opacity={0.28} />
        </mesh>
        <group position={[1.65, 0, 0]}>
          <RoundedBox args={[0.2, 0.12, 0.14]} radius={0.02} smoothness={2}>
            <meshStandardMaterial color="#d99b26" metalness={0.75} roughness={0.25} />
          </RoundedBox>
          <mesh position={[0, 0, 0.2]}>
            <boxGeometry args={[0.14, 0.015, 0.22]} />
            <meshStandardMaterial color="#1e6bb8" emissive="#1e6bb8" emissiveIntensity={0.65} />
          </mesh>
          <mesh position={[0, 0, -0.2]}>
            <boxGeometry args={[0.14, 0.015, 0.22]} />
            <meshStandardMaterial color="#1e6bb8" emissive="#1e6bb8" emissiveIntensity={0.65} />
          </mesh>
        </group>
      </group>

      <SoftShadowPlane position={[0, 0, 0]} scale={[5.6, 5.2]} opacity={0.26} />
    </group>
  );
}

/**
 * 03. TRANSPORTE FRACIONADO:
 * Synchronized Y-branch Sorting Hub: infeed roller conveyor -> barcode scanner gantry ->
 * diverter lanes -> non-colliding forklift shuttle loading docked SeS truck.
 */
function FracionadoScene({ scrollProgress }) {
  const groupRef = useRef();
  const boxesRef = useRef([]);
  const diverterRefs = useRef([]);
  const forkliftRef = useRef();
  const scanBeamRef = useRef();
  const smoothPRef = useRef(0.4);

  const boxColors = ['#d99b26', '#1e6bb8', '#081b38', '#5aa5e6', '#f0b840', '#1e6bb8'];
  const rollerXs = useMemo(() => Array.from({ length: 12 }, (_, i) => -2.25 + i * 0.24), []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = THREE.MathUtils.clamp(scrollProgress ? scrollProgress.get() : 0.4, 0, 1);
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.0, delta);
    const p = smoothPRef.current;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        (p - 0.5) * 0.42,
        6.0,
        delta
      );
    }

    // Smooth parcel sorting cycle along conveyor with soft scale fade-in & fade-out (no teleport pop)
    boxesRef.current.forEach((box, idx) => {
      if (!box) return;
      const u = wrap01(t * 0.16 + p * 0.85 + idx / boxColors.length);
      const x = THREE.MathUtils.lerp(-2.35, 1.55, u);
      const branchSign = idx % 2 === 0 ? 1 : -1;
      const branchT = THREE.MathUtils.smoothstep(u, 0.52, 0.82);
      const z = branchSign * branchT * 0.52;

      box.position.set(x, 0.4, z);
      const fadeIn = THREE.MathUtils.smoothstep(u, 0.0, 0.1);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(u, 0.88, 1.0);
      box.scale.setScalar(Math.max(0.01, Math.min(fadeIn, fadeOut)));
    });

    diverterRefs.current.forEach((arm, idx) => {
      if (!arm) return;
      const baseAngle = idx === 0 ? -0.38 : 0.38;
      arm.rotation.y = baseAngle + Math.sin(t * 2.2 + idx * Math.PI) * 0.12;
    });

    // Forklift approaches truck rear cleanly in reverse-in-aisle cycle (no 180° flip, zero collision!)
    if (forkliftRef.current) {
      const cycle = Math.sin(t * 1.1 + p * 3.2) * 0.5 + 0.5;
      const smoothApproach = cycle * cycle * (3 - 2 * cycle);
      forkliftRef.current.position.x = THREE.MathUtils.lerp(0.15, 0.72, smoothApproach);
    }

    if (scanBeamRef.current) {
      scanBeamRef.current.material.opacity = 0.35 + Math.sin(t * 6) * 0.2;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      <DioramaLighting accent="#1e6bb8" />

      {/* Clean Hub Floor Slab */}
      <RoundedBox position={[0, 0.02, 0]} args={[6.4, 0.04, 4.1]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </RoundedBox>

      {/* Main Infeed Roller Conveyor Deck */}
      {[-0.38, 0.38].map((rz, ri) => (
        <mesh key={ri} position={[-0.95, 0.2, rz]}>
          <boxGeometry args={[2.95, 0.12, 0.06]} />
          <meshStandardMaterial color="#081b38" metalness={0.5} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[-0.95, 0.19, 0]}>
        <boxGeometry args={[2.9, 0.05, 0.7]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      {rollerXs.map((rx, i) => (
        <mesh key={`rol-${i}`} position={[rx, 0.225, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.7, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}

      {/* Dual Sorted Outbound Roller Lanes + Steel Diverter Arms */}
      {[-0.52, 0.52].map((lz, i) => (
        <group key={i}>
          <mesh position={[1.05, 0.18, lz]}>
            <boxGeometry args={[1.38, 0.1, 0.42]} />
            <meshStandardMaterial color="#1e6bb8" metalness={0.3} roughness={0.42} />
          </mesh>
          <mesh position={[1.05, 0.235, lz]}>
            <boxGeometry args={[1.34, 0.02, 0.32]} />
            <meshStandardMaterial color="#0f2e5c" roughness={0.6} />
          </mesh>
          <mesh
            ref={(el) => (diverterRefs.current[i] = el)}
            position={[0.42, 0.28, lz * 0.45]}
            rotation={[0, lz > 0 ? -0.38 : 0.38, 0]}
          >
            <boxGeometry args={[0.38, 0.08, 0.04]} />
            <meshStandardMaterial color="#d99b26" />
          </mesh>
        </group>
      ))}

      {/* Barcode Laser Triagem Scanner Gantry */}
      <group position={[-0.45, 0.54, 0]}>
        <RoundedBox position={[0, 0, 0.46]} args={[0.12, 0.88, 0.09]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} />
        </RoundedBox>
        <RoundedBox position={[0, 0, -0.46]} args={[0.12, 0.88, 0.09]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} />
        </RoundedBox>
        <RoundedBox position={[0, 0.41, 0]} args={[0.2, 0.12, 1.04]} radius={0.03} smoothness={2}>
          <meshStandardMaterial color="#081b38" />
        </RoundedBox>
        <mesh position={[0, 0.33, 0]}>
          <boxGeometry args={[0.07, 0.035, 0.56]} />
          <meshStandardMaterial color="#5aa5e6" emissive="#1e6bb8" emissiveIntensity={1.6} />
        </mesh>
        <mesh ref={scanBeamRef} position={[0, 0, 0]}>
          <planeGeometry args={[0.03, 0.66]} />
          <meshBasicMaterial color="#1e6bb8" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Animated Multi-Client Fractional Cargo Boxes */}
      {boxColors.map((col, idx) => (
        <RoundedBox
          key={idx}
          ref={(el) => (boxesRef.current[idx] = el)}
          position={[-2.0, 0.4, 0]}
          args={[0.34, 0.28, 0.34]}
          radius={0.02}
          smoothness={2}
        >
          <meshStandardMaterial color={col} roughness={0.38} />
        </RoundedBox>
      ))}

      {/* Steel Warehouse Consolidation Rack */}
      <group position={[1.5, 0.04, 1.38]}>
        {[-0.6, 0, 0.6].map((rx, ri) => (
          <React.Fragment key={`r-${ri}`}>
            <mesh position={[rx, 0.54, -0.24]}>
              <boxGeometry args={[0.05, 1.08, 0.05]} />
              <meshStandardMaterial color="#081b38" metalness={0.6} />
            </mesh>
            <mesh position={[rx, 0.54, 0.24]}>
              <boxGeometry args={[0.05, 1.08, 0.05]} />
              <meshStandardMaterial color="#081b38" metalness={0.6} />
            </mesh>
          </React.Fragment>
        ))}
        {[0.52, 1.02].map((by, bi) => (
          <mesh key={`b-${bi}`} position={[0, by, 0]}>
            <boxGeometry args={[1.28, 0.05, 0.52]} />
            <meshStandardMaterial color="#d99b26" />
          </mesh>
        ))}
        <PalletCargo position={[-0.3, 0.01, 0]} scale={0.42} />
        <PalletCargo position={[0.3, 0.54, 0]} scale={0.42} color="#5aa5e6" />
      </group>

      {/* Non-Colliding Forklift Loading Aisle + Docked SeS Box Truck */}
      <group ref={forkliftRef} position={[0.4, 0.04, -1.28]}>
        <MiniForklift scale={0.78} />
      </group>
      <MiniSeSTruck position={[2.08, 0.04, -1.28]} rotation={[0, 0, 0]} scale={0.76} wheelSpeed={0} />

      <SoftShadowPlane position={[0, 0, 0]} scale={[7.2, 4.5]} opacity={0.26} />
    </group>
  );
}

/**
 * 04. DISTRIBUIÇÃO REGIONAL:
 * Layered architectural Rio territory map + detailed Central Base RJ Hub + 4 grounded curving
 * asphalt highways + 4 grounded SeS trucks & delivery vans serving regional municipal terminals.
 */
function RegionalScene({ scrollProgress }) {
  const mapGroupRef = useRef();
  const truckRefs = useRef([]);
  const waveRefs = useRef([]);
  const pulseRefs = useRef([]);
  const hubBeaconRef = useRef();
  const smoothPRef = useRef(0.4);

  // Sculpted polygonal territory base normalized so bottom === 0 and top === 0.18
  const territoryGeom = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.8, -1.45);
    s.quadraticCurveTo(-1.2, -1.85, 0.35, -1.52);
    s.quadraticCurveTo(1.9, -1.72, 2.85, -1.0);
    s.quadraticCurveTo(3.05, 0.18, 2.6, 1.48);
    s.quadraticCurveTo(1.2, 1.88, -0.35, 1.66);
    s.quadraticCurveTo(-2.1, 1.8, -2.75, 1.08);
    s.quadraticCurveTo(-3.0, -0.18, -2.8, -1.45);

    const geom = new THREE.ExtrudeGeometry(s, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.02,
    });
    geom.rotateX(-Math.PI / 2);
    geom.computeBoundingBox();
    if (geom.boundingBox) {
      geom.translate(0, -geom.boundingBox.min.y, 0);
    }
    return geom;
  }, []);

  // Subtle central metropolitan zone inlay flush atop territory (top +0.02)
  const metroZoneGeom = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.98, -0.62);
    s.quadraticCurveTo(0, -0.84, 0.98, -0.56);
    s.quadraticCurveTo(1.16, 0.12, 0.9, 0.68);
    s.quadraticCurveTo(0, 0.84, -0.9, 0.62);
    s.closePath();

    const geom = new THREE.ExtrudeGeometry(s, {
      depth: 0.012,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.004,
    });
    geom.rotateX(-Math.PI / 2);
    geom.computeBoundingBox();
    if (geom.boundingBox) {
      geom.translate(0, -geom.boundingBox.min.y, 0);
    }
    return geom;
  }, []);

  // Winding surface highways defined at flat local Y = 0 (placed cleanly at surface Y = 0.245)
  const roadRoutes = useMemo(
    () => [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.36, 0, -0.22),
        new THREE.Vector3(-0.95, 0, -0.78),
        new THREE.Vector3(-1.58, 0, -0.92),
        new THREE.Vector3(-2.08, 0, -1.16),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.36, 0, -0.2),
        new THREE.Vector3(1.02, 0, -0.35),
        new THREE.Vector3(1.56, 0, -0.82),
        new THREE.Vector3(2.14, 0, -1.04),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.34, 0, 0.24),
        new THREE.Vector3(-0.92, 0, 0.48),
        new THREE.Vector3(-1.38, 0, 0.98),
        new THREE.Vector3(-1.88, 0, 1.24),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.34, 0, 0.22),
        new THREE.Vector3(0.95, 0, 0.78),
        new THREE.Vector3(1.52, 0, 0.96),
        new THREE.Vector3(2.08, 0, 1.2),
      ]),
    ],
    []
  );

  const roadShoulderGeoms = useMemo(
    () =>
      roadRoutes.map((c) => {
        const g = new THREE.TubeGeometry(c, 36, 0.19, 8, false);
        g.scale(1, 0.08, 1);
        return g;
      }),
    [roadRoutes]
  );

  const roadDeckGeoms = useMemo(
    () =>
      roadRoutes.map((c) => {
        const g = new THREE.TubeGeometry(c, 36, 0.145, 8, false);
        g.scale(1, 0.1, 1);
        return g;
      }),
    [roadRoutes]
  );

  const roadLineGeoms = useMemo(
    () =>
      roadRoutes.map((c) => {
        const g = new THREE.TubeGeometry(c, 36, 0.018, 6, false);
        g.scale(1, 0.14, 1);
        return g;
      }),
    [roadRoutes]
  );

  // Subtle elevated telemetry arcs linking Base RJ rooftop antenna to municipal hubs
  const signalArcs = useMemo(
    () => [
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.72, 0),
        new THREE.Vector3(-1.05, 1.28, -0.55),
        new THREE.Vector3(-2.12, 0.68, -1.18)
      ),
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.72, 0),
        new THREE.Vector3(1.1, 1.32, -0.5),
        new THREE.Vector3(2.18, 0.76, -1.06)
      ),
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.72, 0),
        new THREE.Vector3(-0.95, 1.22, 0.65),
        new THREE.Vector3(-1.92, 0.64, 1.26)
      ),
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.72, 0),
        new THREE.Vector3(1.05, 1.26, 0.6),
        new THREE.Vector3(2.12, 0.72, 1.22)
      ),
    ],
    []
  );

  const signalTubeGeoms = useMemo(
    () => signalArcs.map((c) => new THREE.TubeGeometry(c, 28, 0.014, 6, false)),
    [signalArcs]
  );

  useEffect(
    () => () => {
      territoryGeom.dispose();
      metroZoneGeom.dispose();
      roadShoulderGeoms.forEach((g) => g.dispose());
      roadDeckGeoms.forEach((g) => g.dispose());
      roadLineGeoms.forEach((g) => g.dispose());
      signalTubeGeoms.forEach((g) => g.dispose());
    },
    [territoryGeom, metroZoneGeom, roadShoulderGeoms, roadDeckGeoms, roadLineGeoms, signalTubeGeoms]
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = THREE.MathUtils.clamp(scrollProgress ? scrollProgress.get() : 0.4, 0, 1);
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.0, delta);
    const p = smoothPRef.current;

    if (mapGroupRef.current) {
      mapGroupRef.current.rotation.y = THREE.MathUtils.damp(
        mapGroupRef.current.rotation.y,
        (p - 0.5) * 0.56,
        6.0,
        delta
      );
    }

    // Grounded highway vehicles rolling cleanly along top of asphalt deck (Y = 0.256)
    roadRoutes.forEach((curve, idx) => {
      const u = wrap01(t * (0.13 + idx * 0.018) + p * 0.65 + idx * 0.25);
      const truck = truckRefs.current[idx];
      if (truck) {
        const pos = curve.getPointAt(u);
        const tan = curve.getTangentAt(u);
        truck.position.set(pos.x, 0.256, pos.z);
        truck.rotation.set(0, Math.atan2(-tan.z, tan.x), 0);
        const edgeFade = Math.min(1, Math.min(u / 0.14, (1 - u) / 0.14));
        truck.scale.setScalar(Math.max(0.01, edgeFade));
      }
    });

    signalArcs.forEach((arc, idx) => {
      const pulse = pulseRefs.current[idx];
      if (pulse) {
        const pu = wrap01(t * 0.44 + idx * 0.25);
        pulse.position.copy(arc.getPointAt(pu));
      }
    });

    if (hubBeaconRef.current) {
      hubBeaconRef.current.rotation.y += delta * 1.4;
      hubBeaconRef.current.position.y = 0.72 + Math.sin(t * 2.8) * 0.035;
    }

    waveRefs.current.forEach((wave, wi) => {
      if (!wave) return;
      const wp = (t * 0.42 + wi * 0.5) % 1;
      wave.scale.setScalar(0.78 + wp * 2.2);
      wave.material.opacity = (1 - wp) * 0.42;
    });
  });

  const destinations = [
    { pos: [-2.12, 0.22, -1.18], height: 0.4, yaw: 0.6 },
    { pos: [2.18, 0.22, -1.06], height: 0.48, yaw: -0.6 },
    { pos: [-1.92, 0.22, 1.26], height: 0.36, yaw: -0.6 },
    { pos: [2.12, 0.22, 1.22], height: 0.44, yaw: 0.6 },
  ];

  return (
    <group ref={mapGroupRef} position={[0, -0.42, 0]}>
      <DioramaLighting accent="#d99b26" />

      {/* Crisp Coastal Chart Base Disc & Navigation Rings */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[3.55, 3.65, 0.04, 64]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.35, 3.45, 64]} />
        <meshBasicMaterial color="#1e6bb8" transparent opacity={0.28} />
      </mesh>

      {/* Sculpted Regional Territory Mainland (Y = 0.04 .. 0.22) */}
      <mesh geometry={territoryGeom} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#ffffff" roughness={0.38} />
      </mesh>
      {/* Central Metropolitan RJ Logistics Zone Inlay (Y = 0.22 .. 0.24) */}
      <mesh geometry={metroZoneGeom} position={[0, 0.22, 0]}>
        <meshStandardMaterial color="#dbeafe" roughness={0.42} />
      </mesh>

      {/* Raised Surface Highways Flush Above Territory & Zone */}
      {roadShoulderGeoms.map((geom, i) => (
        <mesh key={`sh-${i}`} geometry={geom} position={[0, 0.242, 0]}>
          <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
        </mesh>
      ))}
      {roadDeckGeoms.map((geom, i) => (
        <mesh key={`rd-${i}`} geometry={geom} position={[0, 0.247, 0]}>
          <meshStandardMaterial color="#0f2e5c" roughness={0.52} metalness={0.15} />
        </mesh>
      ))}
      {roadLineGeoms.map((geom, i) => (
        <mesh key={`ln-${i}`} geometry={geom} position={[0, 0.253, 0]}>
          <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={0.85} />
        </mesh>
      ))}

      {/* Central Base Operacional RJ Command Hub */}
      <group position={[0, 0.24, 0]}>
        {/* Concrete Yard Apron */}
        <RoundedBox position={[0, 0.015, 0]} args={[1.18, 0.03, 0.86]} radius={0.015} smoothness={2}>
          <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
        </RoundedBox>
        {/* Architectural Base RJ Terminal */}
        <RoundedBox position={[0, 0.22, -0.04]} args={[0.88, 0.38, 0.52]} radius={0.03} smoothness={2}>
          <meshStandardMaterial color="#ffffff" roughness={0.26} />
        </RoundedBox>
        {[-0.22, 0, 0.22].map((bx, bi) => (
          <mesh key={bi} position={[bx, 0.14, 0.225]}>
            <boxGeometry args={[0.14, 0.22, 0.025]} />
            <meshStandardMaterial color="#081b38" />
          </mesh>
        ))}
        <RoundedBox position={[0, 0.43, -0.04]} args={[0.94, 0.07, 0.58]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#1e6bb8" />
        </RoundedBox>
        <mesh position={[0, 0.48, -0.04]}>
          <boxGeometry args={[0.72, 0.03, 0.42]} />
          <meshStandardMaterial color="#d99b26" />
        </mesh>
        <MiniDeliveryVan position={[0.38, 0.03, 0.28]} rotation={[0, 0.4, 0]} scale={0.34} wheelSpeed={0} />
        <mesh ref={hubBeaconRef} position={[0, 0.72, -0.04]}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.45} />
        </mesh>
        {[0, 1].map((wi) => (
          <mesh
            key={`wave-${wi}`}
            ref={(el) => (waveRefs.current[wi] = el)}
            position={[0, 0.035, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.58, 0.65, 36]} />
            <meshBasicMaterial color="#d99b26" transparent opacity={0.42} />
          </mesh>
        ))}
      </group>

      {/* Regional Municipal Distribution Hubs & Roof Connectivity Pulses */}
      {destinations.map((dest, i) => (
        <group key={i}>
          <group position={dest.pos} rotation={[0, dest.yaw, 0]}>
            <RoundedBox position={[0, 0.012, 0]} args={[0.74, 0.025, 0.74]} radius={0.015} smoothness={2}>
              <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
            </RoundedBox>
            <RoundedBox
              position={[0, dest.height / 2 + 0.02, 0]}
              args={[0.46, dest.height, 0.44]}
              radius={0.03}
              smoothness={2}
            >
              <meshStandardMaterial color="#081b38" roughness={0.34} />
            </RoundedBox>
            {/* Dock Bay Door & Glass Windows */}
            <mesh position={[0, 0.14, 0.225]}>
              <boxGeometry args={[0.2, 0.2, 0.02]} />
              <meshStandardMaterial color="#1e6bb8" />
            </mesh>
            <mesh position={[0, dest.height + 0.04, 0]}>
              <boxGeometry args={[0.52, 0.055, 0.5]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#d99b26' : '#1e6bb8'} />
            </mesh>
            <PalletCargo position={[-0.26, 0.025, 0.24]} scale={0.28} />
          </group>

          <mesh geometry={signalTubeGeoms[i]}>
            <meshBasicMaterial
              color={i % 2 === 0 ? '#d99b26' : '#1e6bb8'}
              transparent
              opacity={0.32}
            />
          </mesh>
          <mesh ref={(el) => (pulseRefs.current[i] = el)}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#f0b840' : '#5aa5e6'}
              emissive={i % 2 === 0 ? '#d99b26' : '#1e6bb8'}
              emissiveIntensity={1.8}
            />
          </mesh>
        </group>
      ))}

      {/* Grounded Mixed SeS Fleet (Box Trucks & Vans) Rolling on Highways */}
      {roadRoutes.map((_, idx) => (
        <group key={idx} ref={(el) => (truckRefs.current[idx] = el)}>
          {idx % 2 === 0 ? (
            <MiniSeSTruck scale={0.4} withLogo />
          ) : (
            <MiniDeliveryVan scale={0.5} />
          )}
        </group>
      ))}

      <SoftShadowPlane position={[0, 0, 0]} scale={[7.4, 4.9]} opacity={0.24} />
    </group>
  );
}

export function ServiceDioramaCanvas({ type, scrollProgress = null }) {
  const cameraMap = {
    direto: { position: [0, 3.1, 5.95], fov: 35 },
    dedicada: { position: [3.65, 2.95, 4.9], fov: 36 },
    fracionado: { position: [3.6, 3.25, 5.2], fov: 36 },
    regional: { position: [0, 3.7, 5.55], fov: 35 },
  };

  return (
    <ViewportCanvas camera={cameraMap[type] || cameraMap.direto} dpr={[1, 1.35]} shadows={false}>
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2.2}
      />
      {type === 'direto' && <DiretoScene scrollProgress={scrollProgress} />}
      {type === 'dedicada' && <DedicadaScene scrollProgress={scrollProgress} />}
      {type === 'fracionado' && <FracionadoScene scrollProgress={scrollProgress} />}
      {type === 'regional' && <RegionalScene scrollProgress={scrollProgress} />}
    </ViewportCanvas>
  );
}
