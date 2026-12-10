import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Ultra-fast soft radial shadow plane (replaces multi-pass ContactShadows FBOs for locked 60fps).
 */
export function SoftShadowPlane({
  position = [0, 0.005, 0],
  scale = [8, 4.5],
  opacity = 0.34,
  color = '#081b38',
}) {
  const shadowTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 256, 128);
    ctx.save();
    ctx.translate(128, 64);
    ctx.scale(1, 0.5);
    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 120);
    grad.addColorStop(0, color);
    grad.addColorStop(0.55, 'rgba(8, 27, 56, 0.35)');
    grad.addColorStop(1, 'rgba(8, 27, 56, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [color]);

  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[scale[0], scale[1]]} />
      <meshBasicMaterial map={shadowTex} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}
