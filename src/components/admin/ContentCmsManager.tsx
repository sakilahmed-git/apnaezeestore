'use client';

import React, { useState } from 'react';
import { LayoutTemplate, Lock, Plus, Sparkles } from 'lucide-react';
import type {
  EditorialCollection,
  EmployeeAccount,
  HomepageConfig,
  OccasionKey,
  Product,
} from '../../types/store';
import { hasPermission } from '../../lib/permissions';

interface ContentCmsManagerProps {
  homepage: HomepageConfig;
  collections: EditorialCollection[];
  products: Product[];
  activeEmployee: EmployeeAccount;
  onUpdateHomepage: (homepage: HomepageConfig) => void;
  onCreateCollection: (col: Omit<EditorialCollection, 'id' | 'slug'>) => void;
  onToggleCollection: (collectionId: string) => void;
}

export function ContentCmsManager({
  homepage,
  collections,
  products,
  activeEmployee,
  onUpdateHomepage,
  onCreateCollection,
  onToggleCollection,
}: ContentCmsManagerProps) {
  const canManageContent = hasPermission(activeEmployee, 'content:manage');
  const [draftHomepage, setDraftHomepage] = useState<HomepageConfig>(homepage);
  const [showNewCol, setShowNewCol] = useState(false);

  const [colTitle, setColTitle] = useState('');
  const [colEyebrow, setColEyebrow] = useState('Seasonal Capsule');
  const [colSubtitle, setColSubtitle] = useState('');
  const [colEssay, setColEssay] = useState('');
  const [colOccasion, setColOccasion] = useState<OccasionKey>('festive');

  const handleSaveHomepage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageContent) return;
    onUpdateHomepage(draftHomepage);
  };

  const handleSlideField = (
    idx: number,
    field: 'eyebrow' | 'title' | 'subtitle' | 'ctaLabel',
    value: string
  ) => {
    setDraftHomepage((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    }));
  };

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageContent || !colTitle.trim()) return;
    onCreateCollection({
      title: colTitle.trim(),
      eyebrow: colEyebrow.trim() || 'Editorial Capsule',
      subtitle: colSubtitle.trim() || 'Curated multi-department pairing',
      essay:
        colEssay.trim() ||
        'Crafted across independent Indian houses and studio hardware workshops.',
      occasion: colOccasion,
      paletteBg: '#FFF4ED',
      paletteAccent: '#C2410C',
      bannerGradientClass: 'bg-festive-velvet',
      heroImageUrl: '/src/assets/images/hero_festive_bazaar_1796320651128.jpg',
      productIds: products.slice(0, 4).map((p) => p.id),
      featured: true,
      active: true,
    });
    setColTitle('');
    setColSubtitle('');
    setColEssay('');
    setShowNewCol(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#111113]">
          Homepage &amp; Editorial Collections CMS
        </h2>
        <p className="text-xs text-[#52525B] mt-0.5">
          Update announcement ribbons, hero slides, and published lookbook capsules in real time.
        </p>
      </div>

      {/* Homepage Announcement & Hero Slides */}
      <form
        onSubmit={handleSaveHomepage}
        className="bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#F3F1EC] pb-4">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-[#111113]">
              Storefront Announcement &amp; Hero Slides
            </h3>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              disabled={!canManageContent}
              checked={draftHomepage.announcementActive}
              onChange={(e) =>
                setDraftHomepage((prev) => ({ ...prev, announcementActive: e.target.checked }))
              }
            />
            Show Announcement Bar
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#52525B] mb-1">
              Announcement Copy
            </label>
            <input
              type="text"
              disabled={!canManageContent}
              value={draftHomepage.announcementText}
              onChange={(e) =>
                setDraftHomepage((prev) => ({ ...prev, announcementText: e.target.value }))
              }
              className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#52525B] mb-1">
              Announcement Link
            </label>
            <input
              type="text"
              disabled={!canManageContent}
              value={draftHomepage.announcementHref}
              onChange={(e) =>
                setDraftHomepage((prev) => ({ ...prev, announcementHref: e.target.value }))
              }
              className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
            />
          </div>
        </div>

        <div className="space-y-4">
          {draftHomepage.heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#52525B] mb-1">
                  Slide 0{idx + 1} Eyebrow
                </label>
                <input
                  type="text"
                  disabled={!canManageContent}
                  value={slide.eyebrow}
                  onChange={(e) => handleSlideField(idx, 'eyebrow', e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-white border border-[#E5E1D8] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#52525B] mb-1">
                  Slide 0{idx + 1} CTA Label
                </label>
                <input
                  type="text"
                  disabled={!canManageContent}
                  value={slide.ctaLabel}
                  onChange={(e) => handleSlideField(idx, 'ctaLabel', e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-white border border-[#E5E1D8] text-xs"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold uppercase text-[#52525B] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  disabled={!canManageContent}
                  value={slide.title}
                  onChange={(e) => handleSlideField(idx, 'title', e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-white border border-[#E5E1D8] text-sm font-semibold"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold uppercase text-[#52525B] mb-1">
                  Subtitle
                </label>
                <input
                  type="text"
                  disabled={!canManageContent}
                  value={slide.subtitle}
                  onChange={(e) => handleSlideField(idx, 'subtitle', e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-white border border-[#E5E1D8] text-xs"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={!canManageContent}
          className="inline-flex items-center gap-2 h-10 px-6 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
        >
          {!canManageContent && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>Publish Homepage Updates</span>
        </button>
      </form>

      {/* Editorial Collections */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
            <h3 className="font-display text-xl font-semibold text-[#111113]">
              Editorial Lookbooks ({collections.length})
            </h3>
          </div>
          <button
            type="button"
            disabled={!canManageContent}
            onClick={() => setShowNewCol((v) => !v)}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Lookbook</span>
          </button>
        </div>

        {showNewCol && canManageContent && (
          <form
            onSubmit={handleCreateCollection}
            className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={colTitle}
                onChange={(e) => setColTitle(e.target.value)}
                placeholder="Collection Title"
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
              />
              <input
                type="text"
                value={colEyebrow}
                onChange={(e) => setColEyebrow(e.target.value)}
                placeholder="Eyebrow"
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
              />
              <select
                value={colOccasion}
                onChange={(e) => setColOccasion(e.target.value as OccasionKey)}
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
              >
                <option value="festive">Festive Hosting</option>
                <option value="workday">Workday Reset</option>
                <option value="weekend">Weekend Escape</option>
                <option value="evening">Evening Edit</option>
                <option value="gifting">Thoughtful Gifting</option>
              </select>
              <input
                type="text"
                value={colSubtitle}
                onChange={(e) => setColSubtitle(e.target.value)}
                placeholder="Subtitle"
                className="sm:col-span-3 h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
              />
              <textarea
                rows={2}
                value={colEssay}
                onChange={(e) => setColEssay(e.target.value)}
                placeholder="Editorial essay..."
                className="sm:col-span-3 p-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-5 rounded-full bg-[#111113] text-white text-xs font-semibold cursor-pointer"
            >
              Publish Lookbook
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {collections.map((col) => (
            <div
              key={col.id}
              className="bg-white border border-[#E5E1D8] rounded-2xl p-5 flex items-start justify-between gap-4"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C2410C]">
                  {col.eyebrow}
                </p>
                <h4 className="font-display text-lg font-semibold text-[#111113] mt-1">
                  {col.title}
                </h4>
                <p className="text-xs text-[#52525B] mt-1">{col.subtitle}</p>
                <p className="font-mono text-[11px] text-[#71717A] mt-2">
                  /collections/{col.slug} · {col.productIds.length} objects
                </p>
              </div>
              <button
                type="button"
                disabled={!canManageContent}
                onClick={() => onToggleCollection(col.id)}
                className={`px-3 h-8 rounded-full text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-45 ${
                  col.active
                    ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                    : 'bg-[#F3F1EC] text-[#52525B] border border-[#E5E1D8]'
                }`}
              >
                {col.active ? 'Published' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
