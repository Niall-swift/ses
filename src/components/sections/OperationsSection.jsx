import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import {
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
  Pause,
  Play,
  Route,
  Truck,
} from 'lucide-react';
import { BASE_RJ, COMPANY, WORKFLOWS } from '../../data/sesData';
import { Reveal, SectionHeader } from '../MotionPrimitives';
import { OperationsFlowCanvas } from '../three/OperationsFlow3D';

export function OperationsSection() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const [mode, setMode] = useState('direta');
  const [activeStep, setActiveStep] = useState(null);
  const [autoTour, setAutoTour] = useState(false);

  const flow = WORKFLOWS[mode];

  useEffect(() => {
    setActiveStep(null);
  }, [mode]);

  useEffect(() => {
    if (!autoTour) return undefined;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev === null ? 0 : (prev + 1) % flow.steps.length));
    }, 3200);
    return () => clearInterval(timer);
  }, [autoTour, flow.steps.length]);

  const currentStepObj = activeStep !== null ? flow.steps[activeStep] : null;

  return (
    <section
      ref={sectionRef}
      id="como-funciona"
      className="relative z-10 bg-transparent py-20 text-ses-navy sm:py-24"
    >
      <div className="ses-container">
        <div
          data-route-block="como-funciona"
          data-stop-id="como-funciona"
          className="pb-4"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="COMO FUNCIONA"
            title="Do ponto de coleta ao destino"
            subtitle="Fluxo completo do ponto de coleta ao destino final, adaptado às necessidades de cada carga."
            light
          />

          {/* Interactive Mode Switcher */}
          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            {[
              { id: 'direta', label: 'Operação Direta (3 Etapas)' },
              { id: 'fracionada', label: 'Operação Fracionada (6 Etapas)' },
            ].map((tab) => {
              const selected = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`relative rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition sm:text-sm ${
                    selected ? 'text-white' : 'text-slate-600 hover:text-ses-navy'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="flowTabIndicator"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-ses-navy shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Summary & Tour Action Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-ses-blue/15 px-3 py-1 font-display text-xs font-bold uppercase tracking-wider text-ses-navy">
              {flow.badge}
            </span>
            <p className="text-sm text-slate-600">{flow.summary}</p>
          </div>

          <div className="flex items-center gap-2">
            {activeStep !== null && (
              <button
                type="button"
                onClick={() => {
                  setAutoTour(false);
                  setActiveStep(null);
                }}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-ses-navy transition hover:border-ses-blue/40"
              >
                Visão Geral
              </button>
            )}
            <button
              type="button"
              onClick={() => setAutoTour((a) => !a)}
              className="inline-flex items-center gap-1.5 rounded-full border border-ses-gold/40 bg-white px-3.5 py-1.5 text-xs font-bold text-ses-navy shadow-sm transition hover:bg-ses-gold/10"
            >
              {autoTour ? (
                <Pause className="h-3.5 w-3.5 text-ses-gold" />
              ) : (
                <Play className="h-3.5 w-3.5 text-ses-gold" />
              )}
              {autoTour ? 'Pausar' : 'Apresentação'}
            </button>
          </div>
        </div>

        {/* Borderless Transparent 3D Pipeline Directly on Page */}
        <div className="relative mt-4">
          <div className="h-[310px] w-full cursor-grab active:cursor-grabbing sm:h-[380px] lg:h-[430px]">
            <OperationsFlowCanvas
              mode={mode}
              activeStepIndex={activeStep}
              scrollProgress={scrollYProgress}
            />
          </div>

          {/* Floating Step Detail Banner when a step is focused */}
          {currentStepObj && (
            <div className="mx-auto mt-2 max-w-2xl rounded-2xl border border-ses-blue/25 bg-white/95 p-4 text-center shadow-md backdrop-blur-md">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-ses-blue">
                <Compass className="h-3.5 w-3.5 text-ses-gold" />
                Etapa {currentStepObj.number} • {currentStepObj.label}
              </div>
              <p className="mt-1 text-sm font-medium text-ses-navy">{currentStepObj.detail}</p>
            </div>
          )}
        </div>

        {/* Clickable Step Timeline */}
        <div
          className={`mt-5 grid gap-3 ${
            mode === 'direta' ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
          }`}
        >
          {flow.steps.map((step, idx) => {
            const isActive = idx === activeStep;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  setAutoTour(false);
                  setActiveStep((prev) => (prev === idx ? null : idx));
                }}
                className={`group flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  isActive
                    ? 'border-ses-gold bg-white shadow-lg ring-1 ring-ses-gold/30'
                    : 'border-slate-200 bg-white/80 hover:border-ses-blue/40 hover:bg-white hover:shadow-md'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-ses-gold text-white'
                      : 'bg-ses-navy text-ses-amber group-hover:bg-ses-blue group-hover:text-white'
                  }`}
                >
                  {step.number}
                </div>
                <div className="min-w-0">
                  <div className="truncate font-display text-xs font-bold tracking-wider text-ses-navy sm:text-sm">
                    {step.label}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {isActive ? 'Etapa ativa' : 'Ver etapa'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        </div>

        {/* BASE OPERACIONAL - RIO DE JANEIRO */}
        <div
          id="base-rj"
          data-route-block="base-rj"
          data-stop-id="base-rj"
          className="mt-28 grid items-center gap-10 lg:grid-cols-12 lg:gap-12"
        >
          <Reveal className="rounded-3xl bg-white p-6 shadow-sm lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-ses-blue/25 bg-ses-blue/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-ses-navy">
              <MapPin className="h-3.5 w-3.5 text-ses-gold" />
              {BASE_RJ.eyebrow}
            </div>
            <h3 className="mt-4 font-display text-3xl font-bold text-ses-navy sm:text-4xl">
              {BASE_RJ.title}
            </h3>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              {BASE_RJ.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3">
              {[
                { icon: Building2, title: 'Recebimento', sub: 'Docas dedicadas na Base RJ' },
                { icon: CheckCircle2, title: 'Triagem & Separação', sub: 'Controle por lote e destino' },
                { icon: Route, title: 'Roteirização', sub: 'Planejamento inteligente' },
                { icon: Truck, title: 'Expedição Ágil', sub: 'Frota adaptada à carga' },
              ].map((feat, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm"
                >
                  <feat.icon className="h-5 w-5 text-ses-blue" />
                  <div className="mt-2 font-display text-sm font-bold text-ses-navy">{feat.title}</div>
                  <div className="mt-0.5 text-xs text-slate-500">{feat.sub}</div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-7">
            <div className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
              <img
                src={COMPANY.basePhotoSrc}
                alt="Base Operacional SeS Expresso no Rio de Janeiro"
                className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                loading="lazy"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ses-navy/85 via-ses-navy/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-ses-amber px-3 py-1 text-xs font-bold text-ses-navy">
                    <MapPin className="h-3.5 w-3.5" />
                    {COMPANY.addressHint}
                  </div>
                  <div className="mt-2 font-display text-lg font-bold text-white sm:text-xl">
                    Estrutura preparada para recebimento, triagem e distribuição
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
