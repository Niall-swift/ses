import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Mail,
  MessageCircle,
  Send,
  Truck,
} from 'lucide-react';
import { COMPANY, CONTACTS, SERVICES } from '../../data/sesData';
import { BrandLogo } from '../BrandLogo';
import { Reveal, SectionHeader } from '../MotionPrimitives';

export function ContactQuoteSection({ preselectedService }) {
  const [service, setService] = useState(SERVICES[0].title);
  const [origin, setOrigin] = useState('Rio de Janeiro - RJ');
  const [destination, setDestination] = useState('');
  const [cargoDetails, setCargoDetails] = useState('');
  const [consultantIdx, setConsultantIdx] = useState(0);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService);
    }
  }, [preselectedService]);

  const selectedConsultant = CONTACTS.consultants[consultantIdx] || CONTACTS.consultants[0];

  const buildQuoteText = () =>
    [
      `Olá ${selectedConsultant.name}, gostaria de solicitar uma cotação com a SeS Expresso:`,
      `• Modalidade: ${service}`,
      `• Origem: ${origin || 'A definir'}`,
      `• Destino: ${destination || 'A definir'}`,
      `• Carga / Observações: ${cargoDetails || 'Conforme alinhamento comercial'}`,
    ].join('\n');

  const handleWhatsAppQuote = (e) => {
    e.preventDefault();
    const url = `https://wa.me/${selectedConsultant.whatsappNumber}?text=${encodeURIComponent(
      buildQuoteText()
    )}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleEmailQuote = () => {
    const subject = encodeURIComponent(`Solicitação de Cotação — ${service} | SeS Expresso`);
    const body = encodeURIComponent(buildQuoteText());
    window.location.href = `mailto:${COMPANY.email}?subject=${subject}&body=${body}`;
  };

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      // Fallback ignored when clipboard unavailable
    }
  };

  return (
    <>
      <section id="contato" className="relative z-10 overflow-hidden bg-transparent py-20 text-ses-navy sm:py-28">
        <div
          data-route-block="contato"
          data-stop-id="contato"
          className="ses-container relative"
        >
          <div className="max-w-3xl rounded-3xl bg-white p-5">
            <SectionHeader
              eyebrow={CONTACTS.eyebrow}
              title={CONTACTS.headline}
              subtitle={`${CONTACTS.subheadline} — ${CONTACTS.description}`}
              light
            />
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Commercial Contacts Cards */}
            <Reveal className="space-y-4 lg:col-span-5">
              {CONTACTS.consultants.map((c, idx) => (
                <div
                  key={c.name}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-sm backdrop-blur-md transition hover:border-ses-blue/40 hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-ses-blue">
                      {c.role}
                    </div>
                    <div className="mt-0.5 font-display text-xl font-bold text-ses-navy">
                      {c.name}
                    </div>
                    <div className="mt-1 text-sm font-bold text-ses-gold">
                      {c.phoneDisplay}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(`phone-${idx}`, c.phoneDisplay)}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-ses-navy transition hover:border-ses-blue/40"
                      title="Copiar telefone"
                    >
                      {copiedKey === `phone-${idx}` ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    <a
                      href={`https://wa.me/${c.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-500"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              ))}

              {/* Email & CNPJ Institutional Card */}
              <div className="rounded-2xl border border-ses-blue/20 bg-white/95 p-5 shadow-sm backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ses-navy text-ses-amber">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        E-mail Comercial
                      </div>
                      <a
                        href={`mailto:${COMPANY.email}`}
                        className="text-sm font-bold text-ses-navy hover:text-ses-blue sm:text-base"
                      >
                        {COMPANY.email}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', COMPANY.email)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-ses-navy hover:border-ses-blue/40"
                  >
                    {copiedKey === 'email' ? 'Copiado!' : 'Copiar'}
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-3 text-sm text-slate-600">
                  <FileText className="h-4 w-4 text-ses-gold" />
                  <span>
                    <strong className="text-ses-navy">CNPJ:</strong> {COMPANY.cnpj}
                  </span>
                </div>
              </div>
            </Reveal>

            {/* Interactive Quote Form */}
            <Reveal delay={0.12} className="lg:col-span-7">
              <form
                onSubmit={handleWhatsAppQuote}
                className="rounded-3xl border border-slate-200 bg-white/92 p-6 shadow-xl backdrop-blur-md sm:p-8"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ses-navy text-ses-amber">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-ses-navy sm:text-2xl">
                      {CONTACTS.title}
                    </h3>
                    <p className="text-xs text-slate-600 sm:text-sm">
                      Monte sua solicitação e envie diretamente para nossa equipe comercial
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ses-navy">
                      Modalidade de Transporte
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[...SERVICES.map((s) => s.title), 'OPERAÇÃO PERSONALIZADA'].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setService(item)}
                          className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                            service === item
                              ? 'bg-ses-navy text-white shadow-sm ring-2 ring-ses-gold/60'
                              : 'border border-slate-200 bg-white text-ses-navy hover:border-ses-blue/40'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-origin"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ses-navy"
                    >
                      Origem (Coleta)
                    </label>
                    <input
                      id="quote-origin"
                      type="text"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      placeholder="Ex: Rio de Janeiro - RJ"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ses-navy placeholder-slate-400 focus:border-ses-blue focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="quote-dest"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ses-navy"
                    >
                      Destino (Entrega)
                    </label>
                    <input
                      id="quote-dest"
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Ex: Região Metropolitana / Interior / UF"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ses-navy placeholder-slate-400 focus:border-ses-blue focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="quote-cargo"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ses-navy"
                    >
                      Características da Carga, Volume e Prazo
                    </label>
                    <textarea
                      id="quote-cargo"
                      rows={3}
                      value={cargoDetails}
                      onChange={(e) => setCargoDetails(e.target.value)}
                      placeholder="Informe tipo de mercadoria, quantidade de pallets/caixas, peso estimado ou urgência..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ses-navy placeholder-slate-400 focus:border-ses-blue focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ses-navy">
                      Direcionar atendimento para:
                    </label>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {CONTACTS.consultants.map((c, idx) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setConsultantIdx(idx)}
                          className={`rounded-xl border px-3 py-2.5 text-left transition ${
                            consultantIdx === idx
                              ? 'border-ses-gold bg-white text-ses-navy shadow-sm ring-1 ring-ses-gold'
                              : 'border-slate-200 bg-white/70 text-slate-600 hover:border-ses-blue/40'
                          }`}
                        >
                          <div className="text-xs font-bold text-ses-navy">{c.name}</div>
                          <div className="text-[11px] font-semibold text-ses-blue">
                            {c.phoneDisplay}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-ses-navy px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-ses-blue"
                  >
                    <Send className="h-4 w-4 text-ses-amber" />
                    Solicitar via WhatsApp ({selectedConsultant.name})
                  </button>
                  <button
                    type="button"
                    onClick={handleEmailQuote}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-ses-blue/30 bg-white px-5 py-3.5 text-sm font-bold text-ses-navy transition hover:border-ses-gold"
                  >
                    <Mail className="h-4 w-4 text-ses-blue" />
                    Enviar por E-mail
                  </button>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CLEAN WHITE FOOTER MATCHING PDF PAGES */}
      <footer className="relative z-10 border-t border-slate-200 bg-white/95 py-10 text-ses-navy backdrop-blur-md">
        <div className="ses-container flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
          <BrandLogo size="md" />

          <div>
            <div className="font-display text-xs font-bold uppercase tracking-[0.2em] text-ses-blue sm:text-sm">
              {COMPANY.footerLine}
            </div>
            <div className="mt-1.5 text-xs font-medium text-slate-500">
              {COMPANY.shortTag} • {COMPANY.pillarsLine} • CNPJ {COMPANY.cnpj}
            </div>
          </div>

          <div className="text-xs text-slate-500">
            <div className="font-bold text-ses-navy">{COMPANY.legalName}</div>
            <div className="mt-0.5">Base Operacional • {COMPANY.city}</div>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-7xl border-t border-slate-100 px-4 pt-6 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-slate-500">
            Desenvolvido por{' '}
            <a
              href="https://portfolio-josue-ramos.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-ses-navy underline decoration-ses-gold/70 underline-offset-4 transition hover:text-ses-blue"
            >
              Josué Ramos
              <ArrowUpRight className="h-3.5 w-3.5 text-ses-gold" />
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}
