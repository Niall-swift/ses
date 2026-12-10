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
 * Automatically pauses the render loop when scrolled off-screen to preserve 60fps across all devices.
 */
export function ViewportCanvas({
  children,
  camera = { position: [7, 4, 9], fov: 38 },
  className = '',
  dpr = [1, 1.75],
  shadows = true,
  fallback = null,
}) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: '150px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={`relative h-full w-full ${className}`}>
      <WebGLErrorBoundary fallback={fallback}>
        <Canvas
          shadows={shadows}
          dpr={dpr}
          camera={camera}
          frameloop={inView ? 'always' : 'never'}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ touchAction: 'pan-y' }}
        >
          {children}
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
