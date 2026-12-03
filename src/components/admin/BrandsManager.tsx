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
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#111113]">
            Partner Brand Applications
          </h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Approve verified independent brands to publish their storefronts across the bazaar.
          </p>
        </div>

        {brandApplications.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-2xl p-6 text-xs text-[#52525B]">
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
                  className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-display text-lg font-semibold text-[#111113]">
                          {app.brandName}
                        </span>
                        <span className="text-[#71717A]">·</span>
                        <span className="text-[#52525B]">{app.categoryFocus}</span>
                        <span className="text-[#71717A]">·</span>
                        <span className="font-mono text-[#C2410C]">
                          {app.catalogSize} launch SKUs
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#71717A]">
                        {app.contactName} ({app.contactEmail})
                        {app.gstin ? ` · GSTIN ${app.gstin}` : ''}
                      </p>
                      <p className="mt-2 text-sm text-[#52525B] leading-relaxed">{app.pitch}</p>
                      {app.reviewNote && (
                        <p className="mt-2 text-xs text-[#1D4ED8]">
                          Reviewer Note: {app.reviewNote} ({app.reviewedByName})
                        </p>
                      )}
                    </div>

                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                      {app.status}
                    </span>
                  </div>

                  {isActionable && (
                    <div className="pt-3 border-t border-[#F3F1EC] flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        disabled={!canManageBrands}
                        value={notesById[app.id] ?? ''}
                        onChange={(e) =>
                          setNotesById((prev) => ({ ...prev, [app.id]: e.target.value }))
                        }
                        placeholder="Optional review note..."
                        className="flex-1 h-9 px-3.5 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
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
                          className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full bg-[#047857] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          disabled={!canManageBrands}
                          onClick={() =>
                            onReviewApplication(
                              app.id,
                              'NEEDS_CHANGES',
                              notesById[app.id] || 'Please share GSTIN & wholesale lookbook.'
                            )
                          }
                          className="inline-flex items-center gap-1 px-3.5 h-9 rounded-full border border-[#E5E1D8] bg-white text-xs font-medium disabled:opacity-45 cursor-pointer"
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
                              notesById[app.id] || 'Not aligned with current seasonal curation.'
                            )
                          }
                          aria-label={`Reject ${app.brandName}`}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C] disabled:opacity-45 cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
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

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold text-[#111113]">
            Registered Brand Houses ({brands.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {brands.map((brand) => {
            const skuCount = products.filter((p) => p.brandId === brand.id).length;
            return (
              <div
                key={brand.id}
                className="bg-white border border-[#E5E1D8] rounded-2xl p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-[11px] font-semibold text-[#C2410C]">
                    {brand.tier} · {brand.origin}
                  </p>
                  <h4 className="mt-1 font-display text-base font-semibold text-[#111113]">
                    {brand.name}
                  </h4>
                  <p className="mt-0.5 text-xs text-[#52525B]">{brand.tagline}</p>
                  <p className="mt-2 font-mono text-[11px] text-[#71717A] tabular-nums">
                    {skuCount} objects ·{' '}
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
                    className={`px-3 h-8 rounded-full text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-45 ${
                      brand.status === 'ACTIVE'
                        ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                        : 'bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3]'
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
