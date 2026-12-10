import React, { useRef, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Compass,
  Lightbulb,
  MapPin,
  Pause,
  Play,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { COMPANY } from '../../data/sesData';
import { HeroTruckCanvas } from '../three/HeroTruckCanvas';

const CAMERA_OPTIONS = [
  { id: 'auto', label: 'Automático' },
  { id: 'hero', label: '3/4 Frota' },
  { id: 'side', label: 'Lateral' },
  { id: 'cab', label: 'Cabine' },
  { id: 'rear', label: 'Baú' },
];

export function HeroSection() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const [cameraMode, setCameraMode] = useState('auto');
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [manualDoorsOverride, setManualDoorsOverride] = useState(false);
  const [lightsOn, setLightsOn] = useState(true);
  const [moving, setMoving] = useState(true);

  const handleToggleDoors = () => {
    setManualDoorsOverride(true);
    setDoorsOpen((prev) => {
      const next = !prev;
      if (next) setCameraMode('rear');
      else if (cameraMode === 'rear') setCameraMode('auto');
      return next;
    });
  };

  return (
    <section
      ref={sectionRef}
      id="inicio"
      className="relative z-10 overflow-hidden bg-transparent pt-24 pb-12 sm:pt-28 sm:pb-16 lg:min-h-[92vh] lg:pt-32"
    >

      <div
        data-route-block="hero"
        className="ses-container relative grid items-center gap-6 lg:grid-cols-12 lg:gap-8"
      >
        {/* Left Copy Column */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="order-2 lg:order-1 lg:col-span-5"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-ses-blue/25 bg-ses-blue/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-ses-navy">
            <span className="h-2 w-2 rounded-full bg-ses-gold animate-pulse" />
            {COMPANY.pillarsLine}
          </div>

          <h1 className="mt-5 font-display text-3xl font-bold leading-[1.08] tracking-tight text-ses-navy sm:text-5xl xl:text-[3.3rem]">
            {COMPANY.headlineTop}
            <span className="mt-1 block bg-gradient-to-r from-ses-blue via-ses-navy to-ses-gold bg-clip-text text-transparent">
              {COMPANY.headlineBottom}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            A <strong className="font-semibold text-ses-navy">{COMPANY.legalName}</strong> entrega
            soluções personalizadas para empresas que exigem agilidade, segurança, flexibilidade e
            eficiência em cada rota.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <a
              href="#contato"
              className="inline-flex items-center gap-2 rounded-xl bg-ses-navy px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-ses-navy/15 transition-all hover:-translate-y-0.5 hover:bg-ses-blue sm:text-base"
            >
              Solicitar Cotação
              <ArrowRight className="h-4 w-4 text-ses-amber" />
            </a>
            <a
              href="#servicos"
              className="inline-flex items-center gap-2 rounded-xl border border-ses-blue/30 bg-white px-5 py-3.5 text-sm font-bold text-ses-navy shadow-sm transition hover:border-ses-gold hover:bg-ses-mist sm:text-base"
            >
              Nossos Serviços
            </a>
          </div>

          {/* Operational Highlight Pills */}
          <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {[
              { icon: MapPin, label: 'Base Operacional', value: 'Rio de Janeiro' },
              { icon: Truck, label: 'Modalidades', value: 'Direto & Fracionado' },
              { icon: ShieldCheck, label: 'Operação', value: 'Controle & Prazo' },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + idx * 0.08, duration: 0.5 }}
                className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/85 px-3.5 py-3 shadow-sm backdrop-blur-sm"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ses-navy text-ses-amber">
                  <item.icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </div>
                  <div className="text-xs font-bold text-ses-navy sm:text-sm">{item.value}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right Borderless 3D Truck Stage Blending Directly Into Page */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 lg:order-2 lg:col-span-7"
        >
          <div className="relative">
            {/* Borderless Transparent 3D Viewport */}
            <div className="h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[440px] lg:h-[520px]">
              <HeroTruckCanvas
                cameraPreset={cameraMode}
                manualPresetActive={cameraMode !== 'auto'}
                doorsOpen={doorsOpen}
                manualDoorsOverride={manualDoorsOverride}
                lightsOn={lightsOn}
                speed={moving ? 1.2 : 0}
                scrollProgress={scrollYProgress}
              />
            </div>

            {/* Light Floating Control Pills */}
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2 lg:justify-between">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <span className="mr-1 hidden items-center gap-1 text-xs font-semibold text-slate-500 sm:inline-flex">
                  <Compass className="h-3.5 w-3.5 text-ses-blue" />
                  Vista:
                </span>
                {CAMERA_OPTIONS.map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => {
                      setCameraMode(cam.id);
                      if (cam.id === 'auto') setManualDoorsOverride(false);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      cameraMode === cam.id
                        ? 'bg-ses-navy text-white shadow-sm'
                        : 'border border-slate-200 bg-white/90 text-slate-600 hover:border-ses-blue/40 hover:text-ses-navy'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleDoors}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    doorsOpen
                      ? 'bg-ses-gold text-white shadow-sm'
                      : 'border border-ses-gold/50 bg-ses-gold/10 text-ses-navy hover:bg-ses-gold/20'
                  }`}
                >
                  <Box className="h-3.5 w-3.5 text-ses-gold" style={doorsOpen ? { color: '#fff' } : {}} />
                  {doorsOpen ? 'Fechar Baú' : 'Abrir Baú'}
                </button>

                <button
                  type="button"
                  onClick={() => setLightsOn((l) => !l)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    lightsOn
                      ? 'border border-ses-gold/40 bg-amber-50 text-ses-navy'
                      : 'border border-slate-200 bg-white text-slate-500'
                  }`}
                  title="Alternar faróis"
                >
                  <Lightbulb className={`h-3.5 w-3.5 ${lightsOn ? 'text-ses-gold' : 'text-slate-400'}`} />
                  <span className="hidden sm:inline">Faróis</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMoving((m) => !m)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-ses-navy transition hover:border-ses-blue/40"
                  title={moving ? 'Pausar movimento' : 'Retomar movimento'}
                >
                  {moving ? <Pause className="h-3.5 w-3.5 text-ses-blue" /> : <Play className="h-3.5 w-3.5 text-ses-blue" />}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
