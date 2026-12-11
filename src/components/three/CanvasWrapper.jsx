import React, { Component, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="flex h-full w-full items-center justify-center p-4">
            <img
              src="/assets/truck-ref.jpg"
              alt="Frota SeS Expresso"
              className="max-h-full w-auto object-contain mix-blend-multiply"
            />
          </div>
        )
      );
    }
    return this.props.children;
  }
}

/**
 * Visibility-aware Three.js Canvas wrapper:
 * Mounts WebGL contexts only while near or inside the viewport so browsers never
 * hit active WebGL context limits or freeze offscreen render loops.
 */
export function ViewportCanvas({
  children,
  camera = { position: [7, 4, 9], fov: 38 },
  className = '',
  dpr = [1, 1.5],
  shadows = false,
  alwaysActive = false,
  fallback = null,
}) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(() => alwaysActive);

  useEffect(() => {
    if (alwaysActive) {
      setInView(true);
      return undefined;
    }

    const el = containerRef.current;
    if (!el) return undefined;

    let rafId = null;

    const checkVisibility = () => {
      rafId = null;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      const vw = window.innerWidth || document.documentElement.clientWidth || 1200;
      const marginY = 240;
      const isVisible =
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom >= -marginY &&
        rect.top <= vh + marginY &&
        rect.right >= 0 &&
        rect.left <= vw;
      setInView((prev) => (prev === isVisible ? prev : isVisible));
    };

    const scheduleCheck = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(checkVisibility);
      }
    };

    checkVisibility();
    const t1 = setTimeout(checkVisibility, 200);
    const t2 = setTimeout(checkVisibility, 800);

    window.addEventListener('scroll', scheduleCheck, { capture: true, passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setInView(true);
          } else {
            scheduleCheck();
          }
        },
        { rootMargin: '240px 0px', threshold: 0 }
      );
      observer.observe(el);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('scroll', scheduleCheck, { capture: true });
      window.removeEventListener('resize', scheduleCheck);
      if (observer) observer.disconnect();
    };
  }, [alwaysActive]);

  const active = alwaysActive || inView;

  return (
    <div ref={containerRef} className={`relative h-full w-full ${className}`}>
      {active ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Canvas
            shadows={shadows}
            dpr={dpr}
            camera={camera}
            frameloop="always"
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            style={{ touchAction: 'pan-y' }}
          >
            {children}
          </Canvas>
        </WebGLErrorBoundary>
      ) : (
        <div className="h-full w-full" aria-hidden="true" />
      )}
    </div>
  );
}
