export interface Point2D {
  x: number;
  y: number;
}

export const MIN_ZOOM_SCALE = 1;
export const MAX_ZOOM_SCALE = 3.5;

export function getTouchDistance(p1: Point2D, p2: Point2D): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.hypot(dx, dy);
}

export function getTouchMidpoint(p1: Point2D, p2: Point2D): Point2D {
  return {
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2,
  };
}

export function clampZoomScale(scale: number): number {
  if (!Number.isFinite(scale)) return MIN_ZOOM_SCALE;
  return Math.min(MAX_ZOOM_SCALE, Math.max(MIN_ZOOM_SCALE, scale));
}

export function clampPanOffset(
  offset: Point2D,
  scale: number,
  containerWidth: number,
  containerHeight: number
): Point2D {
  if (scale <= 1 || containerWidth <= 0 || containerHeight <= 0) {
    return { x: 0, y: 0 };
  }
  const maxX = ((scale - 1) * containerWidth) / 2;
  const maxY = ((scale - 1) * containerHeight) / 2;
  return {
    x: Math.min(maxX, Math.max(-maxX, offset.x)),
    y: Math.min(maxY, Math.max(-maxY, offset.y)),
  };
}

export function resolveSwipeIndex(
  currentIndex: number,
  totalSlides: number,
  deltaX: number,
  thresholdPx = 42
): number {
  if (totalSlides <= 1) return 0;
  if (deltaX <= -thresholdPx) {
    return Math.min(totalSlides - 1, currentIndex + 1);
  }
  if (deltaX >= thresholdPx) {
    return Math.max(0, currentIndex - 1);
  }
  return currentIndex;
}
