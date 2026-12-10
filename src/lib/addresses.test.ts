import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatAddressCompact,
  removeAddressFromBook,
  selectAddressForCheckout,
  upsertAddressBook,
  validateShippingAddress,
} from './addresses';
import type { ShippingAddress } from '../types/store';

const SEED_HOME: ShippingAddress = {
  id: 'addr-home-1',
  label: 'Home',
  fullName: 'Aarav Mehta',
  email: 'aarav.mehta@example.in',
  phone: '+91 98201 44120',
  street: '14B Pali Hill Residences, Bandra West',
  city: 'Mumbai',
  state: 'Maharashtra',
  postalCode: '400050',
  isDefault: true,
};

const SEED_WORK: ShippingAddress = {
  id: 'addr-work-1',
  label: 'Work',
  fullName: 'Aarav Mehta',
  email: 'aarav.mehta@example.in',
  phone: '+91 98201 44120',
  street: 'Level 8, One BKC, Bandra Kurla Complex',
  city: 'Mumbai',
  state: 'Maharashtra',
  postalCode: '400051',
  isDefault: false,
};

test('validateShippingAddress cleans valid Indian address fields', () => {
  const res = validateShippingAddress({
    label: 'Work',
    fullName: '  Diya Sen ',
    email: ' diya@studio.in ',
    phone: '+91 98765 43210',
    street: ' 22 Indiranagar 100ft Rd ',
    city: ' Bengaluru ',
    state: ' Karnataka ',
    postalCode: '560-038',
    isDefault: true,
  });
  assert.equal(res.ok, true);
  assert.equal(res.cleaned?.postalCode, '560038');
  assert.equal(res.cleaned?.fullName, 'Diya Sen');
  assert.equal(res.cleaned?.label, 'Work');
});

test('validateShippingAddress rejects invalid PIN or short phone', () => {
  const badPin = validateShippingAddress({
    ...SEED_HOME,
    postalCode: '4000',
  });
  assert.equal(badPin.ok, false);
  assert.match(badPin.error ?? '', /6-digit/i);

  const badPhone = validateShippingAddress({
    ...SEED_HOME,
    phone: '9820',
  });
  assert.equal(badPhone.ok, false);
  assert.match(badPhone.error ?? '', /mobile/i);
});

test('upsertAddressBook updates existing saved address by id without duplicating', () => {
  const edited: ShippingAddress = {
    ...SEED_WORK,
    street: 'Level 12, One BKC, G Block',
    isDefault: true,
  };
  const next = upsertAddressBook([SEED_HOME, SEED_WORK], edited);
  assert.equal(next.addresses.length, 2);
  assert.equal(next.saved.street, 'Level 12, One BKC, G Block');
  assert.equal(next.defaultAddress.id, 'addr-work-1');
  assert.equal(next.addresses.find((a) => a.id === 'addr-home-1')?.isDefault, false);
});

test('upsertAddressBook adds new address with generated id and selects it if default', () => {
  const added: ShippingAddress = {
    label: 'Other',
    fullName: 'Rhea Kapoor',
    email: 'rhea@example.in',
    phone: '+91 98111 22334',
    street: '9 Jor Bagh Lane',
    city: 'New Delhi',
    state: 'Delhi',
    postalCode: '110003',
    isDefault: false,
  };
  const next = upsertAddressBook([SEED_HOME], added, 'test');
  assert.equal(next.addresses.length, 2);
  assert.ok(next.saved.id?.startsWith('test-'));
  assert.equal(next.defaultAddress.id, 'addr-home-1');
});

test('removeAddressFromBook reassigns default when default is deleted', () => {
  const next = removeAddressFromBook([SEED_HOME, SEED_WORK], 'addr-home-1', SEED_HOME);
  assert.equal(next.addresses.length, 1);
  assert.equal(next.addresses[0].id, 'addr-work-1');
  assert.equal(next.addresses[0].isDefault, true);
  assert.equal(next.defaultAddress.id, 'addr-work-1');
});

test('selectAddressForCheckout resolves preferred, else default, else fallback', () => {
  assert.equal(selectAddressForCheckout([SEED_HOME, SEED_WORK], SEED_HOME, 'addr-work-1').id, 'addr-work-1');
  assert.equal(selectAddressForCheckout([SEED_HOME, SEED_WORK], SEED_HOME).id, 'addr-home-1');
  assert.equal(selectAddressForCheckout([], SEED_WORK).id, 'addr-work-1');
});

test('formatAddressCompact produces concise single-line strings', () => {
  const formatted = formatAddressCompact(SEED_HOME);
  assert.equal(formatted.tag, 'Home');
  assert.equal(formatted.contactLine, 'Aarav Mehta · +91 98201 44120 · aarav.mehta@example.in');
  assert.equal(formatted.locationLine, '14B Pali Hill Residences, Bandra West, Mumbai, Maharashtra — 400050');
});
