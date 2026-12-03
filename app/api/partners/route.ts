import { NextRequest, NextResponse } from 'next/server';
import { getServerBundle, persistServerBundle } from '@/src/lib/server/storeEngine';
import type { BrandApplication, ProductCategory } from '@/src/types/store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      brandName?: string;
      contactName?: string;
      contactEmail?: string;
      contactPhone?: string;
      websiteUrl?: string;
      categoryFocus?: ProductCategory;
      catalogSize?: number;
      pitch?: string;
      gstin?: string;
    };

    const brandName = (body.brandName ?? '').trim();
    const contactName = (body.contactName ?? '').trim();
    const contactEmail = (body.contactEmail ?? '').trim();
    const pitch = (body.pitch ?? '').trim();

    if (!brandName || !contactName || !contactEmail.includes('@') || pitch.length < 15) {
      return NextResponse.json(
        { ok: false, error: 'Brand name, contact details, and a short pitch are required.' },
        { status: 400 }
      );
    }

    const bundle = getServerBundle();
    const nowIso = new Date().toISOString();
    const application: BrandApplication = {
      id: `app-${Date.now()}`,
      brandName,
      contactName,
      contactEmail,
      contactPhone: body.contactPhone?.trim() || undefined,
      websiteUrl: body.websiteUrl?.trim() || undefined,
      categoryFocus: body.categoryFocus ?? 'Home & Living',
      catalogSize: Math.max(1, Number(body.catalogSize ?? 4)),
      pitch,
      gstin: body.gstin?.trim() || undefined,
      status: 'SUBMITTED',
      createdAt: nowIso,
    };

    bundle.store.brandApplications = [application, ...bundle.store.brandApplications];
    bundle.store.auditLog.unshift({
      id: `aud-${Date.now()}`,
      timestamp: nowIso,
      actorName: contactName,
      actorRole: 'partner_applicant',
      action: `Submitted partner seller application for ${brandName}`,
      target: application.id,
    });

    persistServerBundle();
    return NextResponse.json({ ok: true, application, store: bundle.store });
  } catch {
    return NextResponse.json({ ok: false, error: 'Unable to submit brand application.' }, { status: 400 });
  }
}
