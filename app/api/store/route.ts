import { NextRequest, NextResponse } from 'next/server';
import { getServerBundle, getStaffAuthStatus, persistServerBundle } from '@/src/lib/server/storeEngine';
import type { StorePersistedState } from '@/src/types/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const bundle = getServerBundle();
  return NextResponse.json({
    store: bundle.store,
    staffAuth: getStaffAuthStatus(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: string;
      cart?: StorePersistedState['cart'];
      appliedPromoCode?: string | null;
      customerProfile?: Partial<StorePersistedState['customerProfile']>;
      readNotificationId?: string;
      markAllRead?: boolean;
    };

    const bundle = getServerBundle();

    if (body.action === 'sync_customer_bag') {
      if (Array.isArray(body.cart)) {
        bundle.store.cart = body.cart.filter(
          (i) =>
            typeof i?.productId === 'string' &&
            typeof i?.variantId === 'string' &&
            Number.isInteger(i?.quantity) &&
            i.quantity > 0
        );
      }
      if (typeof body.appliedPromoCode === 'string' || body.appliedPromoCode === null) {
        bundle.store.appliedPromoCode = body.appliedPromoCode;
      }
      persistServerBundle();
      return NextResponse.json({ ok: true, store: bundle.store });
    }

    if (body.action === 'sync_customer_profile' && body.customerProfile) {
      const incoming = body.customerProfile;
      bundle.store.customerProfile = {
        ...bundle.store.customerProfile,
        name: typeof incoming.name === 'string' && incoming.name.trim() ? incoming.name.trim() : bundle.store.customerProfile.name,
        email: typeof incoming.email === 'string' && incoming.email.includes('@') ? incoming.email.trim() : bundle.store.customerProfile.email,
        phone: typeof incoming.phone === 'string' ? incoming.phone.trim() : bundle.store.customerProfile.phone,
        defaultAddress: incoming.defaultAddress ?? bundle.store.customerProfile.defaultAddress,
        addresses: Array.isArray(incoming.addresses) ? incoming.addresses : bundle.store.customerProfile.addresses,
        wishlistProductIds: Array.isArray(incoming.wishlistProductIds)
          ? incoming.wishlistProductIds
          : bundle.store.customerProfile.wishlistProductIds,
        recentlyViewedIds: Array.isArray(incoming.recentlyViewedIds)
          ? incoming.recentlyViewedIds
          : bundle.store.customerProfile.recentlyViewedIds,
        preferredPaymentMethod: incoming.preferredPaymentMethod ?? bundle.store.customerProfile.preferredPaymentMethod,
      };
      persistServerBundle();
      return NextResponse.json({ ok: true, store: bundle.store });
    }

    if (body.action === 'mark_notifications_read') {
      bundle.store.notifications = bundle.store.notifications.map((n) => {
        if (body.markAllRead || (body.readNotificationId && n.id === body.readNotificationId)) {
          return { ...n, read: true };
        }
        return n;
      });
      persistServerBundle();
      return NextResponse.json({ ok: true, store: bundle.store });
    }

    return NextResponse.json({ ok: false, error: 'Unsupported store sync action.' }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }
}
