import React from 'react';
import {
  Activity,
  Check,
  Handshake,
  Layers,
  MapPinned,
  Sliders,
  Sparkles,
  Zap,
} from 'lucide-react';
import { DIFFERENTIALS, LOGISTICS_SOLUTIONS, PARTNERSHIP } from '../../data/sesData';
import { Reveal, SectionHeader, StaggerGrid, StaggerItem, TiltCard3D } from '../MotionPrimitives';

const DIFF_ICONS = [Sliders, Zap, MapPinned, Layers, Activity, Handshake];

export function SolutionsAndDiffsSection() {
  return (
    <section id="solucoes" className="relative z-10 bg-transparent py-20 text-ses-navy sm:py-28">
      <div className="ses-container">
        {/* SOLUÇÕES LOGÍSTICAS */}
        <div
          data-route-block="solucoes"
          data-stop-id="solucoes"
          className="grid gap-10 lg:grid-cols-12 lg:items-center"
        >
          <div className="rounded-3xl bg-white p-5 shadow-sm lg:col-span-5">
            <SectionHeader
              eyebrow={LOGISTICS_SOLUTIONS.eyebrow}
              title={LOGISTICS_SOLUTIONS.title}
              subtitle={LOGISTICS_SOLUTIONS.note}
              light
            />
          </div>

          <StaggerGrid className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7">
            {LOGISTICS_SOLUTIONS.items.map((item, idx) => (
              <StaggerItem key={idx}>
                <div className="group flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-ses-blue/40 hover:bg-white hover:shadow-lg">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ses-navy text-ses-amber transition-transform group-hover:scale-110">
                    <Check className="h-4 w-4" />
                  </div>
                  <span className="font-display text-sm font-bold text-ses-navy sm:text-base">
                    {item}
                  </span>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>

        {/* NOSSOS DIFERENCIAIS */}
        <div data-route-block="diferenciais" className="mt-28">
          <div className="mx-auto max-w-3xl rounded-3xl bg-white px-4 py-2">
            <SectionHeader
              eyebrow={DIFFERENTIALS.eyebrow}
              title={DIFFERENTIALS.title}
              align="center"
              light
            />
          </div>

          <StaggerGrid className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DIFFERENTIALS.items.map((diff, idx) => {
              const Icon = DIFF_ICONS[idx % DIFF_ICONS.length];
              return (
                <StaggerItem key={diff.title}>
                  <TiltCard3D
                    glowColor="rgba(30, 107, 184, 0.14)"
                    className="rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-sm backdrop-blur-md transition hover:bg-white hover:shadow-xl"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-ses-navy to-ses-blue text-white shadow-md">
                      <Icon className="h-5 w-5 text-ses-amber" />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold tracking-wide text-ses-navy">
                      {diff.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {diff.description}
                    </p>
                  </TiltCard3D>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>

        {/* MAIS DO QUE TRANSPORTE */}
        <div data-route-block="parceria" className="mt-24">
          <Reveal delay={0.1} className="overflow-hidden rounded-3xl bg-gradient-to-br from-ses-navy via-ses-royal to-ses-blue p-8 text-white shadow-xl sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-ses-amber/35 bg-ses-gold/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-ses-amber">
                <Sparkles className="h-3.5 w-3.5" />
                {PARTNERSHIP.eyebrow}
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold sm:text-3xl lg:text-4xl">
                {PARTNERSHIP.title}
              </h3>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {PARTNERSHIP.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">
              <div className="w-full rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                <div className="text-xs font-bold uppercase tracking-widest text-ses-amber">
                  Atendimento Próximo
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">
                  Operação organizada sob medida
                </div>
                <a
                  href="#contato"
                  className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-ses-amber px-4 py-3 text-sm font-bold text-ses-navy transition hover:brightness-105"
                >
                  Falar com a Equipe Comercial
                </a>
              </div>
            </div>
          </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
