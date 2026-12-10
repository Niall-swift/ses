import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { SERVICES, SERVICES_NOTE } from '../../data/sesData';
import { Reveal, SectionHeader } from '../MotionPrimitives';
import { ServiceDioramaCanvas } from '../three/ServiceDioramas3D';

function ServiceEditorialRow({ service, index, onQuote }) {
  const rowRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start end', 'end start'],
  });

  // Subtle parallax depth on watermark number while 3D scene animates directly with scrollYProgress
  const numberY = useTransform(scrollYProgress, [0, 1], [35, -35]);
  const isReversed = index % 2 === 1;

  return (
    <div
      ref={rowRef}
      className="relative my-10 grid items-center gap-8 py-4 sm:my-16 sm:py-6 lg:grid-cols-12 lg:gap-10"
    >
      {/* Borderless Transparent 3D Scene Floating Directly on Page */}
      <div
        className={`relative lg:col-span-7 ${
          isReversed ? 'lg:order-2' : 'lg:order-1'
        }`}
      >
        <motion.span
          style={{ y: numberY }}
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 left-2 select-none font-display text-7xl font-bold tracking-tighter text-ses-blue/[0.07] sm:text-9xl"
        >
          {service.code}
        </motion.span>

        <div className="h-[290px] w-full cursor-grab active:cursor-grabbing sm:h-[360px] lg:h-[400px]">
          <ServiceDioramaCanvas type={service.sceneType} scrollProgress={scrollYProgress} />
        </div>
      </div>

      {/* Editorial Service Copy */}
      <Reveal
        delay={0.08}
        className={`rounded-3xl bg-white p-5 lg:col-span-5 ${isReversed ? 'lg:order-1' : 'lg:order-2'}`}
      >
        <div className="inline-flex items-center gap-2.5">
          <span className="inline-flex h-7 items-center rounded-lg bg-ses-navy px-2.5 font-display text-xs font-bold tracking-widest text-ses-amber">
            {service.code}
          </span>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-ses-blue">
            {service.subtitle}
          </span>
        </div>

        <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-ses-navy sm:text-3xl lg:text-4xl">
          {service.title}
        </h3>

        <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
          {service.description}
        </p>

        <div className="mt-6 space-y-2.5">
          {service.highlights.map((tag, i) => (
            <div key={i} className="flex items-center gap-2.5 text-sm font-semibold text-ses-navy">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-ses-gold" />
              <span>{tag}</span>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onQuote(service.title)}
            className="inline-flex items-center gap-2 rounded-xl bg-ses-navy px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-ses-blue"
          >
            Cotar esta Modalidade
            <ArrowUpRight className="h-4 w-4 text-ses-amber" />
          </button>
        </div>
      </Reveal>
    </div>
  );
}

export function ServicesSection({ onSelectService }) {
  const handleQuote = (serviceTitle) => {
    if (onSelectService) onSelectService(serviceTitle);
    const el = document.getElementById('contato');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="servicos" className="relative z-10 overflow-hidden bg-transparent py-16 sm:py-24">
      <div className="ses-container relative">
        <div data-route-block="servicos-top" data-stop-id="servicos">
          <div className="flex flex-col justify-between gap-6 bg-white py-4 lg:flex-row lg:items-end">
            <SectionHeader
              eyebrow="NOSSOS SERVIÇOS"
              title="Soluções para diferentes necessidades"
              subtitle="Modalidades pensadas para atender cada operação com segurança, agilidade e previsibilidade."
              light
            />
            <Reveal
              delay={0.12}
              className="max-w-md rounded-2xl border border-ses-blue/20 bg-ses-mist p-4 text-sm font-medium text-ses-navy"
            >
              {SERVICES_NOTE}
            </Reveal>
          </div>

          {SERVICES.slice(0, 2).map((service, idx) => (
            <ServiceEditorialRow
              key={service.id}
              service={service}
              index={idx}
              onQuote={handleQuote}
            />
          ))}
        </div>

        <div data-route-block="servicos-bottom" className="mt-24 sm:mt-32">
          {SERVICES.slice(2).map((service, idx) => (
            <ServiceEditorialRow
              key={service.id}
              service={service}
              index={idx + 2}
              onQuote={handleQuote}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
