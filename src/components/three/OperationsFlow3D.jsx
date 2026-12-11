import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ViewportCanvas } from './CanvasWrapper';
import { SoftShadowPlane } from './SoftShadowPlane';
import { MiniDeliveryVan, MiniForklift, MiniSeSTruck, PalletCargo } from './TruckModel3D';

function FlowCameraController({ activeIndex, totalSteps, controlsRef, isUserDraggingRef, scrollProgress }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 4.5, 8.8));
  const targetLook = useRef(new THREE.Vector3(0, 0.6, 0));
  const smoothPRef = useRef(0.5);

  useEffect(() => {
    isUserDraggingRef.current = false;
  }, [activeIndex, totalSteps, isUserDraggingRef]);

  useFrame((_, rawDelta) => {
    if (isUserDraggingRef.current) return;

    const delta = Math.min(rawDelta, 0.05);
    const targetP = scrollProgress ? scrollProgress.get() : 0.5;
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.0, delta);
    const p = smoothPRef.current;

    const spread = totalSteps === 3 ? 3.2 : 1.95;
    const startX = -((totalSteps - 1) * spread) / 2;
    const focusX = activeIndex === null ? (p - 0.5) * 3.5 : startX + activeIndex * spread;
    const camDrift = (p - 0.5) * 1.4;

    targetPos.current.set(
      focusX * 0.72 + camDrift,
      activeIndex === null ? 5.0 : 3.25,
      activeIndex === null ? 9.6 : 6.1
    );
    targetLook.current.set(focusX, 0.65, 0);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.current.x, 5.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.current.y, 5.5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.current.z, 5.5, delta);

    if (controlsRef.current) {
      const t = controlsRef.current.target;
      t.x = THREE.MathUtils.damp(t.x, targetLook.current.x, 5.5, delta);
      t.y = THREE.MathUtils.damp(t.y, targetLook.current.y, 5.5, delta);
      t.z = THREE.MathUtils.damp(t.z, targetLook.current.z, 5.5, delta);
      controlsRef.current.update();
    }
  });

  return null;
}

/**
 * Upgraded Borderless & Scroll-Reactive 3D Operational Flow Stage:
 * - Operação Direta (Coleta -> Transporte -> Cliente)
 * - Operação Fracionada (Coleta -> Base RJ -> Triagem -> Roteirização -> Distribuição -> Cliente)
 */
function OperationsScene({ mode, activeStepIndex, scrollProgress }) {
  const moverRef = useRef();
  const flowBeadsRef = useRef([]);
  const forkliftRef = useRef();
  const radarRingRef = useRef();
  const radarGlobeRef = useRef();
  const smoothPRef = useRef(0.3);

  const isDireta = mode === 'direta';
  const count = isDireta ? 3 : 6;
  const spread = isDireta ? 3.2 : 1.95;
  const startX = -((count - 1) * spread) / 2;

  const stationPositions = useMemo(
    () => Array.from({ length: count }, (_, i) => startX + i * spread),
    [count, spread, startX]
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = THREE.MathUtils.clamp(scrollProgress ? scrollProgress.get() : 0.3, 0, 1);
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.0, delta);
    const p = smoothPRef.current;

    const minX = stationPositions[0];
    const maxX = stationPositions[stationPositions.length - 1];
    const span = maxX - minX;

    if (moverRef.current) {
      const u = (((t * 0.1 + p * 0.75) % 1) + 1) % 1;
      moverRef.current.position.x = minX + u * span;
    }
    flowBeadsRef.current.forEach((bead, bi) => {
      if (!bead) return;
      const bu = (((t * 0.28 + bi * 0.33) % 1) + 1) % 1;
      bead.position.x = minX + bu * span;
    });
    if (forkliftRef.current) {
      forkliftRef.current.position.z = 0.68 + Math.sin(t * 2.1 + p * 4) * 0.25;
    }
    if (radarRingRef.current) {
      radarRingRef.current.rotation.z += delta * 1.1;
    }
    if (radarGlobeRef.current) {
      radarGlobeRef.current.rotation.y += delta * 0.75;
    }
  });

  return (
    <group position={[0, -0.45, 0]}>
      <ambientLight intensity={0.95} />
      <directionalLight position={[8, 12, 8]} intensity={1.75} color="#ffffff" />
      <directionalLight position={[-8, 5, -6]} intensity={0.9} color="#1e6bb8" />
      <pointLight position={[0, 4, 3]} intensity={0.95} color="#d99b26" distance={16} />

      {/* Clean Light Architectural Highway Track */}
      <RoundedBox position={[0, 0.02, 0.92]} args={[isDireta ? 8.4 : 11.4, 0.045, 0.88]} radius={0.015} smoothness={2}>
        <meshStandardMaterial color="#e2ebf6" roughness={0.55} />
      </RoundedBox>
      <mesh position={[0, 0.048, 0.92]}>
        <boxGeometry args={[isDireta ? 8.2 : 11.2, 0.012, 0.09]} />
        <meshStandardMaterial color="#1e6bb8" emissive="#1e6bb8" emissiveIntensity={0.7} />
      </mesh>

      {/* Render Each Detailed 3D Station */}
      {stationPositions.map((sx, idx) => {
        const isActive = activeStepIndex === idx;
        const glowColor = isActive ? '#d99b26' : '#1e6bb8';

        return (
          <group key={idx} position={[sx, 0.02, -0.45]}>
            {/* Station Pad & Active Indicator Ring */}
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.72, 0.78, 0.04, 28]} />
              <meshStandardMaterial
                color={isActive ? '#081b38' : '#e8f1fb'}
                emissive={isActive ? '#d99b26' : '#000000'}
                emissiveIntensity={isActive ? 0.18 : 0}
              />
            </mesh>
            <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.72, 0.8, 36]} />
              <meshBasicMaterial color={glowColor} transparent opacity={isActive ? 0.95 : 0.45} />
            </mesh>

            {/* 01. COLETA: Dock Warehouse + Bollards + Animated Forklift */}
            {idx === 0 && (
              <group>
                <RoundedBox position={[0, 0.48, -0.25]} args={[1.08, 0.96, 0.72]} radius={0.04} smoothness={2}>
                  <meshStandardMaterial color="#081b38" roughness={0.35} />
                </RoundedBox>
                <mesh position={[0, 0.98, -0.25]}>
                  <boxGeometry args={[1.14, 0.08, 0.76]} />
                  <meshStandardMaterial color="#d99b26" />
                </mesh>
                <mesh position={[0, 0.34, 0.12]}>
                  <boxGeometry args={[0.56, 0.6, 0.04]} />
                  <meshStandardMaterial color="#1e6bb8" />
                </mesh>
                <PalletCargo position={[-0.32, 0.06, 0.3]} scale={0.42} />
                <group ref={forkliftRef} position={[0.28, 0.05, 0.65]}>
                  <MiniForklift scale={0.62} rotation={[0, Math.PI, 0]} />
                </group>
              </group>
            )}

            {/* DIRETA 02. TRANSPORTE: Sculpted Express Arch + Mini Truck */}
            {isDireta && idx === 1 && (
              <group>
                <mesh position={[0, 0.56, 0]} rotation={[0, 0, 0]}>
                  <torusGeometry args={[0.62, 0.065, 12, 32, Math.PI]} />
                  <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.1} />
                </mesh>
                <MiniSeSTruck position={[0, 0.06, 0.15]} scale={0.64} />
              </group>
            )}

            {/* FRACIONADA 02. BASE RJ: Detailed 3D Model of Base Operacional RJ (Page 5) */}
            {!isDireta && idx === 1 && (
              <group>
                <RoundedBox position={[0, 0.58, -0.18]} args={[1.5, 1.15, 0.82]} radius={0.04} smoothness={2}>
                  <meshStandardMaterial color="#f8fafc" roughness={0.3} />
                </RoundedBox>
                {/* 3 Recessed Open Loading Bays */}
                {[-0.42, 0, 0.42].map((bx, bi) => (
                  <mesh key={bi} position={[bx, 0.35, 0.24]}>
                    <boxGeometry args={[0.34, 0.66, 0.06]} />
                    <meshStandardMaterial color="#081b38" />
                  </mesh>
                ))}
                {/* Blue Facade Trim + Gold Accent */}
                <mesh position={[0, 1.18, -0.18]}>
                  <boxGeometry args={[1.56, 0.11, 0.86]} />
                  <meshStandardMaterial color="#1e6bb8" />
                </mesh>
                <MiniSeSTruck position={[-0.3, 0.06, 0.54]} rotation={[0, Math.PI / 2, 0]} scale={0.44} wheelSpeed={0} />
                <MiniDeliveryVan position={[0.38, 0.06, 0.52]} rotation={[0, Math.PI / 2, 0]} scale={0.52} wheelSpeed={0} />
              </group>
            )}

            {/* FRACIONADA 03. TRIAGEM: Industrial Steel Racks + Sorted Pallets */}
            {!isDireta && idx === 2 && (
              <group>
                {[-0.46, 0, 0.46].map((rx, ri) => (
                  <React.Fragment key={ri}>
                    <mesh position={[rx, 0.48, -0.25]}>
                      <boxGeometry args={[0.05, 0.92, 0.05]} />
                      <meshStandardMaterial color="#081b38" />
                    </mesh>
                    <mesh position={[rx, 0.48, 0.15]}>
                      <boxGeometry args={[0.05, 0.92, 0.05]} />
                      <meshStandardMaterial color="#081b38" />
                    </mesh>
                  </React.Fragment>
                ))}
                {[0.46, 0.9].map((by, bi) => (
                  <mesh key={bi} position={[0, by, -0.05]}>
                    <boxGeometry args={[1.0, 0.04, 0.44]} />
                    <meshStandardMaterial color="#d99b26" />
                  </mesh>
                ))}
                <PalletCargo position={[-0.24, 0.06, 0.25]} scale={0.38} color="#1e6bb8" />
                <PalletCargo position={[0.24, 0.5, -0.05]} scale={0.36} color="#d99b26" />
              </group>
            )}

            {/* FRACIONADA 04. ROTEIRIZAÇÃO: Holographic Globe & Route Radar Tower */}
            {!isDireta && idx === 3 && (
              <group>
                <mesh position={[0, 0.3, 0]}>
                  <cylinderGeometry args={[0.42, 0.5, 0.48, 18]} />
                  <meshStandardMaterial color="#081b38" metalness={0.45} />
                </mesh>
                <mesh ref={radarRingRef} position={[0, 0.9, 0]} rotation={[Math.PI / 3, 0, 0]}>
                  <torusGeometry args={[0.46, 0.036, 10, 36]} />
                  <meshStandardMaterial color="#1e6bb8" emissive="#5aa5e6" emissiveIntensity={1.2} />
                </mesh>
                <group ref={radarGlobeRef} position={[0, 0.9, 0]}>
                  <mesh>
                    <sphereGeometry args={[0.24, 16, 16]} />
                    <meshStandardMaterial color="#1e6bb8" wireframe />
                  </mesh>
                  <mesh>
                    <sphereGeometry args={[0.14, 16, 16]} />
                    <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.5} />
                  </mesh>
                </group>
              </group>
            )}

            {/* FRACIONADA 05. DISTRIBUIÇÃO: Multi-Vehicle Echelon Dispatch Fleet */}
            {!isDireta && idx === 4 && (
              <group>
                <MiniSeSTruck position={[-0.3, 0.06, 0]} rotation={[0, Math.PI / 6, 0]} scale={0.46} />
                <MiniDeliveryVan position={[0.32, 0.06, 0.14]} rotation={[0, -Math.PI / 6, 0]} scale={0.56} />
              </group>
            )}

            {/* LAST STEP. CLIENTE: Modern Architectural Receiving Building + Beacon */}
            {idx === count - 1 && (
              <group>
                <RoundedBox position={[0, 0.58, -0.15]} args={[1.04, 1.12, 0.8]} radius={0.04} smoothness={2}>
                  <meshStandardMaterial color="#eef4fb" roughness={0.28} />
                </RoundedBox>
                <mesh position={[0, 0.62, 0.26]}>
                  <boxGeometry args={[0.68, 0.62, 0.04]} />
                  <meshStandardMaterial color="#1e6bb8" roughness={0.1} metalness={0.8} />
                </mesh>
                <mesh position={[0, 1.17, -0.15]}>
                  <boxGeometry args={[1.1, 0.08, 0.84]} />
                  <meshStandardMaterial color="#1e6bb8" />
                </mesh>
                <mesh position={[0, 1.4, -0.15]}>
                  <octahedronGeometry args={[0.16, 0]} />
                  <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.6} />
                </mesh>
                <PalletCargo position={[0, 0.06, 0.45]} scale={0.42} />
              </group>
            )}
          </group>
        );
      })}

      {/* Live Animated SeS Flow Truck & Flowing Energy Beads Along Track */}
      <group ref={moverRef} position={[startX, 0.045, 0.92]}>
        <MiniSeSTruck scale={0.58} />
      </group>
      {[0, 1, 2].map((bi) => (
        <mesh
          key={`fb-${bi}`}
          ref={(el) => (flowBeadsRef.current[bi] = el)}
          position={[startX, 0.07, 0.92]}
        >
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.9} />
        </mesh>
      ))}

      <SoftShadowPlane position={[0, 0, 0]} scale={[12.5, 4.2]} opacity={0.24} />
    </group>
  );
}

export function OperationsFlowCanvas({ mode = 'direta', activeStepIndex = 0, scrollProgress = null }) {
  const controlsRef = useRef();
  const isUserDraggingRef = useRef(false);
  const totalSteps = mode === 'direta' ? 3 : 6;

  return (
    <ViewportCanvas camera={{ position: [0, 4.8, 9.6], fov: 38 }} dpr={[1, 1.35]} shadows={false}>
      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.2}
        onStart={() => {
          isUserDraggingRef.current = true;
        }}
      />
      <FlowCameraController
        activeIndex={activeStepIndex}
        totalSteps={totalSteps}
        controlsRef={controlsRef}
        isUserDraggingRef={isUserDraggingRef}
        scrollProgress={scrollProgress}
      />
      <OperationsScene
        mode={mode}
        activeStepIndex={activeStepIndex}
        scrollProgress={scrollProgress}
      />
    </ViewportCanvas>
  );
}
