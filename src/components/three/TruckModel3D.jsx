import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { COMPANY } from '../../data/sesData';

/**
 * Generates a crisp side-wall CanvasTexture with the exact untouched SeS logo
 * seamlessly centered on a pure white cargo-box surface.
 */
export function useSeSBoxTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const drawBase = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle vertical aluminum panel seams
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 2;
      for (let x = 64; x < canvas.width; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 12);
        ctx.lineTo(x, canvas.height - 28);
        ctx.stroke();
      }

      // Metallic top & bottom trim rails
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, canvas.width, 10);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, canvas.height - 26, canvas.width, 26);

      // Red & white DOT reflective safety strip along lower rail
      for (let x = 0; x < canvas.width; x += 48) {
        ctx.fillStyle = (x / 48) % 2 === 0 ? '#dc2626' : '#f8fafc';
        ctx.fillRect(x + 4, canvas.height - 18, 40, 9);
      }
    };

    drawBase();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = COMPANY.logoSrc;
    img.onload = () => {
      drawBase();
      const logoSize = 376;
      const dx = (canvas.width - logoSize) / 2;
      const dy = (canvas.height - 26 - logoSize) / 2 + 4;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(dx - 8, dy - 8, logoSize + 16, logoSize + 16);
      ctx.drawImage(img, dx, dy, logoSize, logoSize);
      tex.needsUpdate = true;
    };

    return tex;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/**
 * Detailed heavy-duty tire + deep-dish alloy rim + brake drum + 8 lug nuts
 */
const WheelAssembly = React.forwardRef(({ position, dual = false, radius = 0.46 }, ref) => {
  const tireWidth = dual ? 0.24 : 0.28;
  const zSign = position[2] > 0 ? 1 : -1;

  const renderSingleTire = (offsetZ, isOuter) => (
    <group position={[0, 0, offsetZ]}>
      {/* Main Tread Cylinder */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, tireWidth, 32]} />
        <meshStandardMaterial color="#181b20" roughness={0.86} metalness={0.08} />
      </mesh>
      {/* Rounded Tire Sidewall Shoulders */}
      <mesh position={[0, 0, zSign * (tireWidth * 0.44)]}>
        <torusGeometry args={[radius * 0.82, radius * 0.17, 12, 32]} />
        <meshStandardMaterial color="#1d2128" roughness={0.82} metalness={0.08} />
      </mesh>
      {/* Machined Alloy Rim Outer Dish Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.59, radius * 0.59, tireWidth + 0.02, 24]} />
        <meshStandardMaterial color="#dce4ee" roughness={0.22} metalness={0.88} />
      </mesh>
      {/* Recessed Dark Rim Barrel */}
      <mesh position={[0, 0, zSign * 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.47, radius * 0.47, tireWidth + 0.01, 20]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.82} />
      </mesh>
      {/* Brake Drum Backing */}
      <mesh position={[0, 0, -zSign * 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.42, radius * 0.42, 0.1, 18]} />
        <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.65} />
      </mesh>
      {isOuter && (
        <>
          {/* Center Axle Hub Cap */}
          <mesh position={[0, 0, zSign * (tireWidth * 0.52)]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[radius * 0.21, radius * 0.24, 0.09, 18]} />
            <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.8} />
          </mesh>
          {/* Chrome Ring & 8 Lug Nuts */}
          <mesh position={[0, 0, zSign * (tireWidth * 0.55)]}>
            <torusGeometry args={[radius * 0.36, 0.012, 8, 24]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
          {Array.from({ length: 8 }).map((_, i) => {
            const ang = (i / 8) * Math.PI * 2;
            const r = radius * 0.36;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * r, Math.sin(ang) * r, zSign * (tireWidth * 0.54)]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.02, 0.02, 0.04, 6]} />
                <meshStandardMaterial color="#f1f5f9" metalness={0.95} roughness={0.15} />
              </mesh>
            );
          })}
        </>
      )}
    </group>
  );

  return (
    <group ref={ref} position={position}>
      {renderSingleTire(0, true)}
      {dual && renderSingleTire(-zSign * 0.29, false)}
    </group>
  );
});

/**
 * Detailed slatted wooden pallet + taped cardboard cargo boxes + SeS strapping bands
 */
export const PalletCargo = ({ position = [0, 0, 0], scale = 1, color = '#c89b62' }) => (
  <group position={position} scale={scale}>
    {/* Slatted Wooden Pallet: 3 stringers + 4 deck planks */}
    {[-0.36, 0, 0.36].map((pz, i) => (
      <mesh key={`s-${i}`} position={[0, 0.03, pz]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.055, 0.08]} />
        <meshStandardMaterial color="#7c5228" roughness={0.88} />
      </mesh>
    ))}
    {[-0.33, -0.11, 0.11, 0.33].map((px, i) => (
      <mesh key={`d-${i}`} position={[px, 0.068, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.024, 0.92]} />
        <meshStandardMaterial color="#a6743f" roughness={0.85} />
      </mesh>
    ))}

    {/* Stacked Cardboard Boxes with Packing Tape */}
    {[
      [-0.22, 0.26, -0.22],
      [0.22, 0.26, -0.22],
      [-0.22, 0.26, 0.22],
      [0.22, 0.26, 0.22],
      [-0.22, 0.62, -0.22],
      [0.22, 0.62, -0.22],
      [-0.22, 0.62, 0.22],
      [0.22, 0.62, 0.22],
    ].map(([bx, by, bz], idx) => (
      <group key={idx} position={[bx, by, bz]}>
        <RoundedBox args={[0.4, 0.34, 0.4]} radius={0.015} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial
            color={idx % 3 === 0 ? '#d5aa74' : color}
            roughness={0.76}
            metalness={0.04}
          />
        </RoundedBox>
        {/* Packing tape seam */}
        <mesh position={[0, 0.172, 0]}>
          <boxGeometry args={[0.38, 0.008, 0.055]} />
          <meshStandardMaterial color="#e5c89b" roughness={0.45} />
        </mesh>
      </group>
    ))}

    {/* Dual Navy Load Straps */}
    <mesh position={[0, 0.44, 0]}>
      <boxGeometry args={[0.88, 0.025, 0.88]} />
      <meshStandardMaterial color="#081b38" roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.78, 0]}>
      <boxGeometry args={[0.88, 0.025, 0.88]} />
      <meshStandardMaterial color="#1e6bb8" roughness={0.45} />
    </mesh>
  </group>
);

/**
 * Full Sculpted Hero 3D SeS 8x2 Box Truck (VW Constellation / Meteor inspired)
 */
export function SeSHeroTruck3D({
  speed = 1.2,
  lightsOn = true,
  doorsOpen = false,
  doorsOpenRef = null,
  steerRef = null,
  position = [0, 0, 0],
  scale = 1,
}) {
  const truckGroupRef = useRef();
  const bodyBounceRef = useRef();
  const leftDoorRef = useRef();
  const rightDoorRef = useRef();
  const rampRef = useRef();
  const rearPalletRef = useRef();
  const domeLightRef = useRef();
  const wheelRefs = useRef([]);
  const steerHubRefs = useRef([]);

  const boxTexture = useSeSBoxTexture();

  // Sculpted aerodynamic roof deflector geometry via ExtrudeGeometry
  const roofDeflectorGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.78, 0);
    shape.lineTo(0.88, 0);
    shape.quadraticCurveTo(0.45, 0.56, -0.78, 0.88);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 2.06,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.05,
    });
    geom.translate(0, 0, -1.03);
    return geom;
  }, []);

  useEffect(() => () => roofDeflectorGeom.dispose(), [roofDeflectorGeom]);

  const axles = useMemo(
    () => [
      { x: 2.72, dual: false },
      { x: 0.42, dual: false },
      { x: -2.08, dual: true },
      { x: -3.22, dual: true },
    ],
    []
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    wheelRefs.current.forEach((wheel) => {
      if (wheel) wheel.rotation.z -= delta * speed * 3.2;
    });

    if (bodyBounceRef.current) {
      const amp = speed > 0.05 ? 0.012 : 0.0025;
      bodyBounceRef.current.position.y = Math.sin(t * 6.5) * amp;
      bodyBounceRef.current.rotation.z = Math.sin(t * 3.8) * (amp * 0.22);
    }

    const isOpen = doorsOpenRef ? doorsOpenRef.current : doorsOpen;
    const targetAngle = isOpen ? 2.05 : 0;
    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.damp(
        leftDoorRef.current.rotation.y,
        -targetAngle,
        7.5,
        delta
      );
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = THREE.MathUtils.damp(
        rightDoorRef.current.rotation.y,
        targetAngle,
        7.5,
        delta
      );
    }

    // Smoothly unfold rear loading ramp, shift rear pallet & fade in interior dome light
    if (rampRef.current) {
      const targetRampZ = isOpen ? -3.35 : -2.2;
      const targetRampRot = isOpen ? 0.34 : 0;
      rampRef.current.position.x = THREE.MathUtils.damp(rampRef.current.position.x, targetRampZ, 6.5, delta);
      rampRef.current.rotation.z = THREE.MathUtils.damp(rampRef.current.rotation.z, targetRampRot, 6.5, delta);
      rampRef.current.visible = rampRef.current.position.x < -2.32;
    }
    if (rearPalletRef.current) {
      const targetPalletX = isOpen ? -2.42 : -2.05;
      rearPalletRef.current.position.x = THREE.MathUtils.damp(rearPalletRef.current.position.x, targetPalletX, 5.5, delta);
    }
    if (domeLightRef.current) {
      domeLightRef.current.intensity = THREE.MathUtils.damp(
        domeLightRef.current.intensity,
        isOpen ? 3.8 : 0,
        8.0,
        delta
      );
    }

    // Articulate bitruck dual front steer axles smoothly
    const targetSteer = steerRef ? steerRef.current : Math.sin(t * 0.6) * 0.08;
    steerHubRefs.current.forEach((hub, idx) => {
      if (!hub) return;
      const factor = idx < 2 ? 1 : 0.65; // second steer axle turns proportionally less (real 8x2 Ackermann)
      hub.rotation.y = THREE.MathUtils.damp(hub.rotation.y, targetSteer * factor, 6.5, delta);
    });
  });

  return (
    <group ref={truckGroupRef} position={position} scale={scale}>
      {/* Axles & Sculpted Wheels (with articulated 8x2 dual steer hubs on front 2 axles) */}
      {axles.map((axle, aIdx) => {
        const isSteer = aIdx < 2;
        return (
          <group key={aIdx}>
            <mesh position={[axle.x, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.075, 0.075, 1.92, 12]} />
              <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.38} />
            </mesh>
            <group
              position={[axle.x, 0.46, 1.04]}
              ref={isSteer ? (el) => (steerHubRefs.current[aIdx * 2] = el) : undefined}
            >
              <WheelAssembly
                ref={(el) => (wheelRefs.current[aIdx * 2] = el)}
                position={[0, 0, 0]}
                dual={axle.dual}
              />
            </group>
            <group
              position={[axle.x, 0.46, -1.04]}
              ref={isSteer ? (el) => (steerHubRefs.current[aIdx * 2 + 1] = el) : undefined}
            >
              <WheelAssembly
                ref={(el) => (wheelRefs.current[aIdx * 2 + 1] = el)}
                position={[0, 0, 0]}
                dual={axle.dual}
              />
            </group>
          </group>
        );
      })}

      {/* Suspended Chassis, Cab & Cargo Body */}
      <group ref={bodyBounceRef}>
        {/* Main Steel Chassis Rails + Crossmembers */}
        {[-0.44, 0.44].map((z, idx) => (
          <mesh key={idx} position={[-0.2, 0.84, z]} castShadow>
            <boxGeometry args={[7.85, 0.22, 0.11]} />
            <meshStandardMaterial color="#111827" roughness={0.5} metalness={0.75} />
          </mesh>
        ))}
        {[-3.6, -1.4, 0.9, 2.2].map((cx, idx) => (
          <mesh key={`cm-${idx}`} position={[cx, 0.84, 0]}>
            <boxGeometry args={[0.12, 0.18, 0.88]} />
            <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.7} />
          </mesh>
        ))}

        {/* Brushed-Aluminum Cylindrical Fuel Tanks (with Rounded End Caps & Filler Neck) */}
        {[0.92, -0.92].map((zPos, i) => (
          <group key={i} position={[1.45, 0.68, zPos]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.28, 0.28, 0.92, 28]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} />
            </mesh>
            {/* Rounded Tank Caps */}
            {[-0.46, 0.46].map((ex, ei) => (
              <mesh key={ei} position={[ex, 0, 0]} scale={[0.35, 1, 1]}>
                <sphereGeometry args={[0.28, 20, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
            {/* Filler Cap */}
            <mesh position={[0.22, 0.28, zPos > 0 ? 0.12 : -0.12]}>
              <cylinderGeometry args={[0.055, 0.055, 0.05, 12]} />
              <meshStandardMaterial color="#0f172a" metalness={0.7} />
            </mesh>
            {/* Steel Mounting Straps */}
            {[-0.26, 0.26].map((sx, si) => (
              <mesh key={si} position={[sx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.292, 0.292, 0.05, 22]} />
                <meshStandardMaterial color="#1e293b" roughness={0.55} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Battery Box + Air Reservoirs */}
        <RoundedBox position={[-0.65, 0.72, 0.86]} args={[0.62, 0.34, 0.36]} radius={0.03} smoothness={2}>
          <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.5} />
        </RoundedBox>
        <mesh position={[-0.65, 0.66, -0.84]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.68, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.6} />
        </mesh>

        {/* Side Underride Guard Rails with Vertical Uprights */}
        {[-1.08, 1.08].map((zPos, i) => (
          <group key={i} position={[-0.82, 0.72, zPos]}>
            <RoundedBox args={[1.65, 0.08, 0.045]} radius={0.015} smoothness={2}>
              <meshStandardMaterial color="#dce4ee" metalness={0.72} roughness={0.28} />
            </RoundedBox>
            <RoundedBox position={[0, -0.15, 0]} args={[1.65, 0.08, 0.045]} radius={0.015} smoothness={2}>
              <meshStandardMaterial color="#dce4ee" metalness={0.72} roughness={0.28} />
            </RoundedBox>
            {[-0.55, 0.55].map((ux, ui) => (
              <mesh key={ui} position={[ux, 0.04, -Math.sign(zPos) * 0.1]}>
                <boxGeometry args={[0.06, 0.36, 0.2]} />
                <meshStandardMaterial color="#1e293b" />
              </mesh>
            ))}
          </group>
        ))}

        {/* Arched Rear Wheel Mudguards */}
        {[-2.08, -3.22].map((ax, ai) =>
          [-1.02, 1.02].map((az, zi) => (
            <mesh key={`mg-${ai}-${zi}`} position={[ax, 0.56, az]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.53, 0.08, 8, 20, Math.PI]} />
              <meshStandardMaterial color="#111827" roughness={0.75} />
            </mesh>
          ))
        )}

        {/* Rear Bumper Bar & Multi-LED Tail Lights */}
        <RoundedBox position={[-4.24, 0.56, 0]} args={[0.16, 0.15, 2.3]} radius={0.025} smoothness={2} castShadow>
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
        </RoundedBox>
        {[-0.92, 0.92].map((zPos, i) => (
          <group key={i} position={[-4.32, 0.72, zPos]}>
            <mesh>
              <boxGeometry args={[0.05, 0.14, 0.42]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[-0.01, 0, -0.1]}>
              <boxGeometry args={[0.04, 0.1, 0.18]} />
              <meshStandardMaterial
                color="#ef4444"
                emissive="#dc2626"
                emissiveIntensity={lightsOn ? 2.0 : 0.25}
              />
            </mesh>
            <mesh position={[-0.01, 0, 0.1]}>
              <boxGeometry args={[0.04, 0.1, 0.14]} />
              <meshStandardMaterial
                color="#f59e0b"
                emissive="#f59e0b"
                emissiveIntensity={lightsOn ? 1.5 : 0.2}
              />
            </mesh>
          </group>
        ))}

        {/* ==================== SCULPTED AERODYNAMIC CAB ==================== */}
        <group position={[2.75, 0, 0]}>
          {/* Lower Cab Chassis Skirt */}
          <RoundedBox position={[-0.08, 1.24, 0]} args={[2.12, 0.84, 2.26]} radius={0.08} smoothness={4} castShadow receiveShadow>
            <meshStandardMaterial color="#f8fafc" roughness={0.26} metalness={0.12} />
          </RoundedBox>

          {/* Sculpted Arched Front Wheel Fenders + Side Access Steps */}
          {[-1.12, 1.12].map((zPos, i) => (
            <group key={i}>
              <mesh position={[-0.03, 0.62, zPos]}>
                <torusGeometry args={[0.55, 0.085, 10, 24, Math.PI]} />
                <meshStandardMaterial color="#1e293b" roughness={0.72} />
              </mesh>
              {/* Dual Recessed Cab Boarding Steps */}
              <mesh position={[0.42, 0.72, zPos * 0.98]}>
                <boxGeometry args={[0.42, 0.05, 0.14]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0.42, 0.94, zPos * 0.98]}>
                <boxGeometry args={[0.42, 0.05, 0.14]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
              </mesh>
            </group>
          ))}

          {/* Upper Beveled Cab Body */}
          <RoundedBox position={[-0.18, 2.22, 0]} args={[1.92, 1.18, 2.24]} radius={0.12} smoothness={4} castShadow receiveShadow>
            <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.1} />
          </RoundedBox>

          {/* Corner Aerodynamic Cab Wind Deflectors */}
          {[-1.08, 1.08].map((zPos, i) => (
            <RoundedBox
              key={i}
              position={[0.72, 1.98, zPos]}
              rotation={[0, zPos > 0 ? 0.18 : -0.18, 0]}
              args={[0.24, 0.9, 0.12]}
              radius={0.04}
              smoothness={3}
            >
              <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
            </RoundedBox>
          ))}

          {/* Visible Sculpted Cab Interior (Seats, Dashboard, Telemetry & Steering Wheel) */}
          <group position={[-0.08, 1.92, 0]}>
            {/* Dashboard Console */}
            <RoundedBox position={[0.56, -0.04, 0]} args={[0.38, 0.28, 1.88]} radius={0.04} smoothness={2}>
              <meshStandardMaterial color="#1e293b" roughness={0.7} />
            </RoundedBox>
            {/* Illuminated Instrument Cluster */}
            <mesh position={[0.45, 0.12, 0.48]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[0.34, 0.1]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
            {/* Driver & Passenger Seats */}
            {[0.48, -0.48].map((sz, si) => (
              <group key={si} position={[-0.12, -0.02, sz]}>
                <RoundedBox position={[0, -0.1, 0]} args={[0.38, 0.14, 0.44]} radius={0.03} smoothness={2}>
                  <meshStandardMaterial color="#1e293b" roughness={0.8} />
                </RoundedBox>
                <RoundedBox position={[-0.14, 0.24, 0]} rotation={[0, 0, 0.12]} args={[0.14, 0.54, 0.42]} radius={0.03} smoothness={2}>
                  <meshStandardMaterial color="#334155" roughness={0.8} />
                </RoundedBox>
              </group>
            ))}
            {/* Steering Wheel */}
            <mesh position={[0.32, 0.16, 0.48]} rotation={[0, Math.PI / 2, -0.45]}>
              <torusGeometry args={[0.16, 0.022, 8, 20]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
          </group>

          {/* Semi-Transparent Tinted Curved Windshield Glass */}
          <RoundedBox position={[0.74, 2.2, 0]} rotation={[0, 0, -0.16]} args={[0.08, 0.96, 2.0]} radius={0.03} smoothness={3}>
            <meshStandardMaterial
              color="#0b2242"
              roughness={0.06}
              metalness={0.85}
              transparent
              opacity={0.46}
            />
          </RoundedBox>
          {/* Rear Cab Air Intake Snorkel & Vertical Exhaust */}
          <mesh position={[-1.08, 2.35, -0.92]}>
            <cylinderGeometry args={[0.065, 0.065, 1.55, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[-1.08, 2.2, 0.92]}>
            <boxGeometry args={[0.16, 1.25, 0.16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.55} />
          </mesh>
          {/* Twin Windshield Wipers */}
          {[-0.45, 0.42].map((wz, wi) => (
            <mesh key={wi} position={[0.85, 1.88, wz]} rotation={[0.45, 0, -0.16]}>
              <boxGeometry args={[0.02, 0.03, 0.62]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
          ))}

          {/* Sun Visor above Windshield */}
          <RoundedBox position={[0.92, 2.74, 0]} rotation={[0, 0, -0.16]} args={[0.28, 0.13, 2.16]} radius={0.04} smoothness={3}>
            <meshStandardMaterial color="#0f172a" roughness={0.32} metalness={0.5} />
          </RoundedBox>

          {/* Amber Roof Clearance Marker Lights */}
          {[-0.68, 0, 0.68].map((zPos, i) => (
            <RoundedBox key={i} position={[0.9, 2.82, zPos]} args={[0.06, 0.045, 0.15]} radius={0.01} smoothness={2}>
              <meshStandardMaterial
                color="#fbbf24"
                emissive="#f59e0b"
                emissiveIntensity={lightsOn ? 2.2 : 0.2}
              />
            </RoundedBox>
          ))}

          {/* Sculpted Aerodynamic Roof Deflector (ExtrudeGeometry) */}
          <mesh position={[-0.22, 2.78, 0]} geometry={roofDeflectorGeom} castShadow>
            <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.12} />
          </mesh>

          {/* Iconic Slatted Front Grille Assembly */}
          <RoundedBox position={[0.98, 1.48, 0]} args={[0.1, 0.88, 1.46]} radius={0.03} smoothness={3}>
            <meshStandardMaterial color="#181c24" roughness={0.5} metalness={0.45} />
          </RoundedBox>
          {[-0.26, -0.09, 0.08, 0.25].map((gy, gi) => (
            <RoundedBox key={gi} position={[1.03, 1.48 + gy, 0]} args={[0.045, 0.06, 1.34]} radius={0.01} smoothness={2}>
              <meshStandardMaterial
                color={gi === 2 ? '#e2e8f0' : '#334155'}
                metalness={gi === 2 ? 0.92 : 0.45}
                roughness={gi === 2 ? 0.18 : 0.55}
              />
            </RoundedBox>
          ))}
          {/* Chrome-Ringed Front Emblem */}
          <mesh position={[1.05, 1.48, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.16, 0.045, 28]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.12} />
          </mesh>
          <mesh position={[1.06, 1.48, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.115, 0.115, 0.05, 28]} />
            <meshStandardMaterial color="#081b38" metalness={0.6} roughness={0.28} />
          </mesh>

          {/* Sculpted Front Bumper + Fog Lights + License Plate */}
          <RoundedBox position={[0.99, 0.9, 0]} args={[0.24, 0.34, 2.26]} radius={0.06} smoothness={3} castShadow>
            <meshStandardMaterial color="#f1f5f9" roughness={0.26} metalness={0.14} />
          </RoundedBox>
          <mesh position={[1.115, 0.86, 0]}>
            <boxGeometry args={[0.02, 0.14, 0.46]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
          {[-0.84, 0.84].map((fz, fi) => (
            <mesh key={`fog-${fi}`} position={[1.11, 0.84, fz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.05, 0.05, 0.02, 14]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#fde68a"
                emissiveIntensity={lightsOn ? 2.0 : 0.2}
              />
            </mesh>
          ))}

          {/* Projector Headlights & Volumetric Beams */}
          {[-0.86, 0.86].map((zPos, i) => (
            <group key={i} position={[1.06, 1.05, zPos]}>
              <RoundedBox args={[0.07, 0.18, 0.35]} radius={0.02} smoothness={2}>
                <meshStandardMaterial
                  color="#ffffff"
                  emissive="#fef08a"
                  emissiveIntensity={lightsOn ? 2.8 : 0.2}
                />
              </RoundedBox>
              <mesh position={[0, 0.13, zPos > 0 ? 0.06 : -0.06]}>
                <boxGeometry args={[0.05, 0.06, 0.14]} />
                <meshStandardMaterial
                  color="#f59e0b"
                  emissive="#f59e0b"
                  emissiveIntensity={lightsOn ? 2.2 : 0.2}
                />
              </mesh>
              {lightsOn && (
                <mesh position={[1.65, -0.2, 0]} rotation={[0, 0, Math.PI / 2 - 0.08]}>
                  <coneGeometry args={[0.68, 3.1, 24, 1, true]} />
                  <meshBasicMaterial
                    color="#fef3c7"
                    transparent
                    opacity={0.07}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              )}
            </group>
          ))}

          {/* Cab Side Windows, Door Handles & Dual Convex Mirrors */}
          {[-1.12, 1.12].map((zPos, i) => (
            <group key={i}>
              <RoundedBox position={[0.12, 2.25, zPos]} args={[1.04, 0.68, 0.04]} radius={0.03} smoothness={2}>
                <meshStandardMaterial color="#0b2242" roughness={0.08} metalness={0.85} transparent opacity={0.48} />
              </RoundedBox>
              <RoundedBox position={[-0.36, 1.62, zPos + (zPos > 0 ? 0.02 : -0.02)]} args={[0.14, 0.08, 0.04]} radius={0.015} smoothness={2}>
                <meshStandardMaterial color="#1e293b" roughness={0.45} />
              </RoundedBox>
              {/* Mirror Arms & Dual Housing (Main + Wide-Angle Spotter) */}
              <mesh position={[0.72, 2.42, zPos + (zPos > 0 ? 0.16 : -0.16)]}>
                <cylinderGeometry args={[0.022, 0.022, 0.3, 8]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} />
              </mesh>
              <mesh position={[0.72, 1.98, zPos + (zPos > 0 ? 0.16 : -0.16)]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} />
              </mesh>
              <RoundedBox position={[0.76, 2.25, zPos + (zPos > 0 ? 0.27 : -0.27)]} args={[0.16, 0.44, 0.12]} radius={0.03} smoothness={3} castShadow>
                <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.45} />
              </RoundedBox>
              <RoundedBox position={[0.76, 1.92, zPos + (zPos > 0 ? 0.26 : -0.26)]} args={[0.14, 0.18, 0.11]} radius={0.025} smoothness={2}>
                <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.4} />
              </RoundedBox>
            </group>
          ))}

          {/* Front Kerb Blind-Spot Mirror */}
          <mesh position={[0.98, 2.75, 1.02]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
          </mesh>
        </group>

        {/* ==================== CORRUGATED BAÚ DE CARGA (LOGO SES EXATA) ==================== */}
        <group position={[-1.4, 2.34, 0]}>
          {/* Cargo Box Floor & Roof */}
          <mesh position={[0, -1.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.56, 0.12, 2.34]} />
            <meshStandardMaterial color="#334155" roughness={0.75} />
          </mesh>
          <RoundedBox position={[0, 1.25, 0]} args={[5.62, 0.1, 2.38]} radius={0.03} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#f8fafc" roughness={0.28} />
          </RoundedBox>
          <mesh position={[2.74, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.08, 2.54, 2.34]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.32} />
          </mesh>

          {/* Left & Right Side Walls with Exact SeS Logo Texture */}
          <mesh position={[0, 0, 1.15]} castShadow receiveShadow>
            <boxGeometry args={[5.56, 2.52, 0.06]} />
            <meshStandardMaterial map={boxTexture} roughness={0.3} metalness={0.04} />
          </mesh>
          <mesh position={[0, 0, -1.15]} rotation={[0, Math.PI, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.56, 2.52, 0.06]} />
            <meshStandardMaterial map={boxTexture} roughness={0.3} metalness={0.04} />
          </mesh>

          {/* Physical 3D Corrugated Aluminum Side Ribs (Flanking the SeS Logo Zone) */}
          {[-2.45, -2.05, -1.65, 1.65, 2.05, 2.45].map((rx, ri) => (
            <React.Fragment key={`rib-${ri}`}>
              <mesh position={[rx, 0.04, 1.185]}>
                <boxGeometry args={[0.045, 2.28, 0.018]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.35} metalness={0.3} />
              </mesh>
              <mesh position={[rx, 0.04, -1.185]}>
                <boxGeometry args={[0.045, 2.28, 0.018]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.35} metalness={0.3} />
              </mesh>
            </React.Fragment>
          ))}

          {/* Brushed Aluminum Top & Corner Extrusions + Amber Side Marker LEDs */}
          {[
            [0, 1.26, 1.17],
            [0, 1.26, -1.17],
          ].map(([x, y, z], i) => (
            <mesh key={i} position={[x, y, z]}>
              <boxGeometry args={[5.62, 0.085, 0.085]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
            </mesh>
          ))}
          {[-2.2, 0, 2.2].map((mx, mi) => (
            <React.Fragment key={`sm-${mi}`}>
              <mesh position={[mx, -1.18, 1.19]}>
                <boxGeometry args={[0.1, 0.04, 0.02]} />
                <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={lightsOn ? 1.8 : 0.2} />
              </mesh>
              <mesh position={[mx, -1.18, -1.19]}>
                <boxGeometry args={[0.1, 0.04, 0.02]} />
                <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={lightsOn ? 1.8 : 0.2} />
              </mesh>
            </React.Fragment>
          ))}

          {/* Interior Warm Dome Light + Detailed Slatted Pallets inside the Baú */}
          <pointLight
            ref={domeLightRef}
            position={[0.6, 0.95, 0]}
            intensity={0}
            distance={6}
            color="#fde68a"
          />
          <PalletCargo position={[1.7, -1.18, -0.52]} />
          <PalletCargo position={[1.7, -1.18, 0.52]} />
          <PalletCargo position={[0.45, -1.18, -0.52]} />
          <PalletCargo position={[0.45, -1.18, 0.52]} />
          <PalletCargo position={[-0.85, -1.18, -0.52]} />
          <PalletCargo position={[-0.85, -1.18, 0.52]} />
          <group ref={rearPalletRef} position={[-2.05, -1.18, 0]}>
            <PalletCargo position={[0, 0, 0]} />
          </group>

          {/* Animated Brushed-Aluminum Rear Loading Ramp */}
          <group ref={rampRef} position={[-2.2, -1.28, 0]} visible={false}>
            <RoundedBox args={[1.3, 0.06, 1.88]} radius={0.015} smoothness={2}>
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
            </RoundedBox>
            <mesh position={[0, 0.035, 0.88]}>
              <boxGeometry args={[1.24, 0.02, 0.06]} />
              <meshStandardMaterial color="#d99b26" />
            </mesh>
            <mesh position={[0, 0.035, -0.88]}>
              <boxGeometry args={[1.24, 0.02, 0.06]} />
              <meshStandardMaterial color="#d99b26" />
            </mesh>
          </group>

          {/* Articulated Double Rear Doors with Twin Stainless Locking Bars */}
          <group ref={rightDoorRef} position={[-2.76, 0, 1.14]}>
            <RoundedBox position={[0, 0, -0.57]} args={[0.075, 2.48, 1.13]} radius={0.015} smoothness={2} castShadow receiveShadow>
              <meshStandardMaterial color="#f1f5f9" roughness={0.3} metalness={0.18} />
            </RoundedBox>
            {[-0.35, -0.88].map((rz, rzi) => (
              <mesh key={rzi} position={[-0.05, 0, rz]}>
                <cylinderGeometry args={[0.018, 0.018, 2.34, 10]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
          </group>

          <group ref={leftDoorRef} position={[-2.76, 0, -1.14]}>
            <RoundedBox position={[0, 0, 0.57]} args={[0.075, 2.48, 1.13]} radius={0.015} smoothness={2} castShadow receiveShadow>
              <meshStandardMaterial color="#f1f5f9" roughness={0.3} metalness={0.18} />
            </RoundedBox>
            {[0.35, 0.88].map((lz, lzi) => (
              <mesh key={lzi} position={[-0.05, 0, lz]}>
                <cylinderGeometry args={[0.018, 0.018, 2.34, 10]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

/**
 * Upgraded sculpted Mini SeS Box Truck for 3D Service & Operational Flow scenes
 */
export function MiniSeSTruck({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  cabColor = '#f8fafc',
  withLogo = true,
  wheelSpeed = 3.6,
}) {
  const boxTex = useSeSBoxTexture();
  const wheelRefs = useRef([]);

  useFrame((_, rawDelta) => {
    if (!wheelSpeed) return;
    const delta = Math.min(rawDelta, 0.05);
    wheelRefs.current.forEach((w) => {
      if (w) w.rotation.z -= delta * wheelSpeed;
    });
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Wheels with Alloy Rims & Lug Detail */}
      {[
        [0.66, 0.145, 0.29],
        [0.66, 0.145, -0.29],
        [-0.5, 0.145, 0.29],
        [-0.5, 0.145, -0.29],
        [-0.84, 0.145, 0.29],
        [-0.84, 0.145, -0.29],
      ].map(([wx, wy, wz], idx) => (
        <group key={idx} ref={(el) => (wheelRefs.current[idx] = el)} position={[wx, wy, wz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.145, 0.145, 0.105, 18]} />
            <meshStandardMaterial color="#111827" roughness={0.85} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.088, 0.088, 0.112, 14]} />
            <meshStandardMaterial color="#dce4ee" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.12, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Chassis, Underride Guard & Fuel Tank */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[2.04, 0.1, 0.5]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.4} />
      </mesh>
      <mesh position={[-1.04, 0.17, 0]}>
        <boxGeometry args={[0.06, 0.06, 0.62]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      {[-0.24, 0.24].map((tz, ti) => (
        <mesh key={`tl-${ti}`} position={[-1.12, 0.25, tz]}>
          <boxGeometry args={[0.03, 0.055, 0.11]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.5} />
        </mesh>
      ))}
      <mesh position={[0.25, 0.2, 0.28]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.34, 14]} />
        <meshStandardMaterial color="#dce4ee" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Sculpted Beveled Cab */}
      <RoundedBox position={[0.72, 0.54, 0]} args={[0.58, 0.64, 0.62]} radius={0.06} smoothness={3} castShadow>
        <meshStandardMaterial color={cabColor} roughness={0.24} />
      </RoundedBox>
      {/* Roof Wind Deflector & Sun Visor */}
      <RoundedBox position={[0.62, 0.92, 0]} rotation={[0, 0, 0.28]} args={[0.38, 0.14, 0.56]} radius={0.03} smoothness={2}>
        <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
      </RoundedBox>
      <RoundedBox position={[0.98, 0.81, 0]} rotation={[0, 0, -0.14]} args={[0.09, 0.04, 0.58]} radius={0.01} smoothness={2}>
        <meshStandardMaterial color="#0f172a" />
      </RoundedBox>
      {/* Recessed Windshield, Side Windows & Dual Mirrors */}
      <RoundedBox position={[0.99, 0.63, 0]} args={[0.05, 0.27, 0.54]} radius={0.015} smoothness={2}>
        <meshStandardMaterial color="#0b1d36" roughness={0.08} metalness={0.85} />
      </RoundedBox>
      {[-0.315, 0.315].map((sz, si) => (
        <group key={`cab-side-${si}`}>
          <RoundedBox position={[0.76, 0.63, sz]} args={[0.28, 0.21, 0.025]} radius={0.01} smoothness={2}>
            <meshStandardMaterial color="#0b1d36" roughness={0.08} metalness={0.85} />
          </RoundedBox>
          <RoundedBox position={[0.93, 0.64, sz + (sz > 0 ? 0.055 : -0.055)]} args={[0.05, 0.14, 0.035]} radius={0.01} smoothness={2}>
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </RoundedBox>
        </group>
      ))}
      <mesh position={[1.01, 0.4, 0]}>
        <boxGeometry args={[0.03, 0.18, 0.4]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Front Bumper */}
      <RoundedBox position={[1.01, 0.25, 0]} args={[0.08, 0.1, 0.64]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
      </RoundedBox>
      {/* Headlights */}
      {[-0.2, 0.2].map((z, i) => (
        <mesh key={i} position={[1.02, 0.31, z]}>
          <boxGeometry args={[0.04, 0.065, 0.11]} />
          <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={1.6} />
        </mesh>
      ))}
      {/* Sculpted Cargo Box */}
      <RoundedBox position={[-0.36, 0.66, 0]} args={[1.52, 0.82, 0.64]} radius={0.025} smoothness={2} castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.28} />
      </RoundedBox>
      {withLogo && (
        <>
          <mesh position={[-0.36, 0.66, 0.324]}>
            <planeGeometry args={[1.46, 0.76]} />
            <meshStandardMaterial map={boxTex} roughness={0.3} />
          </mesh>
          <mesh position={[-0.36, 0.66, -0.324]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.46, 0.76]} />
            <meshStandardMaterial map={boxTex} roughness={0.3} />
          </mesh>
        </>
      )}
    </group>
  );
}

/**
 * Compact SeS Urban Delivery Van (inspired by the Page 5 Base RJ utility van)
 */
export function MiniDeliveryVan({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, wheelSpeed = 4.2 }) {
  const boxTex = useSeSBoxTexture();
  const wheelRefs = useRef([]);

  useFrame((_, rawDelta) => {
    if (!wheelSpeed) return;
    const delta = Math.min(rawDelta, 0.05);
    wheelRefs.current.forEach((w) => {
      if (w) w.rotation.z -= delta * wheelSpeed;
    });
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {[
        [0.44, 0.115, 0.24],
        [0.44, 0.115, -0.24],
        [-0.42, 0.115, 0.24],
        [-0.42, 0.115, -0.24],
      ].map(([wx, wy, wz], idx) => (
        <group key={idx} ref={(el) => (wheelRefs.current[idx] = el)} position={[wx, wy, wz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.115, 0.115, 0.085, 16]} />
            <meshStandardMaterial color="#111827" roughness={0.85} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.09, 12]} />
            <meshStandardMaterial color="#dce4ee" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.02, 0.16, 0]}>
        <boxGeometry args={[1.28, 0.07, 0.44]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} />
      </mesh>
      <RoundedBox position={[-0.14, 0.44, 0]} args={[1.12, 0.54, 0.5]} radius={0.055} smoothness={3} castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.25} />
      </RoundedBox>
      {/* Aerodynamic Van Nose & Hood */}
      <RoundedBox position={[0.46, 0.35, 0]} rotation={[0, 0, -0.18]} args={[0.4, 0.36, 0.48]} radius={0.06} smoothness={3} castShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.24} />
      </RoundedBox>
      {/* Front Grille, Bumper, Headlights & Side Windows */}
      <mesh position={[0.66, 0.26, 0]}>
        <boxGeometry args={[0.04, 0.1, 0.34]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {[-0.17, 0.17].map((hz, hi) => (
        <mesh key={`vh-${hi}`} position={[0.66, 0.3, hz]}>
          <boxGeometry args={[0.04, 0.06, 0.09]} />
          <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={1.6} />
        </mesh>
      ))}
      {[-0.18, 0.18].map((tz, ti) => (
        <mesh key={`vt-${ti}`} position={[-0.7, 0.32, tz]}>
          <boxGeometry args={[0.03, 0.1, 0.08]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.4} />
        </mesh>
      ))}
      <mesh position={[0.43, 0.5, 0]} rotation={[0, 0, -0.34]}>
        <boxGeometry args={[0.05, 0.23, 0.44]} />
        <meshStandardMaterial color="#0b1d36" roughness={0.08} metalness={0.85} />
      </mesh>
      {[-0.248, 0.248].map((wz, wi) => (
        <mesh key={`vw-${wi}`} position={[0.38, 0.47, wz]}>
          <boxGeometry args={[0.2, 0.17, 0.02]} />
          <meshStandardMaterial color="#0b1d36" roughness={0.08} metalness={0.85} />
        </mesh>
      ))}
      <mesh position={[-0.22, 0.44, 0.254]}>
        <planeGeometry args={[0.8, 0.42]} />
        <meshStandardMaterial map={boxTex} roughness={0.3} />
      </mesh>
      <mesh position={[-0.22, 0.44, -0.254]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.8, 0.42]} />
        <meshStandardMaterial map={boxTex} roughness={0.3} />
      </mesh>
    </group>
  );
}

/**
 * Detailed Yellow Warehouse Forklift with ROPS Canopy Pillars, Rotating Beacon & Animated Lift Mast
 */
export function MiniForklift({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, hasCargo = true }) {
  const carriageRef = useRef();

  useFrame((state) => {
    if (carriageRef.current) {
      // Smooth hydraulic lift & lower motion
      carriageRef.current.position.y = 0.08 + (Math.sin(state.clock.elapsedTime * 1.9) * 0.5 + 0.5) * 0.16;
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Wheels */}
      {[
        [0.24, 0.115, 0.22],
        [0.24, 0.115, -0.22],
        [-0.24, 0.1, 0.2],
        [-0.24, 0.1, -0.2],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.09, 14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.85} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.095, 10]} />
            <meshStandardMaterial color="#eab308" roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Sculpted Yellow Counterweight & Chassis */}
      <RoundedBox position={[-0.04, 0.28, 0]} args={[0.68, 0.27, 0.42]} radius={0.05} smoothness={3} castShadow>
        <meshStandardMaterial color="#eab308" roughness={0.3} metalness={0.18} />
      </RoundedBox>
      <mesh position={[-0.31, 0.29, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.14, 0.14, 0.4, 16]} />
        <meshStandardMaterial color="#ca8a04" roughness={0.4} />
      </mesh>
      {/* Driver Seat */}
      <RoundedBox position={[-0.06, 0.47, 0]} args={[0.18, 0.16, 0.18]} radius={0.03} smoothness={2}>
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </RoundedBox>
      {/* 4 Solid Tubular ROPS Canopy Pillars + Overhead Guard + Beacon */}
      {[
        [0.14, 0.56, 0.17],
        [0.14, 0.56, -0.17],
        [-0.24, 0.56, 0.17],
        [-0.24, 0.56, -0.17],
      ].map(([px, py, pz], i) => (
        <mesh key={`p-${i}`} position={[px, py, pz]}>
          <cylinderGeometry args={[0.018, 0.018, 0.4, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} />
        </mesh>
      ))}
      <RoundedBox position={[-0.05, 0.76, 0]} args={[0.44, 0.035, 0.38]} radius={0.01} smoothness={2}>
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </RoundedBox>
      <mesh position={[-0.2, 0.81, 0]}>
        <cylinderGeometry args={[0.035, 0.04, 0.07, 12]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.8} />
      </mesh>
      {/* Twin Hydraulic Mast Uprights */}
      {[-0.12, 0.12].map((mz, i) => (
        <mesh key={i} position={[0.35, 0.54, mz]}>
          <boxGeometry args={[0.05, 0.82, 0.05]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
        </mesh>
      ))}
      {/* Animated Vertical Fork Carriage + Pallet */}
      <group ref={carriageRef}>
        <mesh position={[0.38, 0.18, 0]}>
          <boxGeometry args={[0.04, 0.18, 0.32]} />
          <meshStandardMaterial color="#334155" metalness={0.7} />
        </mesh>
        {[-0.1, 0.1].map((z, i) => (
          <mesh key={i} position={[0.56, 0.1, z]}>
            <boxGeometry args={[0.38, 0.028, 0.05]} />
            <meshStandardMaterial color="#64748b" metalness={0.85} />
          </mesh>
        ))}
        {hasCargo && <PalletCargo position={[0.58, 0.12, 0]} scale={0.42} />}
      </group>
    </group>
  );
}
