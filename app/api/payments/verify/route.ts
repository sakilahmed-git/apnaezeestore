import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getServerBundle, persistServerBundle } from '@/src/lib/server/storeEngine';
import { timingSafeCompareString } from '@/src/lib/server/crypto';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      orderId?: string;
      outcome?: 'verify' | 'cancel';
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
    };

    if (!body.orderId) {
      return NextResponse.json({ ok: false, error: 'orderId is required.' }, { status: 400 });
    }

    const bundle = getServerBundle();
    const { store } = bundle;
    const order = store.orders.find((o) => o.id === body.orderId);

    if (!order) {
      return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
    }

    if (order.status !== 'Pending Payment') {
      return NextResponse.json(
        { ok: false, error: `Order ${order.id} is already ${order.status}.` },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();

    if (body.outcome === 'cancel') {
      // Release reserved stock and campaign dealSold
      store.products = store.products.map((product) => {
        const lines = order.items.filter((i) => i.productId === product.id);
        if (lines.length === 0) return product;
        return {
          ...product,
          variants: product.variants.map((variant) => {
            const line = lines.find((l) => l.variantId === variant.id);
            if (!line) return variant;
            return { ...variant, stock: variant.stock + line.quantity };
          }),
        };
      });

      order.items.forEach((item) => {
        store.stockMovements.unshift({
          id: `mov-rel-${Date.now()}-${item.variantId}`,
          productId: item.productId,
          variantId: item.variantId,
          sku: item.sku,
          delta: item.quantity,
          reason: 'RELEASED',
          note: `Released reserved stock after cancelled payment for ${order.id}`,
          actorName: order.customerName,
          createdAt: nowIso,
        });
      });

      order.status = 'Cancelled';
      order.paymentStatus = 'FAILED';
      order.updatedAt = nowIso;
      order.events.push({
        id: `evt-${Date.now()}`,
        status: 'Cancelled',
        note: 'Online payment cancelled before verification — inventory released.',
        actorName: order.customerName,
        createdAt: nowIso,
      });

      store.notifications.unshift({
        id: `notif-cancel-${Date.now()}`,
        type: 'order',
        title: `Order ${order.id} payment cancelled`,
        message: 'No payment was captured and reserved items were released.',
        href: `/orders/track?orderId=${order.id}`,
        read: false,
        createdAt: nowIso,
      });

      persistServerBundle();
      return NextResponse.json({ ok: true, order, store });
    }

    // Verify online payment
    const razorpaySecret = (process.env.RAZORPAY_KEY_SECRET ?? '').trim();
    let paymentRef = `SANDBOX-${order.paymentMethod.toUpperCase()}-${Date.now().toString().slice(-6)}`;

    if (store.paymentConfig.gatewayMode === 'live_webhook') {
      if (!razorpaySecret) {
        return NextResponse.json(
          { ok: false, error: 'RAZORPAY_KEY_SECRET is not configured on the server.' },
          { status: 500 }
        );
      }
      if (!body.razorpayOrderId || !body.razorpayPaymentId || !body.razorpaySignature) {
        return NextResponse.json(
          { ok: false, error: 'Missing signed gateway payment fields.' },
          { status: 400 }
        );
      }
      const expectedSig = crypto
        .createHmac('sha256', razorpaySecret)
        .update(`${body.razorpayOrderId}|${body.razorpayPaymentId}`)
        .digest('hex');
      if (!timingSafeCompareString(expectedSig, body.razorpaySignature)) {
        return NextResponse.json(
          { ok: false, error: 'Payment signature verification failed.' },
          { status: 403 }
        );
      }
      paymentRef = body.razorpayPaymentId;
    }

    order.status = 'Confirmed';
    order.paymentStatus = 'VERIFIED';
    order.paymentReference = paymentRef;
    order.updatedAt = nowIso;
    order.events.push({
      id: `evt-${Date.now()}`,
      status: 'Confirmed',
      note:
        store.paymentConfig.gatewayMode === 'live_webhook'
          ? `Verified Razorpay payment (${paymentRef})`
          : `Confirmed in Sandbox Payment Gateway (${paymentRef})`,
      actorName: 'Payment Gateway',
      createdAt: nowIso,
    });

    order.items.forEach((item) => {
      store.stockMovements.unshift({
        id: `mov-sold-${Date.now()}-${item.variantId}`,
        productId: item.productId,
        variantId: item.variantId,
        sku: item.sku,
        delta: 0,
        reason: 'SOLD',
        note: `Payment verified (${paymentRef}) for ${order.id}`,
        actorName: 'Payment Gateway',
        createdAt: nowIso,
      });
    });

    store.notifications.unshift({
      id: `notif-conf-${Date.now()}`,
      type: 'order',
      title: `Order ${order.id} confirmed & queued for dispatch`,
      message: `Payment verified (${paymentRef}). Tracking code: ${order.trackingCode}.`,
      href: `/orders/track?orderId=${order.id}`,
      read: false,
      createdAt: nowIso,
    });

    persistServerBundle();
    return NextResponse.json({ ok: true, order, store });
  } catch {
    return NextResponse.json({ ok: false, error: 'Payment verification error.' }, { status: 400 });
  }
}
