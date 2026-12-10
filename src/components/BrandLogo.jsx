import React from 'react';
import { COMPANY } from '../data/sesData';

/**
 * Preserves the exact original SeS Expresso e Transporte Limitada logo
 * natively on the clean white canvas without changing colors, shapes, or proportions.
 */
export const BrandLogo = ({ size = 'md', className = '', showSubtext = false }) => {
  const dimensions = {
    sm: 'h-11 sm:h-12',
    md: 'h-14 sm:h-16',
    lg: 'h-20 sm:h-24',
    xl: 'h-24 sm:h-28',
  }[size] || 'h-12';

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <img
        src={COMPANY.logoSrc}
        alt={COMPANY.fullName}
        className={`${dimensions} w-auto select-none object-contain mix-blend-multiply`}
        draggable={false}
      />
      {showSubtext && (
        <div className="hidden border-l border-slate-200 pl-3 xl:flex xl:flex-col">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-ses-blue">
            Transporte • Distribuição • Logística
          </span>
          <span className="text-xs font-medium text-slate-500">
            Base Operacional Rio de Janeiro
          </span>
        </div>
      )}
    </div>
  );
};
