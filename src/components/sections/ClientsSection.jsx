import React from 'react';
import { Handshake, Users } from 'lucide-react';
import { CLIENTS } from '../../data/sesData';
import { SectionHeader, StaggerGrid, StaggerItem, TiltCard3D } from '../MotionPrimitives';

export function ClientsSection() {
  return (
    <section id="clientes" className="relative z-10 bg-transparent py-20 text-ses-navy sm:py-28">
      <div
        data-route-block="clientes"
        data-stop-id="clientes"
        className="ses-container"
      >
        <div className="mx-auto max-w-3xl rounded-3xl bg-white px-6 py-4">
          <SectionHeader
            eyebrow={CLIENTS.eyebrow}
            title={CLIENTS.title}
            subtitle={`${CLIENTS.subtitle} — ${CLIENTS.description}`}
            align="center"
            light
          />
        </div>

        <StaggerGrid className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CLIENTS.list.map((client) => (
            <StaggerItem key={client.name}>
              <TiltCard3D
                glowColor="rgba(30, 107, 184, 0.14)"
                className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 text-center shadow-sm transition hover:border-ses-blue/40 hover:shadow-xl"
              >
                <div className="flex h-28 items-center justify-center rounded-2xl bg-slate-50/80 p-4">
                  <img
                    src={client.logo}
                    alt={client.company}
                    className="max-h-20 w-auto object-contain"
                    loading="lazy"
                  />
                </div>
                <div className="mt-5">
                  <div className="rounded-xl bg-ses-navy px-3 py-2 font-display text-xs font-bold uppercase tracking-wider text-white">
                    {client.company}
                  </div>
                  <p className="mt-3 text-sm font-medium text-slate-600">{client.segment}</p>
                </div>
              </TiltCard3D>
            </StaggerItem>
          ))}

          {/* Parceiros de Diferentes Segmentos */}
          <StaggerItem>
            <TiltCard3D
              glowColor="rgba(217, 155, 38, 0.16)"
              className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm hover:border-ses-amber/50 hover:shadow-xl"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ses-navy text-ses-amber">
                <Handshake className="h-8 w-8" />
              </div>
              <h3 className="mt-5 font-display text-lg font-bold uppercase text-ses-navy">
                PARCEIROS DE DIFERENTES SEGMENTOS
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Logística sob medida para cada necessidade
              </p>
            </TiltCard3D>
          </StaggerItem>

          {/* Novas Parcerias */}
          <StaggerItem>
            <TiltCard3D
              glowColor="rgba(30, 107, 184, 0.25)"
              className="flex flex-col items-center justify-center rounded-3xl border border-ses-blue/25 bg-gradient-to-br from-ses-navy to-ses-blue p-7 text-center text-white shadow-xl"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-ses-amber">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="mt-5 font-display text-lg font-bold uppercase text-white">
                NOVAS PARCERIAS
              </h3>
              <p className="mt-2 text-sm text-slate-200">
                Estamos sempre prontos para atender novos clientes e desenvolver soluções
                personalizadas.
              </p>
              <a
                href="#contato"
                className="mt-5 inline-flex items-center rounded-xl bg-ses-amber px-4 py-2 text-xs font-bold uppercase tracking-wider text-ses-navy transition hover:brightness-105"
              >
                Seja um Parceiro
              </a>
            </TiltCard3D>
          </StaggerItem>
        </StaggerGrid>
      </div>
    </section>
  );
}
