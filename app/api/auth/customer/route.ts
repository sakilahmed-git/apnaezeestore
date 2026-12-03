import { NextRequest, NextResponse } from 'next/server';
import {
  extractBearerToken,
  signSessionToken,
  verifySessionToken,
} from '@/src/lib/server/crypto';
import {
  authenticateServerCustomer,
  getServerBundle,
  persistServerBundle,
  registerServerCustomer,
} from '@/src/lib/server/storeEngine';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: 'register' | 'login' | 'verify';
      name?: string;
      email?: string;
      password?: string;
    };

    const bundle = getServerBundle();

    if (body.action === 'verify') {
      const token = extractBearerToken(req.headers.get('authorization'));
      const session = verifySessionToken(token);
      if (!session || session.kind !== 'customer') {
        return NextResponse.json({ ok: false, error: 'Unauthenticated' }, { status: 401 });
      }
      return NextResponse.json({
        ok: true,
        customer: { id: session.sub, email: session.email },
      });
    }

    if (body.action === 'register') {
      const result = registerServerCustomer(
        body.name ?? '',
        body.email ?? '',
        body.password ?? ''
      );
      if (!result.ok) {
        return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
      }
      const token = signSessionToken({
        kind: 'customer',
        sub: result.customer.id,
        email: result.customer.email,
      });
      bundle.store.customerProfile = {
        ...bundle.store.customerProfile,
        id: result.customer.id,
        name: result.customer.name,
        email: result.customer.email,
      };
      persistServerBundle();
      return NextResponse.json({
        ok: true,
        token,
        customer: {
          id: result.customer.id,
          name: result.customer.name,
          email: result.customer.email,
        },
        store: bundle.store,
      });
    }

    if (body.action === 'login') {
      const result = authenticateServerCustomer(body.email ?? '', body.password ?? '');
      if (!result.ok) {
        return NextResponse.json({ ok: false, error: result.error }, { status: 401 });
      }
      const token = signSessionToken({
        kind: 'customer',
        sub: result.customer.id,
        email: result.customer.email,
      });
      bundle.store.customerProfile = {
        ...bundle.store.customerProfile,
        id: result.customer.id,
        name: result.customer.name,
        email: result.customer.email,
      };
      persistServerBundle();
      return NextResponse.json({
        ok: true,
        token,
        customer: {
          id: result.customer.id,
          name: result.customer.name,
          email: result.customer.email,
        },
        store: bundle.store,
      });
    }

    return NextResponse.json({ ok: false, error: 'Unsupported action.' }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
  }
}
