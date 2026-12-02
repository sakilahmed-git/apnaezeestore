'use client';

import React, { useState } from 'react';
import type { Product } from '../../types/store';

interface ProductVisualProps {
  product: Pick<Product, 'name' | 'category' | 'imageUrl' | 'svgVisualKey'>;
  className?: string;
}

function ArchitecturalSvgVisual({
  visualKey,
  name,
}: {
  visualKey?: 'scale' | 'tray' | 'dock';
  name: string;
}) {
  if (visualKey === 'scale') {
    return (
      <div
        className="w-full h-full bg-[#ECECE7] flex items-center justify-center p-8"
        aria-label={name}
      >
        <svg viewBox="0 0 320 240" className="w-full h-full max-w-[260px]" role="img" aria-label={name}>
          <defs>
            <linearGradient id="scaleBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2E3033" />
              <stop offset="100%" stopColor="#161719" />
            </linearGradient>
          </defs>
          <rect x="46" y="42" width="228" height="156" rx="14" fill="url(#scaleBody)" />
          <rect x="58" y="54" width="204" height="132" rx="8" fill="#1F2023" stroke="#3E4045" strokeWidth="1.5" />
          <line x1="78" y1="74" x2="242" y2="74" stroke="#2F3136" strokeWidth="1" />
          <line x1="78" y1="166" x2="242" y2="166" stroke="#2F3136" strokeWidth="1" />
          <text
            x="160"
            y="128"
            textAnchor="middle"
            fill="#F4F4F0"
            fontFamily="JetBrains Mono, monospace"
            fontSize="24"
            fontWeight="500"
            letterSpacing="2"
          >
            18.4 g
          </text>
          <text
            x="160"
            y="150"
            textAnchor="middle"
            fill="#8E9198"
            fontFamily="JetBrains Mono, monospace"
            fontSize="10"
            letterSpacing="1.5"
          >
            00:26 · TARE
          </text>
        </svg>
      </div>
    );
  }

  if (visualKey === 'dock') {
    return (
      <div
        className="w-full h-full bg-[#EAEAE4] flex items-center justify-center p-8"
        aria-label={name}
      >
        <svg viewBox="0 0 320 240" className="w-full h-full max-w-[260px]" role="img" aria-label={name}>
          <defs>
            <linearGradient id="dockShell" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D7D9DD" />
              <stop offset="100%" stopColor="#A6A9B0" />
            </linearGradient>
          </defs>
          <rect x="44" y="76" width="232" height="88" rx="12" fill="url(#dockShell)" />
          <rect x="44" y="150" width="232" height="14" rx="4" fill="#B59E6B" />
          {[0, 1, 2, 3].map((idx) => (
            <g key={idx} transform={`translate(${76 + idx * 46}, 109)`}>
              <rect x="0" y="0" width="24" height="10" rx="5" fill="#1E2024" />
              <rect x="4" y="3.5" width="16" height="3" rx="1.5" fill="#52565E" />
            </g>
          ))}
          <text
            x="160"
            y="138"
            textAnchor="middle"
            fill="#3D4046"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9"
            letterSpacing="1.5"
          >
            140W GAN III · BRASS CORE
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full bg-[#ECECE7] flex items-center justify-center p-8"
      aria-label={name}
    >
      <svg viewBox="0 0 320 240" className="w-full h-full max-w-[260px]" role="img" aria-label={name}>
        <rect x="34" y="64" width="252" height="112" rx="16" fill="#2A2B2F" />
        <rect x="46" y="76" width="144" height="88" rx="10" fill="#3D4047" />
        <rect x="200" y="76" width="74" height="88" rx="10" fill="#464951" />
        <rect x="56" y="88" width="124" height="4" rx="2" fill="#25272B" />
        <circle cx="237" cy="120" r="18" fill="none" stroke="#8C9099" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (product.imageUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#ECECE8] ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#ECECE8] ${className}`}>
      <ArchitecturalSvgVisual visualKey={product.svgVisualKey} name={product.name} />
    </div>
  );
}
