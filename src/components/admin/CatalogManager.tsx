'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Lock, Plus, Search, Trash2 } from 'lucide-react';
import type {
  Brand,
  ChannelId,
  EmployeeAccount,
  Product,
  ProductCategory,
  StockMovement,
} from '../../types/store';
import { formatCurrency, getEffectiveUnitPrice, getProductTotalStock } from '../../lib/pricing';
import { hasPermission } from '../../lib/permissions';

interface CatalogManagerProps {
  products: Product[];
  brands: Brand[];
  stockMovements: StockMovement[];
  activeEmployee: EmployeeAccount;
  onCreateProduct: (product: Product) => void;
  onUpdatePriceAndStock: (
    productId: string,
    variantId: string,
    newPrice: number,
    newStock: number,
    priceDelta?: number
  ) => void;
  onToggleProductActive: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
}

export function CatalogManager({
  products,
  brands,
  stockMovements,
  activeEmployee,
  onCreateProduct,
  onUpdatePriceAndStock,
  onToggleProductActive,
  onDeleteProduct,
}: CatalogManagerProps) {
  const canWriteCatalog = hasPermission(activeEmployee, 'catalog:write');
  const canWritePricing = hasPermission(activeEmployee, 'pricing:write');

  const [query, setQuery] = useState('');
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newBrandId, setNewBrandId] = useState(brands[0]?.id ?? 'brand-apnaezee');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Workspace');
  const [newPrice, setNewPrice] = useState('160');
  const [newStock, setNewStock] = useState('12');
  const [newSku, setNewSku] = useState('AEZ-WRK-09A');
  const [newVariantLabel, setNewVariantLabel] = useState('Brushed Slate');

  const brandNameById = new Map(brands.map((b) => [b.id, b.name]));

  const filtered = products.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const brandName = (brandNameById.get(p.brandId) ?? '').toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      brandName.includes(q) ||
      p.variants.some((v) => v.sku.toLowerCase().includes(q))
    );
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteCatalog || !newName.trim()) return;
    const priceNum = Math.max(1, Number(newPrice) || 100);
    const stockNum = Math.max(0, Math.floor(Number(newStock) || 0));
    const slug = newName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const created: Product = {
      id: `prod-${Date.now()}`,
      slug: slug || `object-${Date.now()}`,
      brandId: newBrandId,
      name: newName.trim(),
      subtitle: newSubtitle.trim() || 'Precision studio hardware',
      category: newCategory,
      price: priceNum,
      svgVisualKey: 'dock',
      editorialNote:
        'Added directly from Store Studio Catalog Manager with real-time storefront and mobile channel sync.',
      materials: ['Machined Aluminum', 'Architectural Composite'],
      dimensions: 'Standard Studio Edition',
      warranty: '2-Year Hardware Warranty',
      statusTag: 'New Release',
      active: true,
      featured: true,
      channels: ['web', 'mobile_api'] as ChannelId[],
      variants: [
        {
          id: `var-${Date.now()}`,
          label: newVariantLabel.trim() || 'Standard Finish',
          swatchHex: '#3B3D42',
          priceDelta: 0,
          stock: stockNum,
          sku: newSku.trim().toUpperCase() || `AEZ-${Date.now().toString().slice(-4)}`,
        },
      ],
    };

    onCreateProduct(created);
    setNewName('');
    setNewSubtitle('');
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#111111]">
            Catalog, Variants &amp; Stock Ledger
          </h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Expand any row to adjust individual variant SKUs and price deltas; stock changes are logged below.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="studio-catalog-search" className="sr-only">
              Search studio catalog
            </label>
            <input
              id="studio-catalog-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter brand, SKU, or title..."
              className="h-[40px] pl-9 pr-3.5 rounded-full bg-white border border-[#D4D2CA] text-xs text-[#111111] placeholder:text-[#71717A] w-52 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <button
            type="button"
            disabled={!canWriteCatalog}
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 h-[40px] rounded-full bg-[#111111] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#71717A] disabled:cursor-not-allowed cursor-pointer"
          >
            {!canWriteCatalog ? (
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Add Object</span>
          </button>
        </div>
      </div>

      {(!canWriteCatalog || !canWritePricing) && (
        <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
          Signed in as <strong className="text-[#111111]">{activeEmployee.name}</strong>:{' '}
          {!canWriteCatalog && 'Catalog editing is restricted. '}
          {!canWritePricing && 'Retail price edits require pricing:write permission.'}
        </div>
      )}

      {showCreateForm && canWriteCatalog && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-4"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
            New Catalog Object
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label htmlFor="new-prod-name" className="block text-xs font-medium text-[#52525B] mb-1">
                Product Title
              </label>
              <input
                id="new-prod-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Atelier Acoustic Stand"
                className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-xs text-[#111111] placeholder:text-[#71717A]"
              />
            </div>
            <div>
              <label htmlFor="new-prod-brand" className="block text-xs font-medium text-[#52525B] mb-1">
                Brand House
              </label>
              <select
                id="new-prod-brand"
                value={newBrandId}
                onChange={(e) => setNewBrandId(e.target.value)}
                className="w-full h-[40px] px-3 rounded-xl border border-[#D4D2CA] text-xs bg-[#F8F7F4] text-[#111111]"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="new-prod-cat" className="block text-xs font-medium text-[#52525B] mb-1">
                Category
              </label>
              <select
                id="new-prod-cat"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                className="w-full h-[40px] px-3 rounded-xl border border-[#D4D2CA] text-xs bg-[#F8F7F4] text-[#111111]"
              >
                <option value="Audio & Tech">Audio &amp; Tech</option>
                <option value="Homeware">Homeware</option>
                <option value="Carry & Travel">Carry &amp; Travel</option>
                <option value="Workspace">Workspace</option>
              </select>
            </div>
            <div>
              <label htmlFor="new-prod-price" className="block text-xs font-medium text-[#52525B] mb-1">
                Retail Price (USD)
              </label>
              <input
                id="new-prod-price"
                type="number"
                min="1"
                step="0.01"
                required
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs text-[#111111]"
              />
            </div>
            <div>
              <label htmlFor="new-prod-subtitle" className="block text-xs font-medium text-[#52525B] mb-1">
                Subtitle
              </label>
              <input
                id="new-prod-subtitle"
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Milled aluminum vertical desk cradle"
                className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-xs text-[#111111] placeholder:text-[#71717A]"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="new-prod-sku" className="block text-xs font-medium text-[#52525B] mb-1">
                  SKU
                </label>
                <input
                  id="new-prod-sku"
                  type="text"
                  required
                  value={newSku}
                  onChange={(e) => setNewSku(e.target.value)}
                  className="w-full h-[40px] px-2.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs uppercase text-[#111111]"
                />
              </div>
              <div>
                <label htmlFor="new-prod-var" className="block text-xs font-medium text-[#52525B] mb-1">
                  Finish
                </label>
                <input
                  id="new-prod-var"
                  type="text"
                  value={newVariantLabel}
                  onChange={(e) => setNewVariantLabel(e.target.value)}
                  className="w-full h-[40px] px-2.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-xs text-[#111111]"
                />
              </div>
              <div>
                <label htmlFor="new-prod-stock" className="block text-xs font-medium text-[#52525B] mb-1">
                  Stock
                </label>
                <input
                  id="new-prod-stock"
                  type="number"
                  min="0"
                  required
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  className="w-full h-[40px] px-2.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs text-[#111111]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              className="px-5 h-[38px] rounded-full bg-[#111111] hover:bg-[#27272A] text-white text-xs font-semibold cursor-pointer"
            >
              Publish Object
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 h-[38px] rounded-full border border-[#D4D2CA] text-xs font-medium text-[#52525B] hover:text-[#111111] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Multi-Variant Inventory Table */}
      <div className="bg-white border border-[#E6E4DD] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4DD] bg-[#F8F7F4] text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                <th className="py-3 px-4">Object &amp; Brand</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Base Price</th>
                <th className="py-3 px-4 text-right">Total Stock</th>
                <th className="py-3 px-4">Visibility</th>
                <th className="py-3 px-4 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3] text-xs">
              {filtered.map((product) => {
                const primaryVariant = product.variants[0];
                const totalStock = getProductTotalStock(product);
                const isExpanded = expandedProductId === product.id;
                const brandName = brandNameById.get(product.brandId) ?? 'ApnaEzee Atelier';

                return (
                  <React.Fragment key={product.id}>
                    <tr className="hover:bg-[#FBFBF9] transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#111111]">{product.name}</p>
                        <p className="text-[11px] text-[#71717A]">
                          {brandName} ·{' '}
                          <span className="font-mono text-[#52525B]">
                            {product.variants.length}{' '}
                            {product.variants.length === 1 ? 'SKU' : 'SKUs'}
                          </span>
                        </p>
                      </td>
                      <td className="py-3 px-4 text-[#52525B] whitespace-nowrap">
                        {product.category}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {canWritePricing && primaryVariant ? (
                          <input
                            type="number"
                            aria-label={`Edit price for ${product.name}`}
                            min="1"
                            step="1"
                            value={product.price}
                            onChange={(e) =>
                              onUpdatePriceAndStock(
                                product.id,
                                primaryVariant.id,
                                Math.max(1, Number(e.target.value) || 1),
                                primaryVariant.stock
                              )
                            }
                            className="w-24 h-8 px-2 text-right font-mono tabular-nums rounded-lg border border-[#D4D2CA] bg-[#F8F7F4] text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                          />
                        ) : (
                          <span className="font-mono tabular-nums text-[#111111]">
                            {formatCurrency(product.price)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#111111]">
                        {totalStock} units
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={!canWriteCatalog}
                          onClick={() => onToggleProductActive(product.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer disabled:opacity-50 ${
                            product.active
                              ? 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                              : 'bg-[#F4F3EF] text-[#52525B] border border-[#E6E4DD]'
                          }`}
                        >
                          {product.active ? 'Live' : 'Hidden'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedProductId(isExpanded ? null : product.id)
                            }
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#D4D2CA] bg-white text-[11px] font-medium text-[#111111] hover:border-[#111111] cursor-pointer"
                          >
                            <span>Variants</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={!canWriteCatalog}
                            onClick={() => onDeleteProduct(product.id)}
                            aria-label={`Archive ${product.name}`}
                            className="p-1.5 rounded-lg text-[#71717A] hover:text-[#DC2626] disabled:opacity-35 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#F8F7F4]">
                        <td colSpan={6} className="px-4 py-3 border-t border-[#E6E4DD]">
                          <div className="space-y-2">
                            {product.variants.map((variant) => (
                              <div
                                key={variant.id}
                                className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-xl bg-white border border-[#E6E4DD]"
                              >
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                                    style={{ backgroundColor: variant.swatchHex }}
                                  />
                                  <span className="font-medium text-[#111111]">
                                    {variant.label}
                                  </span>
                                  <span className="font-mono text-[11px] text-[#71717A]">
                                    {variant.sku}
                                  </span>
                                </div>

                                <div className="flex items-center gap-4">
                                  <span className="font-mono text-xs text-[#52525B] tabular-nums">
                                    Unit: {formatCurrency(getEffectiveUnitPrice(product, variant))}
                                  </span>
                                  <label className="flex items-center gap-1.5 text-[11px] text-[#52525B]">
                                    <span>Stock:</span>
                                    <input
                                      type="number"
                                      min="0"
                                      disabled={!canWriteCatalog}
                                      aria-label={`Edit stock for ${product.name} ${variant.label}`}
                                      value={variant.stock}
                                      onChange={(e) =>
                                        onUpdatePriceAndStock(
                                          product.id,
                                          variant.id,
                                          product.price,
                                          Math.max(0, Math.floor(Number(e.target.value) || 0)),
                                          variant.priceDelta
                                        )
                                      }
                                      className="w-20 h-7 px-2 text-right font-mono tabular-nums rounded-lg border border-[#D4D2CA] bg-[#F8F7F4] text-[#111111] disabled:opacity-50"
                                    />
                                  </label>
                                </div>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Movement Ledger */}
      <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5">
        <h3 className="font-display text-sm font-semibold text-[#111111]">
          Recent Inventory Movements ({stockMovements.length})
        </h3>
        <div className="mt-3 divide-y divide-[#ECEAE3] text-xs">
          {stockMovements.slice(0, 6).map((mov) => (
            <div
              key={mov.id}
              className="py-2.5 flex flex-wrap items-center justify-between gap-2"
            >
              <div>
                <span className="font-mono font-semibold text-[#111111]">{mov.sku}</span>
                <span className="mx-1.5 text-[#71717A]">·</span>
                <span className="text-[#52525B]">{mov.note}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-[#71717A]">{mov.actorName}</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    mov.delta >= 0 ? 'text-[#15803D]' : 'text-[#B45309]'
                  }`}
                >
                  {mov.delta >= 0 ? `+${mov.delta}` : mov.delta} ({mov.reason})
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
