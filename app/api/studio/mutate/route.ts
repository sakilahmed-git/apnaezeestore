import { NextRequest, NextResponse } from 'next/server';
import { extractBearerToken, verifySessionToken } from '@/src/lib/server/crypto';
import { getServerBundle, persistServerBundle } from '@/src/lib/server/storeEngine';
import { hasPermission, ROLE_DEFAULT_PERMISSIONS } from '@/src/lib/permissions';
import { canTransitionOrderStatus } from '@/src/lib/orders';
import { slugify } from '@/src/lib/commerce';
import type {
  ApplicationStatus,
  Brand,
  Campaign,
  ChannelId,
  EditorialCollection,
  EmployeeAccount,
  HomepageConfig,
  Offer,
  OrderStatus,
  PaymentConfig,
  Permission,
  Product,
  ReturnStatus,
  ShippingConfig,
  TicketStatus,
} from '@/src/types/store';

export async function POST(req: NextRequest) {
  try {
    const token = extractBearerToken(req.headers.get('authorization'));
    const session = verifySessionToken(token);
    if (!session || session.kind !== 'staff') {
      return NextResponse.json({ ok: false, error: 'Staff authentication required.' }, { status: 401 });
    }

    const bundle = getServerBundle();
    const { store } = bundle;
    const actor = store.employees.find((e) => e.id === session.sub && e.active);
    if (!actor) {
      return NextResponse.json({ ok: false, error: 'Active staff profile not found.' }, { status: 403 });
    }

    const body = (await req.json()) as { action?: string; payload?: Record<string, unknown> };
    const action = body.action ?? '';
    const p = body.payload ?? {};
    const nowIso = new Date().toISOString();

    const requirePerm = (perm: Permission): NextResponse | null => {
      if (!hasPermission(actor, perm)) {
        return NextResponse.json(
          { ok: false, error: `Permission denied: requires ${perm}` },
          { status: 403 }
        );
      }
      return null;
    };

    const audit = (summary: string, target: string) => {
      store.auditLog.unshift({
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: nowIso,
        actorName: actor.name,
        actorRole: actor.role,
        action: summary,
        target,
      });
    };

    switch (action) {
      case 'create_product': {
        const denied = requirePerm('catalog:write');
        if (denied) return denied;
        const incoming = p.product as Omit<Product, 'id'>;
        if (!incoming?.name?.trim()) {
          return NextResponse.json({ ok: false, error: 'Product name is required.' }, { status: 400 });
        }
        const created: Product = {
          ...incoming,
          id: `prod-${Date.now()}`,
        };
        store.products = [created, ...store.products];
        audit(`Created product ${created.name}`, created.id);
        break;
      }

      case 'update_price_stock': {
        const denied = requirePerm('pricing:write') && requirePerm('catalog:write');
        if (denied && !hasPermission(actor, 'pricing:write') && !hasPermission(actor, 'catalog:write')) {
          return NextResponse.json({ ok: false, error: 'Requires pricing or catalog write permission.' }, { status: 403 });
        }
        const productId = String(p.productId ?? '');
        const variantId = String(p.variantId ?? '');
        const newPrice = Number(p.newPrice);
        const newStock = Number(p.newStock);
        const prod = store.products.find((item) => item.id === productId);
        if (!prod) return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });
        const prevVariant = prod.variants.find((v) => v.id === variantId);
        if (!prevVariant) return NextResponse.json({ ok: false, error: 'Variant not found.' }, { status: 404 });

        const oldPrice = prod.price;
        const clampedPrice = Math.max(100, Math.round(newPrice));
        const clampedStock = Math.max(0, Math.floor(newStock));
        const delta = clampedStock - prevVariant.stock;

        if (hasPermission(actor, 'pricing:write')) {
          prod.price = clampedPrice;
        }
        if (hasPermission(actor, 'catalog:write')) {
          prevVariant.stock = clampedStock;
          if (delta !== 0) {
            store.stockMovements.unshift({
              id: `mov-${Date.now()}`,
              productId,
              variantId,
              sku: prevVariant.sku,
              delta,
              reason: 'ADJUSTMENT',
              note: 'Manual Studio inventory adjustment',
              actorName: actor.name,
              createdAt: nowIso,
            });
          }
        }
        if (clampedPrice < oldPrice) {
          store.notifications.unshift({
            id: `notif-pd-${Date.now()}`,
            type: 'price_drop',
            title: `Price drop on ${prod.name}`,
            message: `Reduced from ₹${oldPrice.toLocaleString('en-IN')} to ₹${clampedPrice.toLocaleString('en-IN')}.`,
            href: `/product/${prod.slug}`,
            read: false,
            createdAt: nowIso,
          });
        }
        audit(`Updated ${prod.name} price/stock`, prod.id);
        break;
      }

      case 'toggle_product_active': {
        const denied = requirePerm('catalog:write');
        if (denied) return denied;
        const prod = store.products.find((item) => item.id === String(p.productId ?? ''));
        if (!prod) return NextResponse.json({ ok: false, error: 'Product not found.' }, { status: 404 });
        prod.active = !prod.active;
        audit(`${prod.active ? 'Published' : 'Archived'} ${prod.name}`, prod.id);
        break;
      }

      case 'delete_product': {
        const denied = requirePerm('catalog:write');
        if (denied) return denied;
        const productId = String(p.productId ?? '');
        store.products = store.products.filter((item) => item.id !== productId);
        audit(`Deleted product ${productId}`, productId);
        break;
      }

      case 'restock_product': {
        const denied = requirePerm('suppliers:manage');
        if (denied) return denied;
        const productId = String(p.productId ?? '');
        const variantId = String(p.variantId ?? '');
        const quantity = Math.max(1, Math.floor(Number(p.quantity ?? 0)));
        const supplierName = String(p.supplierName ?? 'Supplier');
        const prod = store.products.find((i) => i.id === productId);
        const variant = prod?.variants.find((v) => v.id === variantId);
        if (!prod || !variant) return NextResponse.json({ ok: false, error: 'SKU not found.' }, { status: 404 });
        variant.stock += quantity;
        store.stockMovements.unshift({
          id: `mov-${Date.now()}`,
          productId,
          variantId,
          sku: variant.sku,
          delta: quantity,
          reason: 'RECEIVED',
          note: `Restock PO received from ${supplierName}`,
          actorName: actor.name,
          createdAt: nowIso,
        });
        audit(`Received +${quantity} units for ${variant.sku}`, variant.sku);
        break;
      }

      case 'update_homepage': {
        const denied = requirePerm('content:manage');
        if (denied) return denied;
        const homepage = p.homepage as HomepageConfig;
        if (!homepage || !Array.isArray(homepage.heroSlides)) {
          return NextResponse.json({ ok: false, error: 'Invalid homepage payload.' }, { status: 400 });
        }
        store.homepage = homepage;
        audit('Updated Homepage CMS announcement and hero slides', 'homepage-cms');
        break;
      }

      case 'create_collection': {
        const denied = requirePerm('content:manage');
        if (denied) return denied;
        const col = p.collection as Omit<EditorialCollection, 'id' | 'slug'>;
        if (!col?.title?.trim()) {
          return NextResponse.json({ ok: false, error: 'Collection title required.' }, { status: 400 });
        }
        const created: EditorialCollection = {
          ...col,
          id: `col-${Date.now()}`,
          slug: slugify(col.title),
        };
        store.collections = [created, ...store.collections];
        audit(`Created collection ${created.title}`, created.slug);
        break;
      }

      case 'toggle_collection': {
        const denied = requirePerm('content:manage');
        if (denied) return denied;
        const col = store.collections.find((c) => c.id === String(p.collectionId ?? ''));
        if (!col) return NextResponse.json({ ok: false, error: 'Collection not found.' }, { status: 404 });
        col.active = !col.active;
        audit(`${col.active ? 'Activated' : 'Paused'} collection ${col.title}`, col.id);
        break;
      }

      case 'create_campaign': {
        const denied = requirePerm('campaigns:manage');
        if (denied) return denied;
        const c = p.campaign as Omit<Campaign, 'id' | 'dealSold'>;
        if (!c?.name?.trim()) return NextResponse.json({ ok: false, error: 'Campaign name required.' }, { status: 400 });
        const created: Campaign = { ...c, id: `camp-${Date.now()}`, dealSold: 0 };
        store.campaigns = [created, ...store.campaigns];
        audit(`Created campaign ${created.name}`, created.slug);
        break;
      }

      case 'toggle_campaign': {
        const denied = requirePerm('campaigns:manage');
        if (denied) return denied;
        const c = store.campaigns.find((item) => item.id === String(p.campaignId ?? ''));
        if (!c) return NextResponse.json({ ok: false, error: 'Campaign not found.' }, { status: 404 });
        c.published = !c.published;
        audit(`${c.published ? 'Published' : 'Unpublished'} campaign ${c.name}`, c.id);
        break;
      }

      case 'toggle_bundle': {
        const denied = requirePerm('campaigns:manage');
        if (denied) return denied;
        const b = store.bundles.find((item) => item.id === String(p.bundleId ?? ''));
        if (!b) return NextResponse.json({ ok: false, error: 'Bundle not found.' }, { status: 404 });
        b.active = !b.active;
        audit(`${b.active ? 'Enabled' : 'Paused'} bundle ${b.title}`, b.id);
        break;
      }

      case 'toggle_reward_tier': {
        const denied = requirePerm('campaigns:manage');
        if (denied) return denied;
        const t = store.rewardTiers.find((item) => item.id === String(p.tierId ?? ''));
        if (!t) return NextResponse.json({ ok: false, error: 'Reward tier not found.' }, { status: 404 });
        t.active = !t.active;
        audit(`${t.active ? 'Enabled' : 'Paused'} reward tier ${t.label}`, t.id);
        break;
      }

      case 'create_offer': {
        const denied = requirePerm('offers:manage');
        if (denied) return denied;
        const o = p.offer as Omit<Offer, 'id' | 'redemptions'>;
        if (!o?.code?.trim()) return NextResponse.json({ ok: false, error: 'Promo code required.' }, { status: 400 });
        const created: Offer = {
          ...o,
          code: o.code.trim().toUpperCase(),
          id: `offer-${Date.now()}`,
          redemptions: 0,
        };
        store.offers = [created, ...store.offers];
        audit(`Created promo offer ${created.code}`, created.code);
        break;
      }

      case 'toggle_offer': {
        const denied = requirePerm('offers:manage');
        if (denied) return denied;
        const o = store.offers.find((item) => item.id === String(p.offerId ?? ''));
        if (!o) return NextResponse.json({ ok: false, error: 'Offer not found.' }, { status: 404 });
        o.active = !o.active;
        audit(`${o.active ? 'Activated' : 'Paused'} promo ${o.code}`, o.code);
        break;
      }

      case 'delete_offer': {
        const denied = requirePerm('offers:manage');
        if (denied) return denied;
        const offerId = String(p.offerId ?? '');
        store.offers = store.offers.filter((o) => o.id !== offerId);
        audit(`Deleted promo offer ${offerId}`, offerId);
        break;
      }

      case 'review_brand_app': {
        const denied = requirePerm('brands:manage');
        if (denied) return denied;
        const appId = String(p.applicationId ?? '');
        const decision = p.decision as ApplicationStatus;
        const note = String(p.note ?? '').trim();
        const commissionBps = Number(p.commissionBps ?? 1500);

        const targetApp = store.brandApplications.find((a) => a.id === appId);
        if (!targetApp) return NextResponse.json({ ok: false, error: 'Application not found.' }, { status: 404 });

        targetApp.status = decision;
        targetApp.reviewNote = note || undefined;
        targetApp.reviewedByName = actor.name;
        targetApp.reviewedAt = nowIso;

        if (decision === 'APPROVED') {
          const slug = slugify(targetApp.brandName);
          if (!store.brands.some((b) => b.slug === slug)) {
            const newBrand: Brand = {
              id: `brand-${Date.now()}`,
              slug,
              name: targetApp.brandName,
              tagline: `${targetApp.categoryFocus} studio curated on ApnaEzeeStore`,
              story: targetApp.pitch,
              tier: 'EXTERNAL',
              status: 'ACTIVE',
              origin: 'India Partner Studio',
              commissionBps,
              contactEmail: targetApp.contactEmail,
              createdAt: nowIso,
            };
            store.brands = [...store.brands, newBrand];
          }
        }
        audit(`Reviewed seller application ${targetApp.brandName} -> ${decision}`, targetApp.id);
        break;
      }

      case 'toggle_brand_status': {
        const denied = requirePerm('brands:manage');
        if (denied) return denied;
        const brand = store.brands.find((b) => b.id === String(p.brandId ?? ''));
        if (!brand) return NextResponse.json({ ok: false, error: 'Brand not found.' }, { status: 404 });
        brand.status = brand.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        audit(`Set brand ${brand.name} to ${brand.status}`, brand.id);
        break;
      }

      case 'advance_order': {
        const denied = requirePerm('orders:fulfill');
        if (denied) return denied;
        const order = store.orders.find((o) => o.id === String(p.orderId ?? ''));
        const nextStatus = p.nextStatus as OrderStatus;
        if (!order) return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
        if (!canTransitionOrderStatus(order.status, nextStatus)) {
          return NextResponse.json(
            { ok: false, error: `Invalid transition ${order.status} -> ${nextStatus}` },
            { status: 400 }
          );
        }
        order.status = nextStatus;
        order.updatedAt = nowIso;
        order.events.push({
          id: `evt-${Date.now()}`,
          status: nextStatus,
          note: String(p.note ?? `Status updated to ${nextStatus}`),
          actorName: actor.name,
          createdAt: nowIso,
        });
        store.notifications.unshift({
          id: `notif-ord-${Date.now()}`,
          type: 'order',
          title: `Order ${order.id} is now ${nextStatus}`,
          message: `Updated by ${actor.name}. Tracking: ${order.trackingCode}.`,
          href: `/orders/track?orderId=${order.id}`,
          read: false,
          createdAt: nowIso,
        });
        audit(`Advanced order ${order.id} to ${nextStatus}`, order.id);
        break;
      }

      case 'issue_refund': {
        const denied = requirePerm('orders:refund');
        if (denied) return denied;
        const order = store.orders.find((o) => o.id === String(p.orderId ?? ''));
        if (!order) return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
        if (order.status === 'Refunded') {
          return NextResponse.json({ ok: false, error: 'Order already refunded.' }, { status: 400 });
        }
        const reason = String(p.reason ?? 'Customer return approved').trim();
        order.status = 'Refunded';
        order.paymentStatus = 'REFUNDED';
        order.returnReason = reason;
        order.updatedAt = nowIso;
        order.events.push({
          id: `evt-${Date.now()}`,
          status: 'Refunded',
          note: `Refund processed: ${reason}`,
          actorName: actor.name,
          createdAt: nowIso,
        });

        // Restock returned items
        store.products = store.products.map((prod) => {
          const lines = order.items.filter((i) => i.productId === prod.id);
          if (lines.length === 0) return prod;
          return {
            ...prod,
            variants: prod.variants.map((v) => {
              const line = lines.find((l) => l.variantId === v.id);
              return line ? { ...v, stock: v.stock + line.quantity } : v;
            }),
          };
        });
        order.items.forEach((item) => {
          store.stockMovements.unshift({
            id: `mov-ref-${Date.now()}-${item.variantId}`,
            productId: item.productId,
            variantId: item.variantId,
            sku: item.sku,
            delta: item.quantity,
            reason: 'RETURNED',
            note: `Restocked from refunded order ${order.id}`,
            actorName: actor.name,
            createdAt: nowIso,
          });
        });
        store.notifications.unshift({
          id: `notif-ref-${Date.now()}`,
          type: 'return',
          title: `Refund processed for ${order.id}`,
          message: `₹${order.total.toLocaleString('en-IN')} refunded (${reason}).`,
          href: `/orders/track?orderId=${order.id}`,
          read: false,
          createdAt: nowIso,
        });
        audit(`Issued refund for order ${order.id}`, order.id);
        break;
      }

      case 'resolve_return': {
        const denied = requirePerm('orders:refund');
        if (denied) return denied;
        const ret = store.returns.find((r) => r.id === String(p.returnId ?? ''));
        if (!ret) return NextResponse.json({ ok: false, error: 'Return request not found.' }, { status: 404 });
        const status = p.status as ReturnStatus;
        ret.status = status;
        ret.staffNote = String(p.staffNote ?? '').trim() || ret.staffNote;
        ret.updatedAt = nowIso;
        store.notifications.unshift({
          id: `notif-ret-${Date.now()}`,
          type: 'return',
          title: `Return ${ret.id} marked ${status}`,
          message: ret.staffNote ?? `Updated for order ${ret.orderId}.`,
          href: '/returns',
          read: false,
          createdAt: nowIso,
        });
        audit(`Updated return ${ret.id} -> ${status}`, ret.id);
        break;
      }

      case 'reply_ticket': {
        const denied = requirePerm('support:manage');
        if (denied) return denied;
        const ticket = store.supportTickets.find((t) => t.id === String(p.ticketId ?? ''));
        if (!ticket) return NextResponse.json({ ok: false, error: 'Ticket not found.' }, { status: 404 });
        ticket.staffReply = String(p.reply ?? '').trim();
        ticket.status = (p.status as TicketStatus) ?? 'Resolved';
        ticket.updatedAt = nowIso;
        store.notifications.unshift({
          id: `notif-tkt-${Date.now()}`,
          type: 'support',
          title: `Concierge reply on ${ticket.id}`,
          message: ticket.staffReply,
          href: '/support',
          read: false,
          createdAt: nowIso,
        });
        audit(`Replied to support ticket ${ticket.id}`, ticket.id);
        break;
      }

      case 'broadcast_notification': {
        const denied = requirePerm('support:manage');
        if (denied) return denied;
        const title = String(p.title ?? '').trim();
        const message = String(p.message ?? '').trim();
        const href = String(p.href ?? '/deals').trim() || '/deals';
        if (!title || !message) {
          return NextResponse.json({ ok: false, error: 'Title and message required.' }, { status: 400 });
        }
        store.notifications.unshift({
          id: `notif-bc-${Date.now()}`,
          type: 'campaign',
          title,
          message,
          href,
          read: false,
          createdAt: nowIso,
        });
        audit(`Published customer notification: ${title}`, 'notifications');
        break;
      }

      case 'update_shipping_config': {
        const denied = requirePerm('shipping:manage');
        if (denied) return denied;
        const cfg = p.shippingConfig as ShippingConfig;
        if (!cfg) return NextResponse.json({ ok: false, error: 'Missing shipping config.' }, { status: 400 });
        store.shippingConfig = {
          ...cfg,
          standardFeeInr: Math.max(0, Math.round(cfg.standardFeeInr)),
          expressFeeInr: Math.max(0, Math.round(cfg.expressFeeInr)),
          freeShippingThresholdInr: Math.max(0, Math.round(cfg.freeShippingThresholdInr)),
        };
        audit('Updated Shipping & Delivery configuration', 'shipping-config');
        break;
      }

      case 'update_payment_config': {
        const denied = requirePerm('payments:manage');
        if (denied) return denied;
        const cfg = p.paymentConfig as PaymentConfig;
        if (!cfg) return NextResponse.json({ ok: false, error: 'Missing payment config.' }, { status: 400 });
        store.paymentConfig = {
          ...cfg,
          codMinOrderInr: Math.max(0, Math.round(cfg.codMinOrderInr)),
          codMaxOrderInr: Math.max(0, Math.round(cfg.codMaxOrderInr)),
          codFeeInr: Math.max(0, Math.round(cfg.codFeeInr)),
        };
        audit('Updated Payment & COD configuration', 'payment-config');
        break;
      }

      case 'toggle_channel': {
        const denied = requirePerm('channels:manage');
        if (denied) return denied;
        const channelId = p.channelId as ChannelId;
        const ch = store.channels.find((c) => c.id === channelId);
        if (!ch) return NextResponse.json({ ok: false, error: 'Channel not found.' }, { status: 404 });
        ch.enabled = !ch.enabled;
        ch.lastSyncedAt = nowIso;
        audit(`${ch.enabled ? 'Enabled' : 'Paused'} channel ${ch.name}`, ch.id);
        break;
      }

      case 'create_employee': {
        const denied = requirePerm('team:manage');
        if (denied) return denied;
        const emp = p.employee as {
          name: string;
          email: string;
          title: string;
          role: EmployeeAccount['role'];
        };
        if (!emp?.name?.trim() || !emp?.email?.includes('@')) {
          return NextResponse.json({ ok: false, error: 'Valid employee name & email required.' }, { status: 400 });
        }
        const created: EmployeeAccount = {
          id: `emp-${Date.now()}`,
          name: emp.name.trim(),
          email: emp.email.trim(),
          title: emp.title.trim() || 'Operations Specialist',
          role: emp.role,
          active: true,
          permissions: [...ROLE_DEFAULT_PERMISSIONS[emp.role]],
          createdAt: nowIso,
          lastActiveAt: nowIso,
        };
        store.employees = [...store.employees, created];
        audit(`Created staff account ${created.name} (${created.role})`, created.id);
        break;
      }

      case 'toggle_employee_active': {
        const denied = requirePerm('team:manage');
        if (denied) return denied;
        const emp = store.employees.find((e) => e.id === String(p.employeeId ?? ''));
        if (!emp || emp.role === 'owner') {
          return NextResponse.json({ ok: false, error: 'Cannot toggle owner account.' }, { status: 400 });
        }
        emp.active = !emp.active;
        audit(`${emp.active ? 'Activated' : 'Suspended'} staff account ${emp.name}`, emp.id);
        break;
      }

      case 'toggle_employee_permission': {
        const denied = requirePerm('team:manage');
        if (denied) return denied;
        const emp = store.employees.find((e) => e.id === String(p.employeeId ?? ''));
        const perm = p.permission as Permission;
        if (!emp || emp.role === 'owner') {
          return NextResponse.json({ ok: false, error: 'Owner permissions are immutable.' }, { status: 400 });
        }
        const has = emp.permissions.includes(perm);
        emp.permissions = has
          ? emp.permissions.filter((item) => item !== perm)
          : [...emp.permissions, perm];
        audit(`Updated permission ${perm} on ${emp.name}`, emp.id);
        break;
      }

      default:
        return NextResponse.json({ ok: false, error: `Unknown studio action: ${action}` }, { status: 400 });
    }

    persistServerBundle();
    return NextResponse.json({ ok: true, store });
  } catch {
    return NextResponse.json({ ok: false, error: 'Studio mutation failed.' }, { status: 400 });
  }
}
