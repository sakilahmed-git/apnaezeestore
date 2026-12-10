import fs from 'node:fs';
import { INITIAL_STORE_STATE } from '../../data/seed';
import type { StorePersistedState } from '../../types/store';
import { hashSecret, timingSafeCompareString, verifySecret } from './crypto';

const SERVER_STATE_PATH = '/tmp/apnaezeestore-server-state-v4.json';

interface ServerCustomerCredential {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

interface ServerAuthStore {
  staffPasscodeHash: string | null;
  customers: Record<string, ServerCustomerCredential>;
}

interface PersistedServerBundle {
  store: StorePersistedState;
  auth: ServerAuthStore;
  reconciledOnce: boolean;
}

const globalForServer = globalThis as typeof globalThis & {
  __aezServerBundle?: PersistedServerBundle;
  __aezServerMtimeMs?: number;
};

function cloneInitial(): StorePersistedState {
  return JSON.parse(JSON.stringify(INITIAL_STORE_STATE)) as StorePersistedState;
}

function loadBundle(): PersistedServerBundle {
  try {
    if (fs.existsSync(SERVER_STATE_PATH)) {
      const stat = fs.statSync(SERVER_STATE_PATH);
      if (
        globalForServer.__aezServerBundle &&
        globalForServer.__aezServerMtimeMs === stat.mtimeMs
      ) {
        return globalForServer.__aezServerBundle;
      }
      const raw = fs.readFileSync(SERVER_STATE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedServerBundle>;
      if (parsed.store && parsed.auth) {
        globalForServer.__aezServerBundle = {
          store: parsed.store,
          auth: parsed.auth,
          reconciledOnce: Boolean(parsed.reconciledOnce),
        };
        globalForServer.__aezServerMtimeMs = stat.mtimeMs;
        return globalForServer.__aezServerBundle;
      }
    }
  } catch {
    // Fallback cleanly to initial seed
  }

  if (globalForServer.__aezServerBundle) {
    return globalForServer.__aezServerBundle;
  }

  globalForServer.__aezServerBundle = {
    store: cloneInitial(),
    auth: {
      staffPasscodeHash: null,
      customers: {},
    },
    reconciledOnce: false,
  };
  return globalForServer.__aezServerBundle;
}

export function getServerBundle(): PersistedServerBundle {
  return loadBundle();
}

export function persistServerBundle(): void {
  const bundle = loadBundle();
  try {
    fs.writeFileSync(SERVER_STATE_PATH, JSON.stringify(bundle), 'utf8');
    globalForServer.__aezServerMtimeMs = fs.statSync(SERVER_STATE_PATH).mtimeMs;
  } catch {
    // Ignore ephemeral write failures gracefully
  }
}

export function getStaffAuthStatus(): {
  envConfigured: boolean;
  claimed: boolean;
} {
  const envPasscode = (process.env.STUDIO_ADMIN_PASSCODE ?? '').trim();
  const bundle = loadBundle();
  return {
    envConfigured: envPasscode.length > 0,
    claimed: Boolean(bundle.auth.staffPasscodeHash),
  };
}

export function claimInitialStaffPasscode(passcode: string): { ok: true } | { ok: false; error: string } {
  const envPasscode = (process.env.STUDIO_ADMIN_PASSCODE ?? '').trim();
  if (envPasscode.length > 0) {
    return { ok: false, error: 'Studio passcode is already configured via server environment.' };
  }
  const bundle = loadBundle();
  if (bundle.auth.staffPasscodeHash) {
    return { ok: false, error: 'Studio passcode has already been claimed.' };
  }
  const clean = passcode.trim();
  if (clean.length < 6) {
    return { ok: false, error: 'Choose a studio passcode of at least 6 characters.' };
  }
  bundle.auth.staffPasscodeHash = hashSecret(clean);
  persistServerBundle();
  return { ok: true };
}

export function verifyStaffPasscode(passcode: string): boolean {
  const clean = passcode.trim();
  if (!clean) return false;
  const envPasscode = (process.env.STUDIO_ADMIN_PASSCODE ?? '').trim();
  if (envPasscode.length > 0) {
    return timingSafeCompareString(clean, envPasscode);
  }
  const bundle = loadBundle();
  if (!bundle.auth.staffPasscodeHash) {
    return false;
  }
  return verifySecret(clean, bundle.auth.staffPasscodeHash);
}

export function registerServerCustomer(
  name: string,
  email: string,
  password: string
): { ok: true; customer: ServerCustomerCredential } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!cleanName) return { ok: false, error: 'Full name is required.' };
  if (!cleanEmail || !cleanEmail.includes('@')) return { ok: false, error: 'Valid email is required.' };
  if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

  const bundle = loadBundle();
  if (bundle.auth.customers[cleanEmail]) {
    return { ok: false, error: 'An account with this email already exists. Please sign in.' };
  }

  const cred: ServerCustomerCredential = {
    id: `cust-${Date.now()}`,
    email: cleanEmail,
    name: cleanName,
    passwordHash: hashSecret(password),
    createdAt: new Date().toISOString(),
  };
  bundle.auth.customers[cleanEmail] = cred;
  persistServerBundle();
  return { ok: true, customer: cred };
}

export function authenticateServerCustomer(
  email: string,
  password: string
): { ok: true; customer: ServerCustomerCredential } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase();
  const bundle = loadBundle();
  const existing = bundle.auth.customers[cleanEmail];
  if (!existing) {
    return { ok: false, error: 'No registered account found for that email.' };
  }
  if (!verifySecret(password, existing.passwordHash)) {
    return { ok: false, error: 'Incorrect password.' };
  }
  return { ok: true, customer: existing };
}
