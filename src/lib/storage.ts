import type { StorePersistedState } from '../types/store';

const STORAGE_KEY = 'apnaezeestore_state_v2';

export function loadPersistedState(fallback: StorePersistedState): StorePersistedState {
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<StorePersistedState>;
    return {
      brands: Array.isArray(parsed.brands) && parsed.brands.length > 0 ? parsed.brands : fallback.brands,
      brandApplications: Array.isArray(parsed.brandApplications)
        ? parsed.brandApplications
        : fallback.brandApplications,
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : fallback.products,
      campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : fallback.campaigns,
      bundles: Array.isArray(parsed.bundles) ? parsed.bundles : fallback.bundles,
      rewardTiers:
        Array.isArray(parsed.rewardTiers) && parsed.rewardTiers.length > 0
          ? parsed.rewardTiers
          : fallback.rewardTiers,
      offers: Array.isArray(parsed.offers) ? parsed.offers : fallback.offers,
      orders: Array.isArray(parsed.orders) ? parsed.orders : fallback.orders,
      customerProfile: parsed.customerProfile ?? fallback.customerProfile,
      stockMovements: Array.isArray(parsed.stockMovements)
        ? parsed.stockMovements
        : fallback.stockMovements,
      employees:
        Array.isArray(parsed.employees) && parsed.employees.length > 0
          ? parsed.employees
          : fallback.employees,
      suppliers:
        Array.isArray(parsed.suppliers) && parsed.suppliers.length > 0
          ? parsed.suppliers
          : fallback.suppliers,
      channels:
        Array.isArray(parsed.channels) && parsed.channels.length > 0
          ? parsed.channels
          : fallback.channels,
      auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : fallback.auditLog,
      cart: Array.isArray(parsed.cart) ? parsed.cart : fallback.cart,
      appliedPromoCode:
        typeof parsed.appliedPromoCode === 'string' || parsed.appliedPromoCode === null
          ? parsed.appliedPromoCode
          : fallback.appliedPromoCode,
      activeEmployeeId:
        typeof parsed.activeEmployeeId === 'string'
          ? parsed.activeEmployeeId
          : fallback.activeEmployeeId,
    };
  } catch {
    return fallback;
  }
}

export function savePersistedState(state: StorePersistedState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota exceptions safely
  }
}

export function resetPersistedState(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore safely
  }
}
