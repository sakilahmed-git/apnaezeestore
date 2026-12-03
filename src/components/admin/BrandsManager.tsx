'use client';

import React, { useState } from 'react';
import { Award, CheckCircle2, FileWarning, XCircle } from 'lucide-react';
import type {
  ApplicationStatus,
  Brand,
  BrandApplication,
  EmployeeAccount,
  Product,
} from '../../types/store';
import { hasPermission } from '../../lib/permissions';

interface BrandsManagerProps {
  brands: Brand[];
  brandApplications: BrandApplication[];
  products: Product[];
  activeEmployee: EmployeeAccount;
  onReviewApplication: (
    applicationId: string,
    decision: Extract<ApplicationStatus, 'APPROVED' | 'NEEDS_CHANGES' | 'REJECTED'>,
    reviewNote?: string
  ) => void;
  onToggleBrandStatus: (brandId: string) => void;
}

export function BrandsManager({
  brands,
  brandApplications,
  products,
  activeEmployee,
  onReviewApplication,
  onToggleBrandStatus,
}: BrandsManagerProps) {
  const canManageBrands = hasPermission(activeEmployee, 'brands:manage');
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  return (
    <div className="space-y-8">
      {/* Partner Application Queue */}
      <div className="space-y-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#111111]">
            Partner Brand Applications
          </h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Approving an application registers the studio as an active partner brand with storefront visibility.
          </p>
        </div>

        {brandApplications.length === 0 ? (
          <div className="bg-white border border-[#E6E4DD] rounded-2xl p-6 text-xs text-[#52525B]">
            No brand applications submitted yet.
          </div>
        ) : (
          <div className="space-y-3">
            {brandApplications.map((app) => {
              const isActionable =
                app.status === 'SUBMITTED' ||
                app.status === 'IN_REVIEW' ||
                app.status === 'NEEDS_CHANGES';
              return (
                <div
                  key={app.id}
                  className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-display text-base font-semibold text-[#111111]">
                          {app.brandName}
                        </span>
                        <span className="text-[#71717A]">·</span>
                        <span className="text-[#52525B]">{app.categoryFocus}</span>
                        <span className="text-[#71717A]">·</span>
                        <span className="font-mono text-[#B45309]">
                          {app.catalogSize} launch SKUs
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#71717A]">
                        {app.contactName} ({app.contactEmail})
                        {app.websiteUrl ? ` · ${app.websiteUrl}` : ''}
                      </p>
                      <p className="mt-2 text-sm text-[#52525B] leading-relaxed">{app.pitch}</p>
                      {app.reviewNote && (
                        <p className="mt-2 text-xs text-[#1D4ED8]">
                          Reviewer Note: {app.reviewNote} ({app.reviewedByName})
                        </p>
                      )}
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider shrink-0 ${
                        app.status === 'APPROVED'
                          ? 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                          : app.status === 'REJECTED'
                          ? 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]'
                          : 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  {isActionable && (
                    <div className="pt-3 border-t border-[#ECEAE3] flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        disabled={!canManageBrands}
                        value={notesById[app.id] ?? ''}
                        onChange={(e) =>
                          setNotesById((prev) => ({ ...prev, [app.id]: e.target.value }))
                        }
                        placeholder="Optional review note (e.g. Verified 14% commission agreement)..."
                        className="flex-1 h-[38px] px-3.5 rounded-full bg-[#F8F7F4] border border-[#D4D2CA] text-xs text-[#111111] placeholder:text-[#71717A] disabled:opacity-50"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={!canManageBrands}
                          onClick={() =>
                            onReviewApplication(
                              app.id,
                              'APPROVED',
                              notesById[app.id] || 'Approved for ApnaEzee Partner Collection'
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-4 h-[38px] rounded-full bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] disabled:opacity-45 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Approve Brand</span>
                        </button>
                        <button
                          type="button"
                          disabled={!canManageBrands}
                          onClick={() =>
                            onReviewApplication(
                              app.id,
                              'NEEDS_CHANGES',
                              notesById[app.id] || 'Please share SKU wholesale sheet.'
                            )
                          }
                          className="inline-flex items-center gap-1 px-3.5 h-[38px] rounded-full border border-[#D4D2CA] bg-white text-xs font-medium text-[#52525B] hover:text-[#111111] disabled:opacity-45 cursor-pointer"
                        >
                          <FileWarning className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Request Info</span>
                        </button>
                        <button
                          type="button"
                          disabled={!canManageBrands}
                          onClick={() =>
                            onReviewApplication(
                              app.id,
                              'REJECTED',
                              notesById[app.id] || 'Does not match current seasonal slate.'
                            )
                          }
                          aria-label={`Reject ${app.brandName}`}
                          className="inline-flex items-center gap-1 px-3 h-[38px] rounded-full border border-[#FECACA] bg-[#FEF2F2] text-xs font-medium text-[#DC2626] hover:bg-[#FEE2E2] disabled:opacity-45 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Registered Brand Directory */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold text-[#111111]">
            Brand House Directory ({brands.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {brands.map((brand) => {
            const skuCount = products.filter((p) => p.brandId === brand.id).length;
            return (
              <div
                key={brand.id}
                className="bg-white border border-[#E6E4DD] rounded-2xl p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#71717A]">
                    <span className="font-mono font-semibold text-[#B45309]">
                      {brand.tier}
                    </span>
                    <span>·</span>
                    <span>{brand.origin}</span>
                  </div>
                  <h4 className="mt-1 font-display text-base font-semibold text-[#111111]">
                    {brand.name}
                  </h4>
                  <p className="mt-0.5 text-xs text-[#52525B]">{brand.tagline}</p>
                  <p className="mt-2 font-mono text-[11px] text-[#71717A] tabular-nums">
                    {skuCount} catalog objects ·{' '}
                    {brand.commissionBps === 0
                      ? 'Direct In-House'
                      : `${(brand.commissionBps / 100).toFixed(1)}% partner fee`}
                  </p>
                </div>

                {brand.tier !== 'IN_HOUSE' && (
                  <button
                    type="button"
                    disabled={!canManageBrands}
                    onClick={() => onToggleBrandStatus(brand.id)}
                    className={`px-3 h-[34px] rounded-full text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-45 ${
                      brand.status === 'ACTIVE'
                        ? 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                        : 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]'
                    }`}
                  >
                    {brand.status === 'ACTIVE' ? 'Active' : 'Suspended'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
