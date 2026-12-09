'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { Product } from '../../types/store';

interface ProductVisualProps {
  product: Pick<Product, 'name' | 'category' | 'imageUrl' | 'svgVisualKey'>;
  className?: string;
  zoomOnHover?: boolean;
}

function LightStudioSvgFallback({
  visualKey,
  name,
}: {
  visualKey?: 'scale' | 'tray' | 'dock';
  name: string;
}) {
  if (visualKey === 'scale') {
    return (
      <div
        className="w-full h-full bg-[#FFF7ED] flex items-center justify-center p-8"
        aria-label={name}
      >
        <svg viewBox="0 0 320 240" className="w-full h-full max-w-[240px]" role="img" aria-label={name}>
          <rect x="48" y="44" width="224" height="152" rx="14" fill="#23252A" />
          <rect x="60" y="56" width="200" height="128" rx="8" fill="#18191D" />
          <text
            x="160"
            y="128"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="JetBrains Mono, monospace"
            fontSize="22"
            fontWeight="500"
          >
            18.4 g
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full bg-[#FFF7ED] flex items-center justify-center p-8"
      aria-label={name}
    >
      <svg viewBox="0 0 320 240" className="w-full h-full max-w-[240px]" role="img" aria-label={name}>
        <rect x="46" y="76" width="228" height="88" rx="12" fill="#D5D4CF" />
        <rect x="46" y="148" width="228" height="16" rx="4" fill="#C4A05A" />
        {[0, 1, 2, 3].map((idx) => (
          <rect
            key={idx}
            x={78 + idx * 46}
            y="108"
            width="22"
            height="10"
            rx="5"
            fill="#1F2124"
          />
        ))}
      </svg>
    </div>
  );
}

export function ProductVisual({
  product,
  className = '',
  zoomOnHover = true,
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [product.imageUrl]);

  if (product.imageUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#FFF7ED] ${className}`}>
        {!loaded && <div className="absolute inset-0 skeleton-shimmer pointer-events-none" aria-hidden="true" />}
        <img
          ref={imgRef}
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`relative z-[1] w-full h-full object-cover transition-transform duration-500 ease-out ${
            zoomOnHover ? 'group-hover:scale-[1.03]' : ''
          }`}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#FFF7ED] ${className}`}>
      <LightStudioSvgFallback visualKey={product.svgVisualKey} name={product.name} />
    </div>
  );
}
