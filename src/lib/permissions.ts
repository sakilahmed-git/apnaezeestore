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
    description: 'Inspect product catalog, SKU variants, and stock counts.',
  },
  {
    id: 'catalog:write',
    label: 'Catalog & Stock Edit',
    description: 'Create products, update descriptions, and adjust variant inventory.',
  },
  {
    id: 'pricing:write',
    label: 'Pricing Control',
    description: 'Modify retail prices and compare-at valuations.',
  },
  {
    id: 'offers:manage',
    label: 'Offers & Promo Codes',
    description: 'Create, pause, or edit promotional discounts.',
  },
  {
    id: 'campaigns:manage',
    label: 'Campaigns, Bundles & Rewards',
    description: 'Publish seasonal drops, curated bundles, and tiered cart rewards.',
  },
  {
    id: 'brands:manage',
    label: 'Brands & Seller Applications',
    description: 'Review external brand applications, approve sellers, and manage commissions.',
  },
  {
    id: 'orders:read',
    label: 'Orders Read',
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
    description: 'Approve customer return requests and issue refunds.',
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
    'suppliers:manage',
    'channels:manage',
  ],
  merchandiser: [
    'analytics:view',
    'catalog:read',
    'catalog:write',
    'pricing:write',
    'offers:manage',
    'campaigns:manage',
    'brands:manage',
    'channels:manage',
  ],
  support_specialist: ['catalog:read', 'orders:read', 'orders:fulfill', 'orders:refund'],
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
  | 'campaigns'
  | 'brands'
  | 'orders'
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
    case 'campaigns':
      return (
        hasPermission(employee, 'offers:manage') ||
        hasPermission(employee, 'campaigns:manage') ||
        hasPermission(employee, 'catalog:read')
      );
    case 'brands':
      return hasPermission(employee, 'brands:manage') || hasPermission(employee, 'catalog:read');
    case 'orders':
      return hasPermission(employee, 'orders:read') || hasPermission(employee, 'orders:fulfill');
    case 'suppliers':
      return hasPermission(employee, 'suppliers:manage');
    case 'team':
      return hasPermission(employee, 'team:manage');
    default:
      return false;
  }
}
