import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ViewportCanvas } from './CanvasWrapper';
import { SoftShadowPlane } from './SoftShadowPlane';
import { MiniDeliveryVan, MiniForklift, MiniSeSTruck, PalletCargo } from './TruckModel3D';

function DioramaLighting({ accent = '#d99b26' }) {
  return (
    <>
      <ambientLight intensity={0.95} />
      <directionalLight position={[6, 11, 7]} intensity={1.75} color="#ffffff" />
      <directionalLight position={[-6, 5, -5]} intensity={0.9} color="#1e6bb8" />
      <pointLight position={[0, 3.8, 2.5]} intensity={0.95} color={accent} distance={14} />
    </>
  );
}

/**
 * 01. TRANSPORTE DIRETO:
 * Industrial Origin Facility + Elevated Viaduct on Piers + Glass-Facade Client Hub + Non-Stop SeS Truck.
 */
function DiretoScene({ scrollProgress }) {
  const groupRef = useRef();
  const truckRef = useRef();
  const pulseRef = useRef();
  const beaconARef = useRef();
  const beaconBRef = useRef();

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.65, 0.36, 0.25),
        new THREE.Vector3(-1.25, 0.96, -0.15),
        new THREE.Vector3(1.25, 0.96, 0.15),
        new THREE.Vector3(2.65, 0.36, -0.25),
      ]),
    []
  );

  const tubeGeom = useMemo(() => new THREE.TubeGeometry(curve, 52, 0.16, 12, false), [curve]);
  const railGeom = useMemo(() => new THREE.TubeGeometry(curve, 52, 0.036, 8, false), [curve]);

  useEffect(
    () => () => {
      tubeGeom.dispose();
      railGeom.dispose();
    },
    [tubeGeom, railGeom]
  );

  const smoothPRef = useRef(0.35);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = scrollProgress ? scrollProgress.get() : 0.35;
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.0, delta);
    const p = smoothPRef.current;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        (p - 0.5) * 0.48,
        6.0,
        delta
      );
    }

    const u = (p * 0.8 + t * 0.08) % 1;
    if (truckRef.current) {
      const pos = curve.getPointAt(u);
      const tan = curve.getTangentAt(u);
      truckRef.current.position.copy(pos);
      truckRef.current.position.y += 0.14;
      truckRef.current.lookAt(pos.clone().add(tan));
      truckRef.current.rotateY(-Math.PI / 2);
    }
    if (pulseRef.current) {
      const pu = (p * 1.2 + t * 0.32) % 1;
      pulseRef.current.position.copy(curve.getPointAt(pu));
      pulseRef.current.position.y += 0.17;
    }
    if (beaconARef.current) {
      beaconARef.current.rotation.y += delta * 1.8;
      beaconARef.current.scale.setScalar(1 + Math.sin(t * 3) * 0.12);
    }
    if (beaconBRef.current) {
      beaconBRef.current.rotation.y -= delta * 1.8;
      beaconBRef.current.scale.setScalar(1 + Math.cos(t * 3) * 0.12);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.55, 0]}>
      <DioramaLighting accent="#d99b26" />

      {/* Floor Telemetry Rings */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.29, 64]} />
        <meshBasicMaterial color="#1e6bb8" transparent opacity={0.24} />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.45, 3.5, 64]} />
        <meshBasicMaterial color="#d99b26" transparent opacity={0.42} />
      </mesh>

      {/* Point A: Industrial Coleta Facility with Dock Canopy & Forklift */}
      <group position={[-2.75, 0.02, 0.25]}>
        <RoundedBox position={[0, 0.54, 0]} args={[1.22, 1.08, 1.38]} radius={0.04} smoothness={3}>
          <meshStandardMaterial color="#081b38" roughness={0.35} metalness={0.18} />
        </RoundedBox>
        <RoundedBox position={[0, 1.12, 0]} args={[1.3, 0.1, 1.46]} radius={0.025} smoothness={2}>
          <meshStandardMaterial color="#d99b26" roughness={0.35} />
        </RoundedBox>
        {/* Loading Bay Shutter & Canopy */}
        <mesh position={[0.58, 0.38, 0]}>
          <boxGeometry args={[0.1, 0.68, 0.72]} />
          <meshStandardMaterial color="#1e6bb8" roughness={0.4} />
        </mesh>
        <mesh position={[0.7, 0.76, 0]} rotation={[0, 0, -0.15]}>
          <boxGeometry args={[0.32, 0.05, 0.85]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
        </mesh>
        {/* Dock Bollards */}
        {[-0.4, 0.4].map((bz, bi) => (
          <mesh key={bi} position={[0.66, 0.14, bz]}>
            <cylinderGeometry args={[0.03, 0.03, 0.26, 8]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
        ))}
        <PalletCargo position={[0.85, 0.02, 0.56]} scale={0.42} />
        <MiniForklift position={[0.95, 0.02, -0.45]} rotation={[0, Math.PI / 5, 0]} scale={0.48} />
        <mesh ref={beaconARef} position={[0, 1.54, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* Point B: Glass-Curtain Client Distribution Center */}
      <group position={[2.75, 0.02, -0.25]}>
        <RoundedBox position={[0, 0.66, 0]} args={[1.26, 1.32, 1.36]} radius={0.05} smoothness={3}>
          <meshStandardMaterial color="#f1f5f9" roughness={0.28} />
        </RoundedBox>
        {/* Architectural Glass Curtain Wall */}
        {[-0.36, 0, 0.36].map((gz, gi) => (
          <mesh key={gi} position={[-0.64, 0.78, gz]}>
            <boxGeometry args={[0.04, 0.82, 0.28]} />
            <meshStandardMaterial color="#1e6bb8" roughness={0.1} metalness={0.8} />
          </mesh>
        ))}
        <RoundedBox position={[0, 1.37, 0]} args={[1.34, 0.11, 1.44]} radius={0.03} smoothness={2}>
          <meshStandardMaterial color="#1e6bb8" />
        </RoundedBox>
        {/* Covered Receiving Dock */}
        <mesh position={[-0.74, 0.42, 0]}>
          <boxGeometry args={[0.26, 0.05, 0.9]} />
          <meshStandardMaterial color="#081b38" />
        </mesh>
        <PalletCargo position={[-0.86, 0.02, 0.58]} scale={0.4} />
        <mesh ref={beaconBRef} position={[0, 1.78, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#1e6bb8" emissive="#5aa5e6" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* Viaduct Bridge Support Piers */}
      {[-1.2, 1.2].map((px, pi) => (
        <group key={pi} position={[px, 0.46, pi === 0 ? -0.14 : 0.14]}>
          <mesh>
            <cylinderGeometry args={[0.11, 0.14, 0.92, 14]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.45} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[0.36, 0.1, 0.44]} />
            <meshStandardMaterial color="#081b38" />
          </mesh>
        </group>
      ))}

      {/* Direct Express Overpass Viaduct */}
      <mesh geometry={tubeGeom}>
        <meshStandardMaterial color="#0f2e5c" roughness={0.42} metalness={0.35} />
      </mesh>
      <mesh geometry={railGeom} position={[0, 0.16, 0]}>
        <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.25} />
      </mesh>

      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={2.0} />
      </mesh>

      <group ref={truckRef}>
        <MiniSeSTruck scale={0.58} />
      </group>

      <SoftShadowPlane position={[0, 0, 0]} scale={[7.2, 3.6]} opacity={0.26} />
    </group>
  );
}

/**
 * 02. CARGA DEDICADA:
 * Precision stepped pedestal, sweeping security scanner ring, sculpted SeS truck & detailed GPS satellites.
 */
function DedicadaScene({ scrollProgress }) {
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const scanHaloRef = useRef();
  const satGroupRef = useRef();
  const turntableRef = useRef();
  const smoothPRef = useRef(0.4);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = scrollProgress ? scrollProgress.get() : 0.4;
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.0, delta);
    const p = smoothPRef.current;

    if (turntableRef.current) {
      turntableRef.current.rotation.y = THREE.MathUtils.damp(
        turntableRef.current.rotation.y,
        t * 0.24 + p * Math.PI * 1.1,
        6.0,
        delta
      );
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.5 + p * Math.PI;
      ring1Ref.current.rotation.x = Math.sin(t * 0.8 + p * 3) * 0.25 + 0.35;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.45 - p * Math.PI;
      ring2Ref.current.rotation.y = t * 0.35 + p * 2;
    }
    if (scanHaloRef.current) {
      scanHaloRef.current.position.y = 0.35 + (Math.sin(t * 2.2 + p * 4) * 0.5 + 0.5) * 1.05;
    }
    if (satGroupRef.current) {
      satGroupRef.current.rotation.y = -t * 0.72 - p * 3.5;
    }
  });

  return (
    <group position={[0, -0.55, 0]}>
      <DioramaLighting accent="#1e6bb8" />
      <group ref={turntableRef}>
        {/* Stepped Metallic Turntable Disc */}
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[2.05, 2.15, 0.06, 48]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.3} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.16, 2.38, 64]} />
          <meshBasicMaterial color="#1e6bb8" transparent opacity={0.35} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.46, 2.54, 64]} />
          <meshBasicMaterial color="#d99b26" transparent opacity={0.55} />
        </mesh>

        {/* Dedicated Sculpted SeS Box Truck */}
        <MiniSeSTruck position={[0, 0.06, 0]} scale={1.16} />

        {/* Dedicated Cargo Pallets Flanking Vehicle */}
        <PalletCargo position={[-1.4, 0.06, 1.08]} scale={0.52} />
        <PalletCargo position={[1.35, 0.06, -1.08]} scale={0.52} />
      </group>

      {/* Active Vertical Security Scan Halo */}
      <mesh ref={scanHaloRef} position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.75, 0.022, 8, 56]} />
        <meshStandardMaterial color="#5aa5e6" emissive="#1e6bb8" emissiveIntensity={1.6} />
      </mesh>

      {/* Translucent Blue Control Dome */}
      <mesh position={[0, 0.95, 0]}>
        <sphereGeometry args={[2.32, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
        <meshStandardMaterial color="#1e6bb8" transparent opacity={0.12} roughness={0.15} wireframe />
      </mesh>

      {/* Gold & Blue Orbital Telemetry Rings */}
      <mesh ref={ring1Ref} position={[0, 0.9, 0]}>
        <torusGeometry args={[2.45, 0.045, 12, 64]} />
        <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.1} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 1.0, 0]} rotation={[0.9, 0.4, 0]}>
        <torusGeometry args={[2.1, 0.035, 12, 64]} />
        <meshStandardMaterial color="#1e6bb8" emissive="#5aa5e6" emissiveIntensity={1.0} />
      </mesh>

      {/* Detailed 3D GPS Satellites (Bus + Dish + Twin Multi-Cell Solar Wings) */}
      <group ref={satGroupRef} position={[0, 2.25, 0]}>
        {[0, Math.PI].map((ang, i) => (
          <Float key={i} speed={3} floatIntensity={0.18}>
            <group position={[Math.cos(ang) * 1.92, 0, Math.sin(ang) * 1.92]} rotation={[0, -ang, 0]}>
              <RoundedBox args={[0.24, 0.16, 0.16]} radius={0.02} smoothness={2}>
                <meshStandardMaterial color="#d99b26" metalness={0.82} roughness={0.25} />
              </RoundedBox>
              {/* Parabolic Dish */}
              <mesh position={[0, -0.11, 0]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.09, 0.06, 14]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.85} />
              </mesh>
              {/* Solar Wing Struts & Arrays */}
              <mesh position={[0, 0, 0.25]}>
                <boxGeometry args={[0.16, 0.018, 0.28]} />
                <meshStandardMaterial color="#1e6bb8" emissive="#1e6bb8" emissiveIntensity={0.6} metalness={0.6} />
              </mesh>
              <mesh position={[0, 0, -0.25]}>
                <boxGeometry args={[0.16, 0.018, 0.28]} />
                <meshStandardMaterial color="#1e6bb8" emissive="#1e6bb8" emissiveIntensity={0.6} metalness={0.6} />
              </mesh>
            </group>
          </Float>
        ))}
      </group>

      <SoftShadowPlane position={[0, 0, 0]} scale={[5.6, 5.2]} opacity={0.26} />
    </group>
  );
}

/**
 * 03. TRANSPORTE FRACIONADO:
 * Industrial Roller Conveyor + Diverter Gates + Laser Triagem Portal + Steel Pallet Racks + Forklift + SeS Truck.
 */
function FracionadoScene({ scrollProgress }) {
  const groupRef = useRef();
  const boxesRef = useRef([]);
  const forkliftRef = useRef();
  const scanBeamRef = useRef();
  const smoothPRef = useRef(0.4);

  const boxColors = ['#d99b26', '#1e6bb8', '#081b38', '#5aa5e6', '#f0b840'];
  const rollerXs = useMemo(() => Array.from({ length: 13 }, (_, i) => -2.25 + i * 0.27), []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = scrollProgress ? scrollProgress.get() : 0.4;
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.0, delta);
    const p = smoothPRef.current;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        (p - 0.5) * 0.45,
        6.0,
        delta
      );
    }

    boxesRef.current.forEach((box, idx) => {
      if (!box) return;
      const offset = ((t * 0.6 + p * 3.2 + idx * 0.85) % 4.2) - 2.2;
      box.position.x = offset;
      const targetZ = offset > 0.2 ? ((idx % 3) - 1) * 0.54 : 0;
      box.position.z = THREE.MathUtils.damp(box.position.z, targetZ, 7.0, delta);
    });

    if (forkliftRef.current) {
      const phase = t * 1.15 + p * 4.2;
      const shuttle = Math.sin(phase);
      const velocity = Math.cos(phase);
      forkliftRef.current.position.x = 0.65 + shuttle * 0.55;
      forkliftRef.current.rotation.y = velocity >= 0 ? 0 : Math.PI;
    }

    if (scanBeamRef.current) {
      scanBeamRef.current.material.opacity = 0.4 + Math.sin(t * 8) * 0.2;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.55, 0]}>
      <DioramaLighting accent="#1e6bb8" />

      {/* Industrial Roller Conveyor Rails + 13 Metallic Rollers */}
      {[-0.4, 0.4].map((rz, ri) => (
        <mesh key={ri} position={[-0.65, 0.18, rz]}>
          <boxGeometry args={[3.5, 0.14, 0.06]} />
          <meshStandardMaterial color="#081b38" metalness={0.55} roughness={0.35} />
        </mesh>
      ))}
      {rollerXs.map((rx, i) => (
        <mesh key={`rol-${i}`} position={[rx, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.038, 0.038, 0.74, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
      {/* Conveyor Support Legs */}
      {[-2.1, -0.7, 0.8].map((lx, li) => (
        <React.Fragment key={`leg-${li}`}>
          <mesh position={[lx, 0.07, 0.36]}>
            <boxGeometry args={[0.06, 0.14, 0.06]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[lx, 0.07, -0.36]}>
            <boxGeometry args={[0.06, 0.14, 0.06]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </React.Fragment>
      ))}

      {/* Branched Outbound Lanes & Angled Diverter Arms */}
      {[-0.54, 0.54].map((lz, i) => (
        <group key={i}>
          <mesh position={[0.92, 0.14, lz]}>
            <boxGeometry args={[1.45, 0.1, 0.36]} />
            <meshStandardMaterial color="#1e6bb8" metalness={0.3} roughness={0.45} />
          </mesh>
          <mesh position={[0.26, 0.26, lz * 0.45]} rotation={[0, lz > 0 ? -0.45 : 0.45, 0]}>
            <boxGeometry args={[0.42, 0.08, 0.04]} />
            <meshStandardMaterial color="#d99b26" />
          </mesh>
        </group>
      ))}

      {/* Laser Triagem Scanner Portal */}
      <group position={[-0.1, 0.58, 0]}>
        <RoundedBox position={[0, 0, 0.5]} args={[0.14, 0.96, 0.1]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} />
        </RoundedBox>
        <RoundedBox position={[0, 0, -0.5]} args={[0.14, 0.96, 0.1]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} />
        </RoundedBox>
        <RoundedBox position={[0, 0.45, 0]} args={[0.22, 0.14, 1.14]} radius={0.03} smoothness={2}>
          <meshStandardMaterial color="#081b38" />
        </RoundedBox>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.08, 0.04, 0.6]} />
          <meshStandardMaterial color="#5aa5e6" emissive="#1e6bb8" emissiveIntensity={1.6} />
        </mesh>
        <mesh ref={scanBeamRef} position={[0, 0.02, 0]}>
          <planeGeometry args={[0.04, 0.72]} />
          <meshBasicMaterial color="#1e6bb8" transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Animated Multi-Client Fractional Cargo Boxes */}
      {boxColors.map((col, idx) => (
        <RoundedBox
          key={idx}
          ref={(el) => (boxesRef.current[idx] = el)}
          position={[-2 + idx * 0.8, 0.39, 0]}
          args={[0.34, 0.28, 0.34]}
          radius={0.02}
          smoothness={2}
        >
          <meshStandardMaterial color={col} roughness={0.38} />
        </RoundedBox>
      ))}

      {/* Steel Warehouse Staging Rack */}
      <group position={[1.85, 0.02, 1.15]}>
        {[-0.6, 0, 0.6].map((rx, ri) => (
          <React.Fragment key={`r-${ri}`}>
            <mesh position={[rx, 0.56, -0.26]}>
              <boxGeometry args={[0.05, 1.12, 0.05]} />
              <meshStandardMaterial color="#081b38" metalness={0.6} />
            </mesh>
            <mesh position={[rx, 0.56, 0.26]}>
              <boxGeometry args={[0.05, 1.12, 0.05]} />
              <meshStandardMaterial color="#081b38" metalness={0.6} />
            </mesh>
          </React.Fragment>
        ))}
        {[0.54, 1.05].map((by, bi) => (
          <mesh key={`b-${bi}`} position={[0, by, 0]}>
            <boxGeometry args={[1.28, 0.05, 0.56]} />
            <meshStandardMaterial color="#d99b26" />
          </mesh>
        ))}
        <PalletCargo position={[-0.3, 0.01, 0]} scale={0.45} />
        <PalletCargo position={[0.3, 0.56, 0]} scale={0.45} color="#5aa5e6" />
      </group>

      {/* Upgraded Yellow Forklift Loading Docked SeS Truck */}
      <group ref={forkliftRef} position={[0.9, 0.02, -1.25]}>
        <MiniForklift scale={0.9} />
      </group>
      <MiniSeSTruck position={[2.0, 0.02, -1.25]} rotation={[0, 0, 0]} scale={0.8} />

      <SoftShadowPlane position={[0, 0, 0]} scale={[7.2, 4.4]} opacity={0.26} />
    </group>
  );
}

/**
 * 04. DISTRIBUIÇÃO REGIONAL:
 * Sculpted multi-island Rio de Janeiro territory map + Base RJ Hub + 4 Regional Hubs + Trucks & Delivery Vans.
 */
function RegionalScene({ scrollProgress }) {
  const mapGroupRef = useRef();
  const truckRefs = useRef([]);
  const pulseRefs = useRef([]);
  const smoothPRef = useRef(0.4);

  // Sculpted organic coastal terrain via ExtrudeGeometry
  const territoryGeom = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.7, -1.55);
    s.quadraticCurveTo(-1.2, -1.85, 0.3, -1.55);
    s.quadraticCurveTo(1.8, -1.75, 2.75, -1.1);
    s.quadraticCurveTo(2.9, 0.1, 2.55, 1.45);
    s.quadraticCurveTo(1.2, 1.85, -0.35, 1.65);
    s.quadraticCurveTo(-2.1, 1.8, -2.7, 1.1);
    s.quadraticCurveTo(-2.95, -0.2, -2.7, -1.55);

    const geom = new THREE.ExtrudeGeometry(s, {
      depth: 0.16,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.04,
    });
    geom.rotateX(-Math.PI / 2);
    return geom;
  }, []);

  const plateauGeom = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.25, -0.75);
    s.quadraticCurveTo(0, -1.05, 1.25, -0.65);
    s.quadraticCurveTo(1.45, 0.15, 1.1, 0.85);
    s.quadraticCurveTo(0, 1.05, -1.1, 0.75);
    s.closePath();

    const geom = new THREE.ExtrudeGeometry(s, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.03,
    });
    geom.rotateX(-Math.PI / 2);
    return geom;
  }, []);

  const routes = useMemo(
    () => [
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.3, 0),
        new THREE.Vector3(-1.1, 0.7, -0.7),
        new THREE.Vector3(-2.1, 0.3, -1.2)
      ),
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.3, 0),
        new THREE.Vector3(1.1, 0.72, -0.75),
        new THREE.Vector3(2.2, 0.3, -1.0)
      ),
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.3, 0),
        new THREE.Vector3(-0.9, 0.65, 1.0),
        new THREE.Vector3(-1.85, 0.3, 1.4)
      ),
      new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.3, 0),
        new THREE.Vector3(1.2, 0.68, 0.9),
        new THREE.Vector3(2.1, 0.3, 1.3)
      ),
    ],
    []
  );

  const tubeGeoms = useMemo(
    () => routes.map((c) => new THREE.TubeGeometry(c, 36, 0.036, 8, false)),
    [routes]
  );

  useEffect(
    () => () => {
      territoryGeom.dispose();
      plateauGeom.dispose();
      tubeGeoms.forEach((g) => g.dispose());
    },
    [territoryGeom, plateauGeom, tubeGeoms]
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = scrollProgress ? scrollProgress.get() : 0.4;
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.0, delta);
    const p = smoothPRef.current;

    if (mapGroupRef.current) {
      mapGroupRef.current.rotation.y = THREE.MathUtils.damp(
        mapGroupRef.current.rotation.y,
        (p - 0.5) * 0.65,
        6.0,
        delta
      );
    }

    routes.forEach((curve, idx) => {
      const u = (t * (0.14 + idx * 0.025) + p * 0.75 + idx * 0.25) % 1;
      const truck = truckRefs.current[idx];
      if (truck) {
        const pos = curve.getPointAt(u);
        const tan = curve.getTangentAt(u);
        truck.position.copy(pos);
        truck.lookAt(pos.clone().add(tan));
        truck.rotateY(-Math.PI / 2);
      }
      const pin = pulseRefs.current[idx];
      if (pin) {
        pin.position.y = 0.85 + Math.sin(t * 3 + idx) * 0.08;
        pin.rotation.y += delta * 1.5;
      }
    });
  });

  const destinations = [
    { pos: [-2.1, 0.22, -1.2], height: 0.42 },
    { pos: [2.2, 0.22, -1.0], height: 0.56 },
    { pos: [-1.85, 0.22, 1.4], height: 0.38 },
    { pos: [2.1, 0.22, 1.3], height: 0.48 },
  ];

  return (
    <group ref={mapGroupRef} position={[0, -0.45, 0]}>
      <DioramaLighting accent="#d99b26" />

      {/* Coastal Water Accent Rings */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.22, 3.33, 64]} />
        <meshBasicMaterial color="#1e6bb8" transparent opacity={0.25} />
      </mesh>

      {/* Sculpted Coastal Territory & Elevated Central Region */}
      <mesh geometry={territoryGeom} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#e8f1fb" roughness={0.42} />
      </mesh>
      <mesh geometry={plateauGeom} position={[0, 0.21, 0]}>
        <meshStandardMaterial color="#1e6bb8" roughness={0.42} />
      </mesh>

      {/* Central Base Operacional RJ Command Hub */}
      <group position={[0, 0.32, 0]}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.42, 0.48, 0.44, 8]} />
          <meshStandardMaterial color="#081b38" roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.06, 8]} />
          <meshStandardMaterial color="#d99b26" />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <octahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial color="#f0b840" emissive="#d99b26" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.6, 0.72, 32]} />
          <meshBasicMaterial color="#d99b26" transparent opacity={0.75} />
        </mesh>
      </group>

      {/* Regional Municipality Towers & Pulsing Destination Pins */}
      {destinations.map((dest, i) => (
        <group key={i}>
          <mesh geometry={tubeGeoms[i]}>
            <meshStandardMaterial
              color={i % 2 === 0 ? '#d99b26' : '#1e6bb8'}
              emissive={i % 2 === 0 ? '#d99b26' : '#1e6bb8'}
              emissiveIntensity={0.8}
            />
          </mesh>
          <RoundedBox
            position={[dest.pos[0], dest.pos[1] + dest.height / 2, dest.pos[2]]}
            args={[0.38, dest.height, 0.38]}
            radius={0.04}
            smoothness={2}
          >
            <meshStandardMaterial color="#081b38" roughness={0.35} />
          </RoundedBox>
          <mesh
            ref={(el) => (pulseRefs.current[i] = el)}
            position={[dest.pos[0], 0.85, dest.pos[2]]}
          >
            <coneGeometry args={[0.14, 0.32, 6]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#f0b840' : '#1e6bb8'}
              emissive={i % 2 === 0 ? '#d99b26' : '#1e6bb8'}
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
      ))}

      {/* Mixed SeS Fleet (Box Trucks + Delivery Vans) Traveling Regional Spokes */}
      {routes.map((_, idx) => (
        <group key={idx} ref={(el) => (truckRefs.current[idx] = el)}>
          {idx % 2 === 0 ? (
            <MiniSeSTruck scale={0.42} withLogo />
          ) : (
            <MiniDeliveryVan scale={0.54} />
          )}
        </group>
      ))}

      <SoftShadowPlane position={[0, 0, 0]} scale={[7.2, 4.8]} opacity={0.25} />
    </group>
  );
}

export function ServiceDioramaCanvas({ type, scrollProgress = null }) {
  const cameraMap = {
    direto: { position: [0, 3.3, 6.0], fov: 36 },
    dedicada: { position: [3.5, 3.0, 4.7], fov: 36 },
    fracionado: { position: [3.6, 3.3, 5.2], fov: 37 },
    regional: { position: [0, 3.9, 5.6], fov: 36 },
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
