import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export const Reveal = ({ children, delay = 0, y = 26, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.18 }}
    transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerGrid = ({ children, className = '', stagger = 0.08 }) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.15 }}
    variants={{
      hidden: {},
      visible: {
        transition: { staggerChildren: stagger },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, className = '' }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 24, scale: 0.97 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

/**
 * Interactive 3D perspective tilt card with dynamic cursor spotlight.
 * Falls back gracefully on touch devices without hover jitter.
 */
export const TiltCard3D = ({ children, className = '', glowColor = 'rgba(217, 155, 38, 0.22)' }) => {
  const cardRef = useRef(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 220, damping: 24 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 220, damping: 24 });

  const handleMove = (e) => {
    if (!cardRef.current || e.pointerType === 'touch') return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mx.set(px - 0.5);
    my.set(py - 0.5);
    setSpot({ x: px * 100, y: py * 100, active: true });
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
    setSpot((s) => ({ ...s, active: false }));
  };

  return (
    <div style={{ perspective: '1000px' }} className="h-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={`relative h-full transition-shadow duration-300 ${className}`}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${spot.x}% ${spot.y}%, ${glowColor}, transparent 70%)`,
          }}
        />
        {children}
      </motion.div>
    </div>
  );
};

export const SectionHeader = ({ eyebrow, title, subtitle, align = 'left', light = true }) => (
  <Reveal className={`${align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}`}>
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] ${
        light
          ? 'border-ses-blue/25 bg-ses-blue/10 text-ses-royal'
          : 'border-ses-gold/30 bg-ses-gold/10 text-ses-amber'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${light ? 'bg-ses-gold' : 'bg-ses-amber animate-pulse'}`} />
      {eyebrow}
    </div>
    <h2
      className={`mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl ${
        light ? 'text-ses-navy' : 'text-white'
      }`}
    >
      {title}
    </h2>
    {subtitle && (
      <p
        className={`mt-4 text-base leading-relaxed sm:text-lg ${
          light ? 'text-slate-600' : 'text-slate-300'
        }`}
      >
        {subtitle}
      </p>
    )}
  </Reveal>
);
