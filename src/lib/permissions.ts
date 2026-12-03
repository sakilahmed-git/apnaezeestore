import type { EmployeeAccount, Permission, RoleId } from '../types/store';

export const ALL_PERMISSIONS: Array<{
  id: Permission;
  label: string;
  description: string;
}> = [
  {
    id: 'analytics:view',
    label: 'Performance & Revenue',
    description: 'View gross revenue, order volume, channel breakdown, and stock metrics.',
  },
  {
    id: 'catalog:read',
    label: 'Catalog Read',
    description: 'Inspect product catalog, departments, SKU variants, and stock counts.',
  },
  {
    id: 'catalog:write',
    label: 'Catalog & Stock Edit',
    description: 'Create products, assign departments/collections, and adjust inventory.',
  },
  {
    id: 'pricing:write',
    label: 'Pricing Control',
    description: 'Modify retail INR prices and compare-at valuations.',
  },
  {
    id: 'content:manage',
    label: 'Homepage & Collections CMS',
    description: 'Edit hero slides, hotspots, announcement bar, and editorial lookbooks.',
  },
  {
    id: 'offers:manage',
    label: 'Offers & Promo Codes',
    description: 'Create, pause, or edit promotional discounts.',
  },
  {
    id: 'campaigns:manage',
    label: 'Campaigns, Bundles & Rewards',
    description: 'Publish seasonal/flash drops, curated bundles, and tiered cart rewards.',
  },
  {
    id: 'brands:manage',
    label: 'Brands & Seller Applications',
    description: 'Review external brand applications, approve sellers, and manage commissions.',
  },
  {
    id: 'orders:read',
    label: 'Orders & Customers Read',
    description: 'Inspect customer order details, customer directory, and shipping manifests.',
  },
  {
    id: 'orders:fulfill',
    label: 'Fulfillment Dispatch',
    description: 'Advance order stages from Confirmed to Packed, In Transit, and Delivered.',
  },
  {
    id: 'orders:refund',
    label: 'Returns & Refunds',
    description: 'Approve customer return requests, restore stock, and issue refunds.',
  },
  {
    id: 'shipping:manage',
    label: 'Shipping & Delivery Config',
    description: 'Configure standard/express delivery fees, thresholds, and courier SLAs.',
  },
  {
    id: 'payments:manage',
    label: 'Payment Gateway & COD Rules',
    description: 'Configure UPI/Card gateway mode, Cash on Delivery limits, and COD fees.',
  },
  {
    id: 'support:manage',
    label: 'Support & Notifications',
    description: 'Respond to customer support tickets and publish store notifications.',
  },
  {
    id: 'suppliers:manage',
    label: 'Suppliers & Restock',
    description: 'Manage supplier partnerships and raise inventory restock orders.',
  },
  {
    id: 'channels:manage',
    label: 'Connected Channels',
    description: 'Enable or pause storefront, mobile API, social, and marketplace sync.',
  },
  {
    id: 'team:manage',
    label: 'Team & Access Control',
    description: 'Create employee accounts, toggle access, and edit permission matrices.',
  },
];

export const ROLE_DEFAULT_PERMISSIONS: Record<RoleId, Permission[]> = {
  owner: ALL_PERMISSIONS.map((p) => p.id),
  operations_lead: [
    'analytics:view',
    'catalog:read',
    'catalog:write',
    'orders:read',
    'orders:fulfill',
    'orders:refund',
    'shipping:manage',
    'suppliers:manage',
    'channels:manage',
  ],
  merchandiser: [
    'analytics:view',
    'catalog:read',
    'catalog:write',
    'pricing:write',
    'content:manage',
    'offers:manage',
    'campaigns:manage',
    'brands:manage',
    'channels:manage',
  ],
  support_specialist: [
    'catalog:read',
    'orders:read',
    'orders:fulfill',
    'orders:refund',
    'support:manage',
  ],
};

export const ROLE_LABELS: Record<RoleId, string> = {
  owner: 'Founder / Owner',
  operations_lead: 'Operations Lead',
  merchandiser: 'Catalog Merchandiser',
  support_specialist: 'Support Specialist',
};

export function hasPermission(
  employee: EmployeeAccount | null | undefined,
  permission: Permission
): boolean {
  if (!employee || !employee.active) {
    return false;
  }
  if (employee.role === 'owner') {
    return true;
  }
  return employee.permissions.includes(permission);
}

export type StudioTabId =
  | 'overview'
  | 'catalog'
  | 'content'
  | 'campaigns'
  | 'brands'
  | 'orders'
  | 'customers'
  | 'settings'
  | 'suppliers'
  | 'team';

export function canAccessStudioTab(
  employee: EmployeeAccount | null | undefined,
  tab: StudioTabId
): boolean {
  if (!employee || !employee.active) return false;
  switch (tab) {
    case 'overview':
      return hasPermission(employee, 'analytics:view') || hasPermission(employee, 'channels:manage');
    case 'catalog':
      return hasPermission(employee, 'catalog:read') || hasPermission(employee, 'catalog:write');
    case 'content':
      return hasPermission(employee, 'content:manage') || hasPermission(employee, 'catalog:write');
    case 'campaigns':
      return (
        hasPermission(employee, 'offers:manage') ||
        hasPermission(employee, 'campaigns:manage') ||
        hasPermission(employee, 'catalog:read')
      );
    case 'brands':
      return hasPermission(employee, 'brands:manage') || hasPermission(employee, 'catalog:read');
    case 'orders':
      return (
        hasPermission(employee, 'orders:read') ||
        hasPermission(employee, 'orders:fulfill') ||
        hasPermission(employee, 'orders:refund')
      );
    case 'customers':
      return hasPermission(employee, 'orders:read') || hasPermission(employee, 'support:manage');
    case 'settings':
      return (
        hasPermission(employee, 'payments:manage') ||
        hasPermission(employee, 'shipping:manage') ||
        hasPermission(employee, 'channels:manage')
      );
    case 'suppliers':
      return hasPermission(employee, 'suppliers:manage');
    case 'team':
      return hasPermission(employee, 'team:manage');
    default:
      return false;
  }
}
