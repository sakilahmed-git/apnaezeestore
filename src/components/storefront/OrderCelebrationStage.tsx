'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Copy,
  MapPin,
  PackageCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { Order, Product } from '@/src/types/store';
import { formatINR } from '@/src/lib/pricing';
import { ProductVisual } from './ProductVisual';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  rotation: number;
  vRot: number;
  wobblePhase: number;
  wobbleSpeed: number;
  kind: 'ribbon' | 'spark' | 'diamond';
}

const CELEBRATION_PALETTE = [
  '#EA580C', // Warm Terracotta / Burnt Sienna
  '#F59E0B', // Burnished Amber Gold
  '#FDE68A', // Champagne Spark
  '#03A685', // Atelier Emerald
  '#34D399', // Mint Glow
  '#FB7185', // Coral Rose
  '#282C3F', // Deep Slate Contrast
  '#FFFFFF', // Crisp Ivory
];

function createBurstParticles(
  originX: number,
  originY: number,
  count: number,
  options: {
    angleCenter: number;
    spread: number;
    minSpeed: number;
    maxSpeed: number;
    gravity?: number;
    drag?: number;
    decayMin?: number;
    decayMax?: number;
    includeSparks?: boolean;
  }
): Particle[] {
  const result: Particle[] = [];
  const {
    angleCenter,
    spread,
    minSpeed,
    maxSpeed,
    gravity = 0.24,
    drag = 0.968,
    decayMin = 0.011,
    decayMax = 0.019,
    includeSparks = true,
  } = options;

  for (let i = 0; i < count; i++) {
    const angle = angleCenter + (Math.random() - 0.5) * spread;
    const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
    const roll = Math.random();
    const kind: Particle['kind'] =
      includeSparks && roll < 0.36 ? 'spark' : roll < 0.7 ? 'ribbon' : 'diamond';

    result.push({
      x: originX + (Math.random() - 0.5) * 10,
      y: originY + (Math.random() - 0.5) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: kind === 'spark' ? 2.4 + Math.random() * 2.6 : 5 + Math.random() * 5.5,
      aspect: kind === 'ribbon' ? 0.45 : 0.72,
      color: CELEBRATION_PALETTE[Math.floor(Math.random() * CELEBRATION_PALETTE.length)],
      alpha: 1,
      decay: decayMin + Math.random() * (decayMax - decayMin),
      gravity: kind === 'spark' ? gravity * 0.65 : gravity,
      drag: kind === 'spark' ? 0.955 : drag,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.24,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.08 + Math.random() * 0.14,
      kind,
    });
  }
  return result;
}

interface OrderCelebrationStageProps {
  order: Order;
  products: Product[];
  estimatedDeliveryLabel?: string;
  onCopyOrderId?: (orderId: string) => void;
}

export function OrderCelebrationStage({
  order,
  products,
  estimatedDeliveryLabel,
  onCopyOrderId,
}: OrderCelebrationStageProps) {
  const deliveryEta =
    estimatedDeliveryLabel ||
    (order.shippingSpeed === 'express'
      ? 'Express 1–2 business days'
      : 'Est. 3–5 business days');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copiedId, setCopiedId] = useState(false);

  const firstName =
    order.shippingAddress.fullName.trim().split(/\s+/)[0] || 'Friend';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const isNarrow = width < 640;
    const particles: Particle[] = [];

    // Wave 1 (0ms): Central explosive sunburst around the hero check emblem
    const centerX = width * 0.5;
    const centerY = isNarrow ? height * 0.28 : height * 0.3;
    particles.push(
      ...createBurstParticles(centerX, centerY, isNarrow ? 58 : 88, {
        angleCenter: -Math.PI / 2,
        spread: Math.PI * 2,
        minSpeed: isNarrow ? 4.5 : 6,
        maxSpeed: isNarrow ? 12.5 : 16,
        gravity: 0.21,
        drag: 0.962,
        decayMin: 0.012,
        decayMax: 0.02,
      })
    );

    // Wave 2 (140ms): Left & right angled celebratory cannons shooting gracefully upward
    const cannonTimer = window.setTimeout(() => {
      const cannonY = isNarrow ? height * 0.64 : height * 0.72;
      particles.push(
        ...createBurstParticles(width * 0.14, cannonY, isNarrow ? 34 : 52, {
          angleCenter: -Math.PI * 0.34,
          spread: Math.PI * 0.34,
          minSpeed: isNarrow ? 9 : 12,
          maxSpeed: isNarrow ? 16 : 21,
          gravity: 0.25,
          drag: 0.97,
          decayMin: 0.011,
          decayMax: 0.017,
        }),
        ...createBurstParticles(width * 0.86, cannonY, isNarrow ? 34 : 52, {
          angleCenter: -Math.PI * 0.66,
          spread: Math.PI * 0.34,
          minSpeed: isNarrow ? 9 : 12,
          maxSpeed: isNarrow ? 16 : 21,
          gravity: 0.25,
          drag: 0.97,
          decayMin: 0.011,
          decayMax: 0.017,
        })
      );
    }, 140);

    // Wave 3 (340ms): Crisp upper golden-emerald glitter finale (short & tasteful)
    const finaleTimer = window.setTimeout(() => {
      particles.push(
        ...createBurstParticles(width * 0.5, height * 0.2, isNarrow ? 30 : 48, {
          angleCenter: -Math.PI / 2,
          spread: Math.PI * 1.4,
          minSpeed: 3.5,
          maxSpeed: isNarrow ? 9.5 : 13,
          gravity: 0.16,
          drag: 0.96,
          decayMin: 0.015,
          decayMax: 0.023,
        })
      );
    }, 340);

    const startMs = performance.now();

    const frame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.wobblePhase += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobblePhase) * 0.45;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02 || p.y > height + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.kind === 'spark') {
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'diamond') {
          const scaleX = Math.cos(p.wobblePhase);
          ctx.scale(Math.abs(scaleX) < 0.25 ? 0.25 : scaleX, 1);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.72, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.72, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          const flutter = Math.sin(p.wobblePhase);
          ctx.scale(1, Math.abs(flutter) < 0.3 ? 0.3 : flutter);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -(p.size * p.aspect) / 2, p.size, p.size * p.aspect);
        }

        ctx.restore();
      }

      if ((particles.length > 0 || now - startMs < 700) && now - startMs < 3600) {
        animId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    animId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(cannonTimer);
      clearTimeout(finaleTimer);
      window.removeEventListener('resize', resize);
    };
  }, [order.id]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(order.id).catch(() => {});
    setCopiedId(true);
    onCopyOrderId?.(order.id);
    setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <section className="relative min-h-[calc(100vh-110px)] flex items-center justify-center px-3.5 sm:px-6 py-8 sm:py-12 overflow-hidden bg-gradient-to-b from-[#FFF9F4] via-white to-[#FAFAFB]">
      {/* 60fps Fireworks & Confetti Canvas Overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-40"
      />

      {/* Warm Ambient Radial Glow behind Hero */}
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: [0, 0.85, 0.45], scale: [0.7, 1.15, 1] }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[360px] sm:w-[540px] h-[260px] rounded-full bg-[radial-gradient(circle,rgba(234,88,12,0.16)_0%,rgba(3,166,133,0.10)_42%,transparent_72%)] blur-xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[560px]"
      >
        <div className="bg-white border border-[#EDEBED] rounded-3xl p-5 sm:p-8 shadow-[0_24px_64px_-24px_rgba(40,44,63,0.16)] space-y-5">
          {/* Hero Explosive Crest */}
          <div className="text-center space-y-3">
            <div className="relative inline-flex items-center justify-center w-20 h-20 mx-auto">
              {/* Concentric Pulse Rings */}
              <motion.span
                initial={{ scale: 0.6, opacity: 0.7 }}
                animate={{ scale: 1.9, opacity: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border-2 border-[#03A685]/45"
              />
              <motion.span
                initial={{ scale: 0.7, opacity: 0.65 }}
                animate={{ scale: 2.25, opacity: 0 }}
                transition={{ duration: 1.05, delay: 0.12, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border border-[#F59E0B]/50"
              />

              {/* Emerald Crest */}
              <motion.div
                initial={{ scale: 0.35, rotate: -14 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 20, delay: 0.05 }}
                className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#03A685] to-[#02846B] text-white flex items-center justify-center shadow-[0_12px_28px_-6px_rgba(3,166,133,0.5)]"
              >
                <Check className="w-8 h-8 stroke-[3]" aria-hidden="true" />
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.25, type: 'spring', stiffness: 450, damping: 18 }}
                  className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#EA580C] text-white flex items-center justify-center border-2 border-white shadow-xs"
                >
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                </motion.span>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-1"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#03A685]">
                Congratulations · Order Confirmed
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#282C3F] tracking-tight">
                We’re packing your order, {firstName}!
              </h1>
              <p className="text-xs sm:text-sm text-[#535766]">
                {order.paymentMethod === 'Cash on Delivery'
                  ? 'Cash on Delivery locked in — pay conveniently at your doorstep.'
                  : `${order.paymentMethod} payment verified. Dispatched via priority studio courier.`}
              </p>
            </motion.div>
          </div>

          {/* Order Snapshot Strip */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.26, duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl bg-[#F8F8FA] border border-[#EDEBED] p-3.5 sm:p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EDEBED]">
              <div className="flex items-center gap-2 min-w-0">
                <PackageCheck className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
                <span className="font-mono text-sm font-bold text-[#282C3F] truncate">
                  {order.id}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy order ID"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#EDEBED] hover:border-[#EA580C] text-[10.5px] font-bold text-[#535766] hover:text-[#282C3F] cursor-pointer transition-colors shrink-0"
                >
                  {copiedId ? (
                    <>
                      <Check className="w-3 h-3 text-[#03A685]" aria-hidden="true" />
                      <span className="text-[#03A685]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <span className="font-mono text-base sm:text-lg font-extrabold text-[#282C3F] tabular-nums shrink-0">
                {formatINR(order.total)}
              </span>
            </div>

            {/* Ordered Items Visual Preview */}
            <div className="space-y-2">
              {order.items.slice(0, 3).map((item) => {
                const prod = products.find((p) => p.id === item.productId);
                return (
                  <div key={`${item.productId}-${item.variantId}`} className="flex items-center gap-2.5">
                    <div className="w-11 h-12 rounded-lg overflow-hidden bg-white border border-[#EDEBED] shrink-0">
                      {prod ? (
                        <ProductVisual product={prod} zoomOnHover={false} className="w-full h-full" />
                      ) : (
                        <div className="w-full h-full bg-[#F5F5F6]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#282C3F] truncate">{item.productName}</p>
                      <p className="text-[11px] text-[#535766] truncate">
                        {item.variantLabel} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#282C3F] tabular-nums shrink-0">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
              {order.items.length > 3 && (
                <p className="text-[11px] font-semibold text-[#535766]">
                  +{order.items.length - 3} more item{order.items.length - 3 === 1 ? '' : 's'}
                </p>
              )}
            </div>

            {/* Delivery Destination & ETA */}
            <div className="pt-2.5 border-t border-[#EDEBED] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#535766]">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
                <span className="truncate font-medium text-[#282C3F]">
                  {order.shippingAddress.city} — {order.shippingAddress.postalCode}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#03A685] shrink-0">
                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{deliveryEta}</span>
              </span>
            </div>
          </motion.div>

          {/* Direct Actions — Zero Waiting */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.34, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row gap-2.5 pt-0.5"
          >
            <Link
              href={`/orders/track?orderId=${order.id}`}
              className="btn-sheen flex-1 h-11 px-5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <span>Track Live Shipment</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/shop"
              className="h-11 px-5 rounded-xl border border-[#EDEBED] hover:border-[#282C3F] bg-white text-[#282C3F] text-xs sm:text-sm font-bold inline-flex items-center justify-center transition-colors"
            >
              Continue Shopping
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
