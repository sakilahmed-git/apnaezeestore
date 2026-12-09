'use client';

import React from 'react';
import Link from 'next/link';
import { Headphones, ShieldCheck, Truck, Undo2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../lib/pricing';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

export function Footer() {
  const { store, setIsPartnerModalOpen } = useStore();

  return (
    <footer className="bg-[#FFF8F0] text-[#0B1936] border-t border-[#F1E2D0] mt-14 pb-16 lg:pb-0">
      {/* Service Trust Row */}
      <div className="bg-white/75 border-b border-[#F1E2D0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#FFF3E6] border border-[#FED7AA] text-[#EA580C] flex items-center justify-center shrink-0">
              <Truck className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#0B1936]">Pan-India Insured Dispatch</p>
              <p className="text-xs text-[#4E5B73] mt-0.5">
                Free standard shipping over {formatINR(store.shippingConfig.freeShippingThresholdInr)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#FFF3E6] border border-[#FED7AA] text-[#C2410C] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#0B1936]">Verified Guild Makers</p>
              <p className="text-xs text-[#4E5B73] mt-0.5">
                {store.brands.filter((b) => b.status === 'ACTIVE').length} vetted studios &amp; direct warranty
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#FFF3E6] border border-[#FED7AA] text-[#E11D48] flex items-center justify-center shrink-0">
              <Undo2 className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#0B1936]">14-Day Doorstep Returns</p>
              <p className="text-xs text-[#4E5B73] mt-0.5">
                Easy refund &amp; size exchange
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#FFF3E6] border border-[#FED7AA] text-[#059669] flex items-center justify-center shrink-0">
              <Headphones className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#0B1936]">Dedicated Concierge</p>
              <p className="text-xs text-[#4E5B73] mt-0.5">
                Sizing advice, gifting &amp; order support
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Directory */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
        <div className="col-span-2 lg:col-span-2 pr-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-white border border-[#F1E2D0] p-1 flex items-center justify-center shrink-0 shadow-2xs">
              <img
                src="/assets/aistudio/logo1_bdbcf33d.png"
                alt="ApnaEzeeStore"
                className="w-full h-full object-contain"
              />
            </span>
            <span className="font-display text-2xl font-bold tracking-tight text-[#0B1936]">
              ApnaEzee<span className="text-[#EA580C]">Store</span>
            </span>
          </Link>
          <p className="mt-3 text-sm text-[#4E5B73] max-w-sm leading-relaxed">
            An Indian lifestyle marketplace uniting workspace craft, handloom apparel, footwear,
            and ceramics for modern living.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsPartnerModalOpen(true)}
              className="inline-flex items-center h-10 px-5 rounded-full bg-white border border-[#F1E2D0] text-[#0B1936] hover:border-[#EA580C] hover:text-[#C2410C] text-xs font-semibold transition-colors cursor-pointer"
            >
              Partner Your Brand
            </button>
            <PWAInstallButton variant="footer" />
          </div>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C2410C] mb-3.5">
            Departments
          </p>
          <ul className="space-y-2 text-sm text-[#4E5B73]">
            {store.departments.map((d) => (
              <li key={d.slug}>
                <Link href={`/category/${d.slug}`} className="hover:text-[#EA580C] transition-colors">
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C2410C] mb-3.5">
            Discovery &amp; Offers
          </p>
          <ul className="space-y-2 text-sm text-[#4E5B73]">
            <li><Link href="/new-arrivals" className="hover:text-[#EA580C] transition-colors">New Arrivals</Link></li>
            <li><Link href="/trending" className="hover:text-[#EA580C] transition-colors">Trending Now</Link></li>
            <li><Link href="/bestsellers" className="hover:text-[#EA580C] transition-colors">Bestsellers</Link></li>
            <li><Link href="/collections" className="hover:text-[#EA580C] transition-colors">Collections</Link></li>
            <li><Link href="/gifts" className="hover:text-[#EA580C] transition-colors">Gift Finder</Link></li>
            <li><Link href="/deals" className="hover:text-[#EA580C] transition-colors">Deals &amp; Bundles</Link></li>
            <li><Link href="/flash-sales" className="font-semibold text-[#EA580C] hover:underline">Flash Sales</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C2410C] mb-3.5">
            Customer Care
          </p>
          <ul className="space-y-2 text-sm text-[#4E5B73]">
            <li><Link href="/orders" className="hover:text-[#EA580C] transition-colors">My Orders</Link></li>
            <li><Link href="/orders/track" className="hover:text-[#EA580C] transition-colors">Track Shipment</Link></li>
            <li><Link href="/returns" className="hover:text-[#EA580C] transition-colors">Returns &amp; Refunds</Link></li>
            <li><Link href="/account" className="hover:text-[#EA580C] transition-colors">Account &amp; Addresses</Link></li>
            <li><Link href="/get-app" className="hover:text-[#EA580C] transition-colors">Get the App</Link></li>
            <li><Link href="/support" className="hover:text-[#EA580C] transition-colors">Help &amp; Concierge</Link></li>
            <li><Link href="/studio" className="font-semibold text-[#C2410C] hover:underline">Seller Studio</Link></li>
          </ul>
        </div>
      </div>

      <div className="bg-[#FFFBF5] border-t border-[#F1E2D0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4E5B73]">
          <p>© {new Date().getFullYear()} ApnaEzeeStore India. All prices inclusive of applicable GST.</p>
          <p className="font-mono font-semibold text-[#0B1936]">UPI · Cards · Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
