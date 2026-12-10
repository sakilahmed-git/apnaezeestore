import type { ShippingAddress } from '../types/store';

export interface AddressValidationResult {
  ok: boolean;
  error?: string;
  cleaned?: ShippingAddress;
}

export function validateShippingAddress(input: Partial<ShippingAddress>): AddressValidationResult {
  const fullName = (input.fullName ?? '').trim();
  const email = (input.email ?? '').trim();
  const phone = (input.phone ?? '').trim();
  const street = (input.street ?? '').trim();
  const city = (input.city ?? '').trim();
  const state = (input.state ?? '').trim();
  const postalCode = (input.postalCode ?? '').replace(/\D/g, '').slice(0, 6);
  const label: 'Home' | 'Work' | 'Other' =
    input.label === 'Work' || input.label === 'Other' ? input.label : 'Home';

  if (fullName.length < 2) {
    return { ok: false, error: 'Please enter recipient full name.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 10) {
    return { ok: false, error: 'Please enter a valid 10-digit mobile number.' };
  }
  if (postalCode.length !== 6) {
    return { ok: false, error: 'Please enter a valid 6-digit Indian PIN code.' };
  }
  if (street.length < 4) {
    return { ok: false, error: 'Please enter street, flat, or building details.' };
  }
  if (city.length < 2) {
    return { ok: false, error: 'Please enter delivery city.' };
  }

  return {
    ok: true,
    cleaned: {
      id: input.id?.trim() || undefined,
      label,
      fullName,
      email,
      phone,
      street,
      city,
      state: state || undefined,
      postalCode,
      isDefault: Boolean(input.isDefault),
    },
  };
}

export function upsertAddressBook(
  existingAddresses: ShippingAddress[],
  candidate: ShippingAddress,
  idPrefix = 'addr'
): {
  addresses: ShippingAddress[];
  saved: ShippingAddress;
  defaultAddress: ShippingAddress;
} {
  const addrId = candidate.id?.trim() || `${idPrefix}-${Date.now()}`;
  const normalized: ShippingAddress = {
    ...candidate,
    id: addrId,
    label: candidate.label ?? 'Home',
  };

  const existingIdx = existingAddresses.findIndex((a) => a.id === addrId);
  let nextAddresses =
    existingIdx >= 0
      ? existingAddresses.map((a) => (a.id === addrId ? normalized : a))
      : [...existingAddresses, normalized];

  if (normalized.isDefault || nextAddresses.length === 1) {
    nextAddresses = nextAddresses.map((a) => ({
      ...a,
      isDefault: a.id === addrId,
    }));
  } else if (!nextAddresses.some((a) => a.isDefault)) {
    nextAddresses = nextAddresses.map((a, idx) => ({
      ...a,
      isDefault: idx === 0,
    }));
  }

  const saved = nextAddresses.find((a) => a.id === addrId) ?? normalized;
  const defaultAddress =
    nextAddresses.find((a) => a.isDefault) ?? nextAddresses[0] ?? saved;

  return { addresses: nextAddresses, saved, defaultAddress };
}

export function removeAddressFromBook(
  existingAddresses: ShippingAddress[],
  addressId: string,
  fallbackAddress: ShippingAddress
): {
  addresses: ShippingAddress[];
  defaultAddress: ShippingAddress;
} {
  const remaining = existingAddresses.filter((a) => a.id !== addressId);
  const hasDefault = remaining.some((a) => a.isDefault);
  const normalized = remaining.map((a, i) => ({
    ...a,
    isDefault: hasDefault ? Boolean(a.isDefault) : i === 0,
  }));
  const defaultAddress =
    normalized.find((a) => a.isDefault) ?? normalized[0] ?? fallbackAddress;
  return { addresses: normalized, defaultAddress };
}

export function selectAddressForCheckout(
  addresses: ShippingAddress[],
  fallback: ShippingAddress,
  preferredId?: string
): ShippingAddress {
  if (preferredId) {
    const exact = addresses.find((a) => a.id === preferredId);
    if (exact) return exact;
  }
  return addresses.find((a) => a.isDefault) ?? addresses[0] ?? fallback;
}

export function formatAddressCompact(addr: ShippingAddress): {
  tag: string;
  contactLine: string;
  locationLine: string;
} {
  const tag = addr.label ?? 'Address';
  const contactLine = [addr.fullName, addr.phone, addr.email].filter(Boolean).join(' · ');
  const cityState = [addr.city, addr.state].filter(Boolean).join(', ');
  const locationLine = [addr.street, cityState].filter(Boolean).join(', ') +
    (addr.postalCode ? ` — ${addr.postalCode}` : '');
  return { tag, contactLine, locationLine };
}
