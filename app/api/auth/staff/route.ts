import { NextRequest, NextResponse } from 'next/server';
import {
  extractBearerToken,
  signSessionToken,
  verifySessionToken,
} from '@/src/lib/server/crypto';
import {
  claimInitialStaffPasscode,
  getServerBundle,
  getStaffAuthStatus,
  persistServerBundle,
  verifyStaffPasscode,
} from '@/src/lib/server/storeEngine';
import { hasPermission } from '@/src/lib/permissions';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: 'status' | 'setup_passcode' | 'login' | 'switch_operator' | 'verify';
      passcode?: string;
      employeeId?: string;
    };

    const bundle = getServerBundle();

    if (body.action === 'status') {
      return NextResponse.json({
        ok: true,
        staffAuth: getStaffAuthStatus(),
      });
    }

    if (body.action === 'verify') {
      const token = extractBearerToken(req.headers.get('authorization'));
      const session = verifySessionToken(token);
      if (!session || session.kind !== 'staff') {
        return NextResponse.json({ ok: false, error: 'Unauthenticated' }, { status: 401 });
      }
      const employee = bundle.store.employees.find((e) => e.id === session.sub && e.active);
      if (!employee) {
        return NextResponse.json({ ok: false, error: 'Staff account inactive' }, { status: 403 });
      }
      return NextResponse.json({ ok: true, employee });
    }

    if (body.action === 'setup_passcode') {
      const claim = claimInitialStaffPasscode(body.passcode ?? '');
      if (!claim.ok) {
        return NextResponse.json({ ok: false, error: claim.error }, { status: 400 });
      }
      const owner =
        bundle.store.employees.find((e) => e.role === 'owner' && e.active) ??
        bundle.store.employees[0];
      if (!owner) {
        return NextResponse.json({ ok: false, error: 'No staff account available.' }, { status: 404 });
      }
      bundle.store.activeEmployeeId = owner.id;
      persistServerBundle();
      const token = signSessionToken({
        kind: 'staff',
        sub: owner.id,
        email: owner.email,
        role: owner.role,
      });
      return NextResponse.json({
        ok: true,
        token,
        employee: owner,
        staffAuth: getStaffAuthStatus(),
      });
    }

    if (body.action === 'login') {
      const status = getStaffAuthStatus();
      if (!status.envConfigured && !status.claimed) {
        return NextResponse.json(
          { ok: false, error: 'Initial Studio passcode has not been configured yet.' },
          { status: 400 }
        );
      }
      if (!verifyStaffPasscode(body.passcode ?? '')) {
        return NextResponse.json({ ok: false, error: 'Invalid studio passcode.' }, { status: 401 });
      }
      const targetEmployee =
        bundle.store.employees.find((e) => e.id === body.employeeId && e.active) ??
        bundle.store.employees.find((e) => e.role === 'owner' && e.active) ??
        bundle.store.employees.find((e) => e.active);
      if (!targetEmployee) {
        return NextResponse.json({ ok: false, error: 'No active staff account found.' }, { status: 403 });
      }
      targetEmployee.lastActiveAt = new Date().toISOString();
      bundle.store.activeEmployeeId = targetEmployee.id;
      persistServerBundle();
      const token = signSessionToken({
        kind: 'staff',
        sub: targetEmployee.id,
        email: targetEmployee.email,
        role: targetEmployee.role,
      });
      return NextResponse.json({
        ok: true,
        token,
        employee: targetEmployee,
        store: bundle.store,
      });
    }

    if (body.action === 'switch_operator') {
      const token = extractBearerToken(req.headers.get('authorization'));
      const session = verifySessionToken(token);
      if (!session || session.kind !== 'staff') {
        return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
      }
      const current = bundle.store.employees.find((e) => e.id === session.sub && e.active);
      if (!current) {
        return NextResponse.json({ ok: false, error: 'Active session invalid.' }, { status: 403 });
      }
      if (!hasPermission(current, 'team:manage') && current.role !== 'owner') {
        return NextResponse.json(
          { ok: false, error: 'Only Owner or Team Managers can switch operator contexts.' },
          { status: 403 }
        );
      }
      const target = bundle.store.employees.find((e) => e.id === body.employeeId && e.active);
      if (!target) {
        return NextResponse.json({ ok: false, error: 'Target staff member is inactive.' }, { status: 404 });
      }
      target.lastActiveAt = new Date().toISOString();
      bundle.store.activeEmployeeId = target.id;
      persistServerBundle();
      const nextToken = signSessionToken({
        kind: 'staff',
        sub: target.id,
        email: target.email,
        role: target.role,
      });
      return NextResponse.json({
        ok: true,
        token: nextToken,
        employee: target,
        store: bundle.store,
      });
    }

    return NextResponse.json({ ok: false, error: 'Unsupported staff auth action.' }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
  }
}
