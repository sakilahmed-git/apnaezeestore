import { NextRequest, NextResponse } from 'next/server';
import { getServerBundle, persistServerBundle } from '@/src/lib/server/storeEngine';
import type { ReturnRequest } from '@/src/types/store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      orderId?: string;
      customerEmail?: string;
      reason?: string;
      resolution?: 'Refund' | 'Exchange';
      selectedVariantIds?: string[];
    };

    const orderId = (body.orderId ?? '').trim();
    const reason = (body.reason ?? '').trim();
    const resolution = body.resolution === 'Exchange' ? 'Exchange' : 'Refund';

    if (!orderId || !reason) {
      return NextResponse.json(
        { ok: false, error: 'Order ID and return reason are required.' },
        { status: 400 }
      );
    }

    const bundle = getServerBundle();
    const { store } = bundle;
    const order = store.orders.find((o) => o.id.toUpperCase() === orderId.toUpperCase());

    if (!order) {
      return NextResponse.json({ ok: false, error: `Order ${orderId} was not found.` }, { status: 404 });
    }

    if (order.status !== 'Delivered' && order.status !== 'In Transit') {
      return NextResponse.json(
        { ok: false, error: `Only In Transit or Delivered orders can request a return (current: ${order.status}).` },
        { status: 400 }
      );
    }

    const chosenItems =
      Array.isArray(body.selectedVariantIds) && body.selectedVariantIds.length > 0
        ? order.items.filter((i) => body.selectedVariantIds!.includes(i.variantId))
        : order.items;

    if (chosenItems.length === 0) {
      return NextResponse.json({ ok: false, error: 'Select at least one item to return.' }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    const returnReq: ReturnRequest = {
      id: `RET-${Date.now().toString().slice(-5)}`,
      orderId: order.id,
      customerEmail: body.customerEmail?.trim() || order.customerEmail,
      customerName: order.customerName,
      items: chosenItems.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        productName: i.productName,
        variantLabel: i.variantLabel,
        quantity: i.quantity,
        refundAmount: i.unitPrice * i.quantity,
      })),
      reason,
      resolution,
      status: 'Requested',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    order.status = 'Return Requested';
    order.returnReason = reason;
    order.updatedAt = nowIso;
    order.events.push({
      id: `evt-${Date.now()}`,
      status: 'Return Requested',
      note: `${resolution} requested: ${reason}`,
      actorName: order.customerName,
      createdAt: nowIso,
    });

    store.returns = [returnReq, ...store.returns];
    store.notifications.unshift({
      id: `notif-ret-${Date.now()}`,
      type: 'return',
      title: `Return ${returnReq.id} logged for ${order.id}`,
      message: `Pickup & inspection queued for ${chosenItems.length} item(s).`,
      href: '/returns',
      read: false,
      createdAt: nowIso,
    });

    persistServerBundle();
    return NextResponse.json({ ok: true, returnRequest: returnReq, store });
  } catch {
    return NextResponse.json({ ok: false, error: 'Unable to submit return request.' }, { status: 400 });
  }
}
