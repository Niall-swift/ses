import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ViewportCanvas } from './CanvasWrapper';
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
  const lastPreset = useRef(preset);

  useEffect(() => {
    lastPreset.current = preset;
    userInteractingRef.current = false;
  }, [preset, userInteractingRef]);

  useFrame((_, delta) => {
    if (userInteractingRef.current) return;

    const p = scrollProgress ? scrollProgress.get() : 0;

    if (manualPresetActive && CAMERA_PRESETS[preset]) {
      const cfg = CAMERA_PRESETS[preset];
      desiredPos.current.set(...cfg.pos);
      desiredTarget.current.set(...cfg.target);
    } else {
      // Scroll-reactive cinematic camera orbit: front 3/4 -> broadside SeS logo -> rear open baú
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

    const step = Math.min(1, delta * 3.6);
    camera.position.lerp(desiredPos.current, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, step);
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
  const lastScrollRef = useRef(0);

  useFrame((_, delta) => {
    const p = scrollProgress ? scrollProgress.get() : 0;
    const scrollDelta = (p - lastScrollRef.current) * 28;
    lastScrollRef.current = p;

    stripesRef.current.forEach((mesh) => {
      if (!mesh) return;
      mesh.position.x -= delta * speed * 3.6 + scrollDelta;
      if (mesh.position.x < -12) mesh.position.x += 24;
      if (mesh.position.x > 12) mesh.position.x -= 24;
    });

    if (ringRef.current) {
      ringRef.current.rotation.z = p * Math.PI * 0.65;
    }
  });

  return (
    <group position={[0, -0.01, 0]}>
      {/* Subtle Blue & Gold Circular Floor Accents */}
      <mesh ref={ringRef} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.8, 4.92, 72]} />
        <meshBasicMaterial color="#1e6bb8" transparent opacity={0.22} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.18, 5.24, 72]} />
        <meshBasicMaterial color="#d99b26" transparent opacity={0.35} />
      </mesh>

      {/* Clean Subtle Lane Markers in SeS Blue & Gold */}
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

function ScrollReactiveTruck({ speed, lightsOn, doorsOpen, manualDoorsOverride, scrollProgress }) {
  const wrapperRef = useRef();
  const [autoDoors, setAutoDoors] = React.useState(false);
  const lastAutoRef = useRef(false);

  useFrame((_, delta) => {
    const p = scrollProgress ? scrollProgress.get() : 0;

    // Gentle scroll-linked forward drive-out onto the page route as user scrolls past Hero
    if (wrapperRef.current) {
      const driveForward = p > 0.45 ? (p - 0.45) * 6.5 : Math.sin(p * Math.PI) * 0.4;
      const targetX = -0.15 + driveForward;
      const targetRotY = THREE.MathUtils.lerp(0, -0.22, p);
      wrapperRef.current.position.x = THREE.MathUtils.lerp(wrapperRef.current.position.x, targetX, delta * 5);
      wrapperRef.current.rotation.y = THREE.MathUtils.lerp(wrapperRef.current.rotation.y, targetRotY, delta * 5);
    }

    if (!manualDoorsOverride) {
      const shouldOpen = p > 0.25 && p < 0.65;
      if (shouldOpen !== lastAutoRef.current) {
        lastAutoRef.current = shouldOpen;
        setAutoDoors(shouldOpen);
      }
    }
  });

  const effectiveDoors = manualDoorsOverride ? doorsOpen : autoDoors;

  return (
    <group ref={wrapperRef}>
      <SeSHeroTruck3D
        speed={speed}
        lightsOn={lightsOn}
        doorsOpen={effectiveDoors}
        scale={0.96}
      />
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
    >
      {/* Crisp Bright Studio Lighting tailored for Pure White Page Background */}
      <ambientLight intensity={0.95} />
      <directionalLight
        position={[9, 13, 8]}
        intensity={1.75}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={28}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <directionalLight position={[-9, 6, -6]} intensity={0.95} color="#5aa5e6" />
      <pointLight position={[5, 3, 4]} intensity={0.85} color="#f0b840" distance={14} />

      {/* Offline Studio Reflections */}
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
        dampingFactor={0.07}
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
        {/* Soft natural shadow directly onto the white webpage */}
        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.34}
          scale={18}
          blur={2.4}
          far={4.5}
          color="#081b38"
        />
      </group>
    </ViewportCanvas>
  );
}
