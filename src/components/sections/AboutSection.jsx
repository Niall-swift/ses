import React from 'react';
import { Award, Clock, Shield, Zap } from 'lucide-react';
import { ABOUT } from '../../data/sesData';
import { Reveal, SectionHeader, StaggerGrid, StaggerItem, TiltCard3D } from '../MotionPrimitives';

const ICONS = {
  seguranca: Shield,
  agilidade: Zap,
  eficiencia: Clock,
  compromisso: Award,
};

export function AboutSection() {
  return (
    <section id="quem-somos" className="relative z-10 bg-transparent py-20 text-ses-navy sm:py-28">
      <div
        data-route-block="quem-somos"
        data-stop-id="quem-somos"
        className="ses-container"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-5">
            <SectionHeader eyebrow={ABOUT.eyebrow} title={ABOUT.title} light />
            <Reveal delay={0.12} className="mt-6 space-y-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              {ABOUT.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </Reveal>

            <Reveal delay={0.2} className="mt-8 rounded-2xl border border-ses-navy/10 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.16em] text-ses-blue">
                    Foco Operacional
                  </div>
                  <div className="mt-1 font-display text-lg font-bold text-ses-navy">
                    Planejamento • Movimentação • Distribuição
                  </div>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ses-navy text-ses-amber">
                  <Shield className="h-6 w-6" />
                </div>
              </div>
            </Reveal>
          </div>

          <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {ABOUT.pillars.map((pillar) => {
              const Icon = ICONS[pillar.id] || Shield;
              return (
                <StaggerItem key={pillar.id}>
                  <TiltCard3D
                    glowColor="rgba(30, 107, 184, 0.14)"
                    className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm backdrop-blur-md hover:border-ses-blue/35 hover:shadow-xl"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-ses-navy to-ses-royal text-ses-amber shadow-md">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="text-right">
                        <div className="font-display text-xl font-bold text-ses-blue">
                          {pillar.metric}
                        </div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          {pillar.metricLabel}
                        </div>
                      </div>
                    </div>

                    <h3 className="mt-6 font-display text-lg font-bold tracking-wide text-ses-navy">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {pillar.description}
                    </p>
                  </TiltCard3D>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </div>
    </section>
  );
}
