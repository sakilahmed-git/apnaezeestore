'use client';

import React from 'react';
import Link from 'next/link';
import { Headphones, ShieldCheck, Truck, Undo2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../lib/pricing';

export function Footer() {
  const { store, setIsPartnerModalOpen } = useStore();

  return (
    <footer className="bg-[#0F172A] text-white border-t border-[#1E293B] mt-14 pb-16 lg:pb-0">
      {/* Service Trust Row */}
      <div className="border-b border-[#1E293B]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#93C5FD] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">Pan-India Insured Dispatch</p>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Free standard shipping over {formatINR(store.shippingConfig.freeShippingThresholdInr)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#93C5FD] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">Verified Guild Makers</p>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                {store.brands.filter((b) => b.status === 'ACTIVE').length} audited studios &amp; direct warranty
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Undo2 className="w-5 h-5 text-[#93C5FD] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">14-Day Doorstep Returns</p>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Self-serve refund &amp; size exchange portal
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Headphones className="w-5 h-5 text-[#FED7AA] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">Dedicated Concierge</p>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Sizing advice, bespoke gifting &amp; order help
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Directory */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
        <div className="col-span-2 lg:col-span-2 pr-4">
          <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-white">
            ApnaEzee<span className="text-[#93C5FD]">Store</span>
          </Link>
          <p className="mt-3 text-sm text-[#A1A1AA] max-w-sm leading-relaxed">
            A modern Indian lifestyle bazaar uniting architectural tech, handloom tailoring,
            footwear craft, and fine stoneware with unified commerce operations.
          </p>
          <button
            type="button"
            onClick={() => setIsPartnerModalOpen(true)}
            className="mt-5 inline-flex items-center h-10 px-5 rounded-full bg-white text-[#111113] hover:bg-[#F3F1EC] text-xs font-semibold transition-colors cursor-pointer"
          >
            Partner Your Brand with Us
          </button>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#A1A1AA] mb-3.5">
            Departments
          </p>
          <ul className="space-y-2 text-sm text-[#E4E4E7]">
            {store.departments.map((d) => (
              <li key={d.slug}>
                <Link href={`/category/${d.slug}`} className="hover:text-white transition-colors">
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#A1A1AA] mb-3.5">
            Discovery &amp; Offers
          </p>
          <ul className="space-y-2 text-sm text-[#E4E4E7]">
            <li><Link href="/new-arrivals" className="hover:text-white">New Arrivals</Link></li>
            <li><Link href="/trending" className="hover:text-white">Trending Now</Link></li>
            <li><Link href="/bestsellers" className="hover:text-white">Bestsellers</Link></li>
            <li><Link href="/collections" className="hover:text-white">Editorial Collections</Link></li>
            <li><Link href="/gifts" className="hover:text-white">Gift Finder</Link></li>
            <li><Link href="/deals" className="hover:text-white">Deals &amp; Bundles</Link></li>
            <li><Link href="/flash-sales" className="hover:text-[#FED7AA]">Flash Sales</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#A1A1AA] mb-3.5">
            Customer Care
          </p>
          <ul className="space-y-2 text-sm text-[#E4E4E7]">
            <li><Link href="/orders" className="hover:text-white">My Orders</Link></li>
            <li><Link href="/orders/track" className="hover:text-white">Track Shipment</Link></li>
            <li><Link href="/returns" className="hover:text-white">Returns &amp; Refunds</Link></li>
            <li><Link href="/account" className="hover:text-white">Account &amp; Addresses</Link></li>
            <li><Link href="/support" className="hover:text-white">Help &amp; Concierge</Link></li>
            <li><Link href="/studio" className="text-[#93C5FD] hover:underline">Store Studio Ops</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#1E293B]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A1A1AA]">
          <p>© {new Date().getFullYear()} ApnaEzeeStore India. All prices inclusive of applicable GST.</p>
          <p className="font-mono">UPI · Cards · Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
