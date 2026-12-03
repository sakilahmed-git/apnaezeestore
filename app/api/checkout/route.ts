import { NextRequest, NextResponse } from 'next/server';
import { executeOrderPlacement } from '@/src/lib/orders';
import { getServerBundle, persistServerBundle } from '@/src/lib/server/storeEngine';
import type { CartItem, PaymentMethod, ShippingAddress, ShippingSpeed } from '@/src/types/store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      cart?: CartItem[];
      promoCode?: string | null;
      address?: ShippingAddress;
      paymentMethod?: PaymentMethod;
      shippingSpeed?: ShippingSpeed;
      giftNote?: string;
    };

    const bundle = getServerBundle();
    const { store } = bundle;

    const cart = Array.isArray(body.cart) && body.cart.length > 0 ? body.cart : store.cart;
    if (!body.address) {
      return NextResponse.json({ ok: false, error: 'Shipping address is required.' }, { status: 400 });
    }
    const paymentMethod: PaymentMethod =
      body.paymentMethod === 'UPI' ||
      body.paymentMethod === 'Card' ||
      body.paymentMethod === 'Cash on Delivery'
        ? body.paymentMethod
        : 'UPI';

    if (
      (paymentMethod === 'UPI' || paymentMethod === 'Card') &&
      !store.paymentConfig.upiAndCardsEnabled
    ) {
      return NextResponse.json(
        { ok: false, error: 'Online UPI/Card payments are currently paused.' },
        { status: 400 }
      );
    }

    const result = executeOrderPlacement({
      cart,
      products: store.products,
      offers: store.offers,
      campaigns: store.campaigns,
      bundles: store.bundles,
      rewardTiers: store.rewardTiers,
      shippingConfig: store.shippingConfig,
      paymentConfig: store.paymentConfig,
      shippingSpeed: body.shippingSpeed ?? 'standard',
      giftNote: body.giftNote,
      promoCode: body.promoCode !== undefined ? body.promoCode : store.appliedPromoCode,
      address: body.address,
      paymentMethod,
      existingOrdersCount: store.orders.length,
      nowIso: new Date().toISOString(),
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }

    store.products = result.updatedProducts;
    store.offers = result.updatedOffers;
    store.campaigns = result.updatedCampaigns;
    store.orders = [result.order, ...store.orders];
    store.stockMovements = [...result.stockMovements, ...store.stockMovements];
    store.notifications = [result.notification, ...store.notifications];
    store.cart = [];
    store.appliedPromoCode = null;
    store.customerProfile = {
      ...store.customerProfile,
      defaultAddress: result.order.shippingAddress,
      preferredPaymentMethod: paymentMethod,
    };

    persistServerBundle();

    return NextResponse.json({
      ok: true,
      order: result.order,
      requiresOnlineVerification: result.order.status === 'Pending Payment',
      gatewayMode: store.paymentConfig.gatewayMode,
      store,
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Unable to process checkout.' }, { status: 400 });
  }
}
