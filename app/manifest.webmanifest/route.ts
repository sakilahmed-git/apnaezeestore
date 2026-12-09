import { NextResponse } from 'next/server';
import { PWA_MANIFEST_CONFIG } from '@/src/lib/pwa';

export const dynamic = 'force-static';

export function GET() {
  return NextResponse.json(PWA_MANIFEST_CONFIG, {
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
