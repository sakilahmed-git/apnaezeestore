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
    <footer className="bg-[#0B1936] text-[#FFFBF5] border-t border-[#172B54] mt-14 pb-16 lg:pb-0">
      {/* Service Trust Row */}
      <div className="border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#FB923C] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">Pan-India Insured Dispatch</p>
              <p className="text-xs text-[#CBD5E1] mt-0.5">
                Free standard shipping over {formatINR(store.shippingConfig.freeShippingThresholdInr)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#FACC15] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">Verified Guild Makers</p>
              <p className="text-xs text-[#CBD5E1] mt-0.5">
                {store.brands.filter((b) => b.status === 'ACTIVE').length} vetted studios &amp; direct warranty
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Undo2 className="w-5 h-5 text-[#FB7185] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">14-Day Doorstep Returns</p>
              <p className="text-xs text-[#CBD5E1] mt-0.5">
                Self-serve refund &amp; size exchange
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Headphones className="w-5 h-5 text-[#FED7AA] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">Dedicated Concierge</p>
              <p className="text-xs text-[#CBD5E1] mt-0.5">
                Sizing advice, gifting &amp; order support
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Directory */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
        <div className="col-span-2 lg:col-span-2 pr-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/logo1_bdbcf33d.png"
                alt="ApnaEzeeStore"
                className="w-full h-full object-contain"
              />
            </span>
            <span className="font-display text-2xl font-bold tracking-tight text-white">
              ApnaEzee<span className="text-[#FB923C]">Store</span>
            </span>
          </Link>
          <p className="mt-3 text-sm text-[#CBD5E1] max-w-sm leading-relaxed">
            An Indian lifestyle marketplace uniting workspace hardware, handloom craft, footwear,
            and ceramics for modern living.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsPartnerModalOpen(true)}
              className="inline-flex items-center h-10 px-5 rounded-full bg-white text-[#0B1936] hover:bg-[#FFF3E6] text-xs font-semibold transition-colors cursor-pointer"
            >
              Partner Your Brand
            </button>
            <PWAInstallButton variant="footer" />
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FB923C] mb-3.5">
            Departments
          </p>
          <ul className="space-y-2 text-sm text-[#E2E8F0]">
            {store.departments.map((d) => (
              <li key={d.slug}>
                <Link href={`/category/${d.slug}`} className="hover:text-[#FACC15] transition-colors">
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FB923C] mb-3.5">
            Discovery &amp; Offers
          </p>
          <ul className="space-y-2 text-sm text-[#E2E8F0]">
            <li><Link href="/new-arrivals" className="hover:text-[#FACC15]">New Arrivals</Link></li>
            <li><Link href="/trending" className="hover:text-[#FACC15]">Trending Now</Link></li>
            <li><Link href="/bestsellers" className="hover:text-[#FACC15]">Bestsellers</Link></li>
            <li><Link href="/collections" className="hover:text-[#FACC15]">Collections</Link></li>
            <li><Link href="/gifts" className="hover:text-[#FACC15]">Gift Finder</Link></li>
            <li><Link href="/deals" className="hover:text-[#FACC15]">Deals &amp; Bundles</Link></li>
            <li><Link href="/flash-sales" className="text-[#FACC15] hover:underline">Flash Sales</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FB923C] mb-3.5">
            Customer Care
          </p>
          <ul className="space-y-2 text-sm text-[#E2E8F0]">
            <li><Link href="/orders" className="hover:text-[#FACC15]">My Orders</Link></li>
            <li><Link href="/orders/track" className="hover:text-[#FACC15]">Track Shipment</Link></li>
            <li><Link href="/returns" className="hover:text-[#FACC15]">Returns &amp; Refunds</Link></li>
            <li><Link href="/account" className="hover:text-[#FACC15]">Account &amp; Addresses</Link></li>
            <li><Link href="/get-app" className="hover:text-[#FACC15]">iOS, Android &amp; Web Apps</Link></li>
            <li><Link href="/support" className="hover:text-[#FACC15]">Help &amp; Concierge</Link></li>
            <li><Link href="/studio" className="text-[#FB923C] hover:underline">Store Studio Ops</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8]">
          <p>© {new Date().getFullYear()} ApnaEzeeStore India. All prices inclusive of applicable GST.</p>
          <p className="font-mono text-[#FED7AA]">UPI · Cards · Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
