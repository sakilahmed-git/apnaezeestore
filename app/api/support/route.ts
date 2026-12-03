import { NextRequest, NextResponse } from 'next/server';
import { getServerBundle, persistServerBundle } from '@/src/lib/server/storeEngine';
import type { SupportTicket } from '@/src/types/store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      customerName?: string;
      customerEmail?: string;
      orderId?: string;
      topic?: SupportTicket['topic'];
      subject?: string;
      message?: string;
    };

    const customerName = (body.customerName ?? '').trim();
    const customerEmail = (body.customerEmail ?? '').trim();
    const subject = (body.subject ?? '').trim();
    const message = (body.message ?? '').trim();

    if (!customerName || !customerEmail.includes('@') || !subject || !message) {
      return NextResponse.json(
        { ok: false, error: 'Name, valid email, subject, and message are required.' },
        { status: 400 }
      );
    }

    const bundle = getServerBundle();
    const nowIso = new Date().toISOString();
    const ticket: SupportTicket = {
      id: `TKT-${Date.now().toString().slice(-4)}`,
      customerName,
      customerEmail,
      orderId: body.orderId?.trim() || undefined,
      topic: body.topic ?? 'General',
      subject,
      message,
      status: 'Open',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    bundle.store.supportTickets = [ticket, ...bundle.store.supportTickets];
    bundle.store.notifications.unshift({
      id: `notif-sup-${Date.now()}`,
      type: 'support',
      title: `Support ticket ${ticket.id} opened`,
      message: `Specialist concierge received: "${subject}".`,
      href: '/support',
      read: false,
      createdAt: nowIso,
    });

    persistServerBundle();
    return NextResponse.json({ ok: true, ticket, store: bundle.store });
  } catch {
    return NextResponse.json({ ok: false, error: 'Unable to open support ticket.' }, { status: 400 });
  }
}
