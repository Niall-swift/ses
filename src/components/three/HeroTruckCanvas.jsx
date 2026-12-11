import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ViewportCanvas } from './CanvasWrapper';
import { SoftShadowPlane } from './SoftShadowPlane';
import { SeSHeroTruck3D } from './TruckModel3D';

const CAMERA_PRESETS = {
  hero: { pos: [7.6, 3.15, 7.1], target: [0.25, 1.5, 0] },
  side: { pos: [0.2, 2.3, 9.8], target: [-0.2, 1.6, 0] },
  cab: { pos: [6.4, 2.25, 4.1], target: [2.4, 1.6, 0] },
  rear: { pos: [-7.1, 2.8, 5.2], target: [-2.1, 1.6, 0] },
};

function ScrollAndCameraRig({
  preset,
  manualPresetActive,
  controlsRef,
  userInteractingRef,
  scrollProgress,
}) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.pos));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.target));
  const smoothPRef = useRef(0);

  useEffect(() => {
    userInteractingRef.current = false;
  }, [preset, userInteractingRef]);

  useFrame((_, rawDelta) => {
    if (userInteractingRef.current) return;

    const delta = Math.min(rawDelta, 0.05);
    const targetP = scrollProgress ? scrollProgress.get() : 0;
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.5, delta);
    const p = smoothPRef.current;

    if (manualPresetActive && CAMERA_PRESETS[preset]) {
      const cfg = CAMERA_PRESETS[preset];
      desiredPos.current.set(...cfg.pos);
      desiredTarget.current.set(...cfg.target);
    } else {
      const angle = 0.78 + p * 1.75;
      const radius = 10.1 - Math.sin(p * Math.PI) * 0.7;
      const height = 3.15 + p * 0.75;
      desiredPos.current.set(
        Math.cos(angle) * radius,
        height,
        Math.sin(angle) * radius
      );
      desiredTarget.current.set(0.25 - p * 1.8, 1.55, 0);
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.current.x, 5.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.current.y, 5.5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.current.z, 5.5, delta);

    if (controlsRef.current) {
      const t = controlsRef.current.target;
      t.x = THREE.MathUtils.damp(t.x, desiredTarget.current.x, 5.5, delta);
      t.y = THREE.MathUtils.damp(t.y, desiredTarget.current.y, 5.5, delta);
      t.z = THREE.MathUtils.damp(t.z, desiredTarget.current.z, 5.5, delta);
      controlsRef.current.update();
    }
  });

  return null;
}

/**
 * Clean light-studio floor accents (no dark box) blending seamlessly into the white page
 */
function LightStudioFloorAccents({ speed, scrollProgress }) {
  const stripesRef = useRef([]);
  const ringRef = useRef();
  const stripePositions = useMemo(() => [-10, -6, -2, 2, 6, 10], []);
  const smoothPRef = useRef(0);
  const lastScrollRef = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const targetP = scrollProgress ? scrollProgress.get() : 0;
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.5, delta);
    const p = smoothPRef.current;

    const scrollDelta = (p - lastScrollRef.current) * 24;
    lastScrollRef.current = p;

    stripesRef.current.forEach((mesh) => {
      if (!mesh) return;
      mesh.position.x -= delta * speed * 3.4 + scrollDelta;
      if (mesh.position.x < -12) mesh.position.x += 24;
      if (mesh.position.x > 12) mesh.position.x -= 24;
    });

    if (ringRef.current) {
      ringRef.current.rotation.z = p * Math.PI * 0.65;
    }
  });

  return (
    <group position={[0, -0.01, 0]}>
      <mesh ref={ringRef} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.8, 4.92, 72]} />
        <meshBasicMaterial color="#1e6bb8" transparent opacity={0.22} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.18, 5.24, 72]} />
        <meshBasicMaterial color="#d99b26" transparent opacity={0.35} />
      </mesh>

      {stripePositions.map((sx, idx) => (
        <mesh
          key={idx}
          ref={(el) => (stripesRef.current[idx] = el)}
          position={[sx, 0.008, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[1.45, 0.1]} />
          <meshBasicMaterial
            color={idx % 2 === 0 ? '#1e6bb8' : '#d99b26'}
            transparent
            opacity={0.28}
          />
        </mesh>
      ))}
    </group>
  );
}

function AerodynamicStreams({ speed }) {
  const streamsRef = useRef([]);
  const configs = useMemo(
    () => [
      { y: 2.9, z: 1.35, len: 2.2, col: '#5aa5e6', offset: 0 },
      { y: 3.65, z: -1.25, len: 2.8, col: '#d99b26', offset: 2.5 },
      { y: 1.25, z: 1.55, len: 1.9, col: '#1e6bb8', offset: 4.8 },
      { y: 3.35, z: 0.4, len: 2.4, col: '#5aa5e6', offset: 7.2 },
    ],
    []
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    streamsRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.visible = speed > 0.05;
      if (speed > 0.05) {
        mesh.position.x -= delta * speed * 6.2;
        if (mesh.position.x < -7) mesh.position.x = 7.5;
      }
    });
  });

  return (
    <group>
      {configs.map((cfg, idx) => (
        <mesh
          key={idx}
          ref={(el) => (streamsRef.current[idx] = el)}
          position={[4 - cfg.offset, cfg.y, cfg.z]}
        >
          <boxGeometry args={[cfg.len, 0.018, 0.018]} />
          <meshBasicMaterial color={cfg.col} transparent opacity={0.32} />
        </mesh>
      ))}
    </group>
  );
}

function ScrollReactiveTruck({ speed, lightsOn, doorsOpen, manualDoorsOverride, scrollProgress }) {
  const wrapperRef = useRef();
  const smoothPRef = useRef(0);
  const doorsOpenRef = useRef(doorsOpen);
  const steerRef = useRef(0);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const targetP = scrollProgress ? scrollProgress.get() : 0;
    smoothPRef.current = THREE.MathUtils.damp(smoothPRef.current, targetP, 6.5, delta);
    const p = smoothPRef.current;

    if (wrapperRef.current) {
      const driveForward = p > 0.45 ? (p - 0.45) * 6.5 : Math.sin(p * Math.PI) * 0.4;
      const targetX = -0.15 + driveForward;
      const targetRotY = THREE.MathUtils.lerp(0, -0.22, p);
      wrapperRef.current.position.x = THREE.MathUtils.damp(wrapperRef.current.position.x, targetX, 7, delta);
      wrapperRef.current.rotation.y = THREE.MathUtils.damp(wrapperRef.current.rotation.y, targetRotY, 7, delta);
    }

    steerRef.current = Math.sin(state.clock.elapsedTime * 0.8) * 0.07 - p * 0.18;
    doorsOpenRef.current = manualDoorsOverride ? doorsOpen : p > 0.25 && p < 0.65;
  });

  return (
    <group ref={wrapperRef}>
      <SeSHeroTruck3D
        speed={speed}
        lightsOn={lightsOn}
        doorsOpenRef={doorsOpenRef}
        steerRef={steerRef}
        scale={0.96}
      />
      <AerodynamicStreams speed={speed} />
    </group>
  );
}

export function HeroTruckCanvas({
  cameraPreset = 'hero',
  manualPresetActive = false,
  doorsOpen = false,
  manualDoorsOverride = false,
  lightsOn = true,
  speed = 1.2,
  scrollProgress = null,
}) {
  const controlsRef = useRef();
  const userInteractingRef = useRef(false);

  return (
    <ViewportCanvas
      camera={{ position: CAMERA_PRESETS.hero.pos, fov: 36 }}
      className="h-full w-full"
      dpr={[1, 1.5]}
      shadows={false}
    >
      <ambientLight intensity={0.95} />
      <directionalLight position={[9, 13, 8]} intensity={1.75} color="#ffffff" />
      <directionalLight position={[-9, 6, -6]} intensity={0.95} color="#5aa5e6" />
      <pointLight position={[5, 3, 4]} intensity={0.85} color="#f0b840" distance={14} />

      <Environment resolution={128} frames={1} environmentIntensity={0.55}>
        <Lightformer form="rect" intensity={2.0} position={[0, 7, 3]} scale={[12, 4, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.3} position={[-8, 3, -4]} scale={[8, 4, 1]} color="#1e6bb8" />
        <Lightformer form="rect" intensity={1.1} position={[8, 2, 4]} scale={[6, 3, 1]} color="#f0b840" />
      </Environment>

      <ScrollAndCameraRig
        preset={cameraPreset}
        manualPresetActive={manualPresetActive}
        controlsRef={controlsRef}
        userInteractingRef={userInteractingRef}
        scrollProgress={scrollProgress}
      />

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2 - 0.06}
        dampingFactor={0.08}
        enableDamping
        onStart={() => {
          userInteractingRef.current = true;
        }}
        target={CAMERA_PRESETS.hero.target}
      />

      <group position={[0, -0.45, 0]}>
        <ScrollReactiveTruck
          speed={speed}
          lightsOn={lightsOn}
          doorsOpen={doorsOpen}
          manualDoorsOverride={manualDoorsOverride}
          scrollProgress={scrollProgress}
        />
        <LightStudioFloorAccents speed={speed} scrollProgress={scrollProgress} />
        <SoftShadowPlane position={[0, 0.01, 0]} scale={[11.2, 4.4]} opacity={0.34} />
      </group>
    </ViewportCanvas>
  );
}
