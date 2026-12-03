'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Lock, Plus, Search, Trash2 } from 'lucide-react';
import type {
  Brand,
  ChannelId,
  DepartmentConfig,
  EmployeeAccount,
  Product,
  ProductCategory,
  StockMovement,
} from '../../types/store';
import { formatINR, getEffectiveUnitPrice, getProductTotalStock } from '../../lib/pricing';
import { hasPermission } from '../../lib/permissions';

interface CatalogManagerProps {
  products: Product[];
  brands: Brand[];
  departments: DepartmentConfig[];
  stockMovements: StockMovement[];
  activeEmployee: EmployeeAccount;
  onCreateProduct: (product: Omit<Product, 'id'>) => void;
  onUpdatePriceAndStock: (
    productId: string,
    variantId: string,
    newPrice: number,
    newStock: number
  ) => void;
  onToggleProductActive: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
}

export function CatalogManager({
  products,
  brands,
  departments,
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
  const [newDepartmentSlug, setNewDepartmentSlug] = useState(
    departments[0]?.slug ?? 'workspace-stationery'
  );
  const [newPrice, setNewPrice] = useState('4990');
  const [newStock, setNewStock] = useState('12');
  const [newSku, setNewSku] = useState('AEZ-NEW-01A');
  const [newVariantLabel, setNewVariantLabel] = useState('Obsidian Studio');

  const brandNameById = new Map(brands.map((b) => [b.id, b.name]));

  const filtered = products.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const brandName = (brandNameById.get(p.brandId) ?? '').toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.subcategory.toLowerCase().includes(q) ||
      brandName.includes(q) ||
      p.variants.some((v) => v.sku.toLowerCase().includes(q))
    );
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteCatalog || !newName.trim()) return;
    const priceNum = Math.max(100, Math.round(Number(newPrice) || 2990));
    const stockNum = Math.max(0, Math.floor(Number(newStock) || 0));
    const slug = newName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const selectedDept =
      departments.find((d) => d.slug === newDepartmentSlug) ?? departments[0];

    const created: Omit<Product, 'id'> = {
      slug: slug || `object-${Date.now()}`,
      brandId: newBrandId,
      name: newName.trim(),
      subtitle: newSubtitle.trim() || 'Precision studio release',
      category: (selectedDept?.category ?? 'Workspace') as ProductCategory,
      departmentSlug: selectedDept?.slug ?? 'workspace-stationery',
      subcategory: selectedDept?.subcategories[0] ?? 'Desk Organizers & Writing',
      price: priceNum,
      svgVisualKey: 'dock',
      editorialNote:
        'Added from Store Studio Catalog Manager with real-time storefront and mobile channel sync.',
      materials: ['Natural Fiber', 'Machined Metal'],
      dimensions: 'Standard Studio Edition',
      warranty: '2-Year Studio Warranty',
      statusTag: 'New Release',
      newArrival: true,
      active: true,
      featured: true,
      channels: ['web', 'mobile_api'] as ChannelId[],
      variants: [
        {
          id: `var-${Date.now()}`,
          label: newVariantLabel.trim() || 'Standard Finish',
          colorName: newVariantLabel.trim() || 'Obsidian',
          swatchHex: '#1F2124',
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
          <h2 className="font-display text-2xl font-semibold text-[#111113]">
            Catalog, Variants &amp; Stock Ledger
          </h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Update INR pricing, manage SKU variant inventory, and review audited stock movements.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter brand, SKU, or title..."
              className="h-10 pl-9 pr-3.5 rounded-full bg-white border border-[#E5E1D8] text-xs w-52"
            />
          </div>

          <button
            type="button"
            disabled={!canWriteCatalog}
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#111113] text-white text-xs font-semibold whitespace-nowrap shrink-0 disabled:bg-[#E4E4E7] disabled:text-[#71717A] cursor-pointer"
          >
            {!canWriteCatalog ? (
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {showCreateForm && canWriteCatalog && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-4"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C2410C]">
            New Catalog Object
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1">Product Title</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Vastra Linen Jacket"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1">Brand House</label>
              <select
                value={newBrandId}
                onChange={(e) => setNewBrandId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E5E1D8] text-xs bg-[#FAF9F6]"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1">Department</label>
              <select
                value={newDepartmentSlug}
                onChange={(e) =>
                  setNewDepartmentSlug(e.target.value as DepartmentConfig['slug'])
                }
                className="w-full h-10 px-3 rounded-lg border border-[#E5E1D8] text-xs bg-[#FAF9F6]"
              >
                {departments.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1">
                Retail Price (INR ₹)
              </label>
              <input
                type="number"
                min="100"
                required
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1">Subtitle</label>
              <input
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Handloom woven overshirt"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                placeholder="SKU"
                className="h-10 px-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs uppercase"
              />
              <input
                type="text"
                value={newVariantLabel}
                onChange={(e) => setNewVariantLabel(e.target.value)}
                placeholder="Variant"
                className="h-10 px-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
              />
              <input
                type="number"
                min="0"
                required
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                placeholder="Stock"
                className="h-10 px-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              className="px-5 h-9 rounded-full bg-[#111113] text-white text-xs font-semibold cursor-pointer"
            >
              Publish Product
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 h-9 rounded-full border border-[#E5E1D8] text-xs font-medium text-[#52525B] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E1D8] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                <th className="py-3 px-4">Object &amp; Brand</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4 text-right">Base INR</th>
                <th className="py-3 px-4 text-right">Total Stock</th>
                <th className="py-3 px-4">Visibility</th>
                <th className="py-3 px-4 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F1EC] text-xs">
              {filtered.map((product) => {
                const primaryVariant = product.variants[0];
                const totalStock = getProductTotalStock(product);
                const isExpanded = expandedProductId === product.id;
                const brandName = brandNameById.get(product.brandId) ?? 'ApnaEzee Atelier';

                return (
                  <React.Fragment key={product.id}>
                    <tr className="hover:bg-[#FAF9F6]/60">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#111113]">{product.name}</p>
                        <p className="text-[11px] text-[#71717A]">
                          {brandName} · <span className="font-mono">{product.variants.length} SKUs</span>
                        </p>
                      </td>
                      <td className="py-3 px-4 text-[#52525B] whitespace-nowrap">
                        {product.category} · {product.subcategory}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {canWritePricing && primaryVariant ? (
                          <input
                            type="number"
                            min="100"
                            step="50"
                            value={product.price}
                            onChange={(e) =>
                              onUpdatePriceAndStock(
                                product.id,
                                primaryVariant.id,
                                Math.max(100, Number(e.target.value) || 100),
                                primaryVariant.stock
                              )
                            }
                            className="w-24 h-8 px-2 text-right font-mono tabular-nums rounded-lg border border-[#E5E1D8] bg-[#FAF9F6]"
                          />
                        ) : (
                          <span className="font-mono tabular-nums">{formatINR(product.price)}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                        {totalStock} units
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          disabled={!canWriteCatalog}
                          onClick={() => onToggleProductActive(product.id)}
                          className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer disabled:opacity-50 ${
                            product.active
                              ? 'bg-[#ECFDF5] text-[#047857]'
                              : 'bg-[#F3F1EC] text-[#52525B]'
                          }`}
                        >
                          {product.active ? 'Live' : 'Hidden'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setExpandedProductId(isExpanded ? null : product.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#E5E1D8] bg-white text-[11px] font-medium cursor-pointer"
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
                            aria-label={`Delete ${product.name}`}
                            className="p-1.5 rounded-lg text-[#71717A] hover:text-[#BE123C] disabled:opacity-35 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#FAF9F6]">
                        <td colSpan={6} className="px-4 py-3 border-t border-[#E5E1D8]">
                          <div className="space-y-2">
                            {product.variants.map((variant) => (
                              <div
                                key={variant.id}
                                className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-xl bg-white border border-[#E5E1D8]"
                              >
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                                    style={{ backgroundColor: variant.swatchHex }}
                                  />
                                  <span className="font-medium text-[#111113]">{variant.label}</span>
                                  <span className="font-mono text-[11px] text-[#71717A]">{variant.sku}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                  <span className="font-mono text-xs text-[#52525B] tabular-nums">
                                    {formatINR(getEffectiveUnitPrice(product, variant))}
                                  </span>
                                  <label className="flex items-center gap-1.5 text-[11px]">
                                    <span>Stock:</span>
                                    <input
                                      type="number"
                                      min="0"
                                      disabled={!canWriteCatalog}
                                      value={variant.stock}
                                      onChange={(e) =>
                                        onUpdatePriceAndStock(
                                          product.id,
                                          variant.id,
                                          product.price,
                                          Math.max(0, Math.floor(Number(e.target.value) || 0))
                                        )
                                      }
                                      className="w-20 h-7 px-2 text-right font-mono tabular-nums rounded-lg border border-[#E5E1D8] bg-[#FAF9F6]"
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

      <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5">
        <h3 className="font-display text-base font-semibold text-[#111113]">
          Recent Inventory Movements ({stockMovements.length})
        </h3>
        <div className="mt-3 divide-y divide-[#F3F1EC] text-xs">
          {stockMovements.slice(0, 8).map((mov) => (
            <div key={mov.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono font-semibold text-[#111113]">{mov.sku}</span> ·{' '}
                <span className="text-[#52525B]">{mov.note}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-[#71717A]">{mov.actorName}</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    mov.delta >= 0 ? 'text-[#047857]' : 'text-[#C2410C]'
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
