'use client';

import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import {
  clampPanOffset,
  clampZoomScale,
  getTouchDistance,
  resolveSwipeIndex,
} from '../../lib/gestures';
import type { Product } from '../../types/store';
import { ProductVisual } from './ProductVisual';

interface SwipePinchGalleryProps {
  product: Pick<Product, 'id' | 'name' | 'category' | 'imageUrl' | 'svgVisualKey'>;
  images: string[];
  discountPercent?: number;
  overlayTopRight?: React.ReactNode;
  mobileBottomLeftBadge?: React.ReactNode;
}

export function SwipePinchGallery({
  product,
  images,
  discountPercent = 0,
  overlayTopRight,
  mobileBottomLeftBadge,
}: SwipePinchGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [hoverOrigin, setHoverOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const stageRef = useRef<HTMLDivElement>(null);
  const lastTapRef = useRef(0);
  const gestureRef = useRef<{
    mode: 'idle' | 'swipe' | 'pan' | 'pinch';
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    initialPinchDist: number;
    initialScale: number;
  }>({
    mode: 'idle',
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    initialPinchDist: 0,
    initialScale: 1,
  });

  const safeImages = images.length > 0 ? images : product.imageUrl ? [product.imageUrl] : [];
  const total = safeImages.length;
  const safeIndex = Math.min(activeIndex, Math.max(0, total - 1));
  const isZoomed = scale > 1.02;

  const resetZoom = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  const goToSlide = (nextIndex: number) => {
    if (total <= 1) return;
    const bounded = ((nextIndex % total) + total) % total;
    setActiveIndex(bounded);
    resetZoom();
    setDragOffsetX(0);
  };

  const toggleZoom = (targetScale = 2) => {
    if (isZoomed) {
      resetZoom();
    } else {
      setScale(clampZoomScale(targetScale));
      setPan({ x: 0, y: 0 });
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const p1 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      const p2 = { x: e.touches[1].clientX, y: e.touches[1].clientY };
      gestureRef.current = {
        mode: 'pinch',
        startX: 0,
        startY: 0,
        startPanX: pan.x,
        startPanY: pan.y,
        initialPinchDist: Math.max(1, getTouchDistance(p1, p2)),
        initialScale: scale,
      };
      return;
    }

    if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        lastTapRef.current = 0;
        toggleZoom(2.1);
        return;
      }
      lastTapRef.current = now;

      const touch = e.touches[0];
      gestureRef.current = {
        mode: isZoomed ? 'pan' : 'swipe',
        startX: touch.clientX,
        startY: touch.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
        initialPinchDist: 0,
        initialScale: scale,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    const rect = stageRef.current?.getBoundingClientRect();

    if (e.touches.length === 2 && g.mode === 'pinch') {
      const p1 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      const p2 = { x: e.touches[1].clientX, y: e.touches[1].clientY };
      const dist = getTouchDistance(p1, p2);
      const nextScale = clampZoomScale(g.initialScale * (dist / Math.max(1, g.initialPinchDist)));
      setScale(nextScale);
      if (rect) {
        setPan((prev) => clampPanOffset(prev, nextScale, rect.width, rect.height));
      }
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const dx = touch.clientX - g.startX;
      const dy = touch.clientY - g.startY;

      if (g.mode === 'pan' && isZoomed && rect) {
        setPan(
          clampPanOffset(
            { x: g.startPanX + dx, y: g.startPanY + dy },
            scale,
            rect.width,
            rect.height
          )
        );
      } else if (g.mode === 'swipe' && !isZoomed && total > 1) {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) {
          setDragOffsetX(dx * 0.45);
        }
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (g.mode === 'swipe' && !isZoomed && e.changedTouches.length === 1 && total > 1) {
      const dx = e.changedTouches[0].clientX - g.startX;
      const nextIdx = resolveSwipeIndex(safeIndex, total, dx, 42);
      setActiveIndex(nextIdx);
    }
    setDragOffsetX(0);
    gestureRef.current.mode = 'idle';
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setHoverOrigin({ x, y });
  };

  return (
    <div className="space-y-2.5">
      <div
        ref={stageRef}
        data-testid="product-gallery-stage"
        data-slide-index={safeIndex}
        data-zoom-scale={scale.toFixed(2)}
        onClick={() => toggleZoom(2)}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        style={{ touchAction: isZoomed ? 'none' : 'pan-y' }}
        className={`relative w-full h-[380px] sm:h-[460px] lg:h-[520px] rounded-xl overflow-hidden border border-[#EDEBED] bg-[#F5F5F6] select-none ${
          isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
        }`}
      >
        {safeImages.length > 0 ? (
          <div
            className="flex w-full h-full transition-transform duration-300 ease-out"
            style={{
              transform: `translate3d(calc(-${safeIndex * 100}% + ${dragOffsetX}px), 0, 0)`,
            }}
          >
            {safeImages.map((src, i) => {
              const current = i === safeIndex;
              return (
                <div key={`${src}-${i}`} className="w-full h-full shrink-0 overflow-hidden bg-[#F5F5F6]">
                  <img
                    src={src}
                    alt={`${product.name} — view ${i + 1}`}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    style={
                      current && isZoomed
                        ? {
                            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
                            transformOrigin: `${hoverOrigin.x}% ${hoverOrigin.y}%`,
                          }
                        : undefined
                    }
                    className="w-full h-full object-cover transition-transform duration-150 ease-out"
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <ProductVisual product={product} zoomOnHover={false} className="w-full h-full" />
        )}

        {/* Top-left Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-[2px] bg-[#EA580C] text-white font-mono text-[11px] font-bold">
            {discountPercent}% OFF
          </span>
        )}

        {/* Top-right Actions */}
        {overlayTopRight && (
          <div
            className="absolute top-3 right-3 z-10 flex items-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {overlayTopRight}
          </div>
        )}

        {/* Prev/Next Slide Arrows */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToSlide(safeIndex - 1);
              }}
              aria-label="Previous product photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/92 border border-[#EDEBED] text-[#282C3F] flex items-center justify-center shadow-sm cursor-pointer hover:border-[#EA580C]"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToSlide(safeIndex + 1);
              }}
              aria-label="Next product photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/92 border border-[#EDEBED] text-[#282C3F] flex items-center justify-center shadow-sm cursor-pointer hover:border-[#EA580C]"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Mobile Bottom-Left Rating Pill */}
        {mobileBottomLeftBadge && (
          <div className="absolute bottom-3 left-3 z-10 sm:hidden">
            {mobileBottomLeftBadge}
          </div>
        )}

        {/* Slide Pagination Dots */}
        {total > 1 && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-xs"
          >
            {safeImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`View slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/60 hover:bg-white/85'
                }`}
              />
            ))}
          </div>
        )}

        {/* Zoom Toggle Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleZoom(2);
          }}
          aria-label={isZoomed ? 'Reset zoom' : 'Zoom image'}
          className="absolute bottom-3 right-3 z-10 h-8 px-2.5 rounded-full bg-white/95 border border-[#EDEBED] hover:border-[#EA580C] text-[#282C3F] text-[11px] font-bold inline-flex items-center gap-1 shadow-sm cursor-pointer"
        >
          {isZoomed ? (
            <>
              <ZoomOut className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
              <span>{scale.toFixed(1)}x</span>
            </>
          ) : (
            <>
              <ZoomIn className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
              <span className="hidden sm:inline">Pinch / Zoom</span>
            </>
          )}
        </button>
      </div>

      {/* Thumbnail Strip */}
      {total > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">
          {safeImages.map((src, i) => (
            <button
              key={`${src}-thumb-${i}`}
              type="button"
              onClick={() => goToSlide(i)}
              aria-label={`Select thumbnail ${i + 1}`}
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all bg-[#F5F5F6] ${
                i === safeIndex
                  ? 'border-[#EA580C]'
                  : 'border-[#EDEBED] opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={src}
                alt={`${product.name} angle ${i + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
