import type { ProductCategory } from './store';

export type StorefrontPageId =
  | 'home'
  | 'catalog'
  | 'deals'
  | 'product'
  | 'wishlist'
  | 'orders'
  | 'profile'
  | 'studio';

export interface StorefrontRoute {
  page: StorefrontPageId;
  category?: ProductCategory | 'All';
  brandId?: string | 'All';
  onlySale?: boolean;
  productId?: string;
  variantId?: string;
  orderId?: string;
}
