'use client';

import React, { useState } from 'react';
import { Lock, Plus, Search, Trash2 } from 'lucide-react';
import type { ChannelId, EmployeeAccount, Product, ProductCategory } from '../../types/store';
import { formatCurrency, getProductTotalStock } from '../../lib/pricing';
import { hasPermission } from '../../lib/permissions';

interface CatalogManagerProps {
  products: Product[];
  activeEmployee: EmployeeAccount;
  onCreateProduct: (product: Product) => void;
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
  activeEmployee,
  onCreateProduct,
  onUpdatePriceAndStock,
  onToggleProductActive,
  onDeleteProduct,
}: CatalogManagerProps) {
  const canWriteCatalog = hasPermission(activeEmployee, 'catalog:write');
  const canWritePricing = hasPermission(activeEmployee, 'pricing:write');

  const [query, setQuery] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Workspace');
  const [newPrice, setNewPrice] = useState('160');
  const [newStock, setNewStock] = useState('12');
  const [newSku, setNewSku] = useState('AEZ-WRK-09A');
  const [newVariantLabel, setNewVariantLabel] = useState('Brushed Slate');

  const filtered = products.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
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
          <h2 className="font-display text-xl font-semibold text-[#111110]">
            Catalog &amp; Pricing Control
          </h2>
          <p className="text-xs text-[#575652] mt-0.5">
            Changes sync immediately to the live customer storefront.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#6E6D68] absolute left-3 top-1/2 -translate-y-1/2"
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
              placeholder="Filter SKU or title..."
              className="h-[40px] pl-9 pr-3 rounded-lg bg-white border border-[#D8D8D2] text-xs w-48 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <button
            type="button"
            disabled={!canWriteCatalog}
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 h-[40px] rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#1E40AF] disabled:bg-[#B5B5AE] disabled:cursor-not-allowed cursor-pointer"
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
        <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E6DFCE] text-xs text-[#575652]">
          Signed in as <strong className="text-[#111110]">{activeEmployee.name}</strong>:{' '}
          {!canWriteCatalog && 'Catalog editing is restricted. '}
          {!canWritePricing && 'Retail price edits require pricing:write permission.'}
        </div>
      )}

      {showCreateForm && canWriteCatalog && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#E3E3DE] rounded-xl p-5 space-y-4"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6D68]">
            New Catalog Object
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label htmlFor="new-prod-name" className="block text-xs font-medium mb-1">
                Product Title
              </label>
              <input
                id="new-prod-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Atelier Acoustic Stand"
                className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] text-xs"
              />
            </div>
            <div>
              <label htmlFor="new-prod-cat" className="block text-xs font-medium mb-1">
                Category
              </label>
              <select
                id="new-prod-cat"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] text-xs bg-white"
              >
                <option value="Audio & Tech">Audio &amp; Tech</option>
                <option value="Homeware">Homeware</option>
                <option value="Carry & Travel">Carry &amp; Travel</option>
                <option value="Workspace">Workspace</option>
              </select>
            </div>
            <div>
              <label htmlFor="new-prod-price" className="block text-xs font-medium mb-1">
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
                className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] font-mono text-xs"
              />
            </div>
            <div>
              <label htmlFor="new-prod-subtitle" className="block text-xs font-medium mb-1">
                Subtitle
              </label>
              <input
                id="new-prod-subtitle"
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Milled aluminum vertical desk cradle"
                className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] text-xs"
              />
            </div>
            <div>
              <label htmlFor="new-prod-sku" className="block text-xs font-medium mb-1">
                Primary SKU
              </label>
              <input
                id="new-prod-sku"
                type="text"
                required
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] font-mono text-xs uppercase"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="new-prod-var" className="block text-xs font-medium mb-1">
                  Finish
                </label>
                <input
                  id="new-prod-var"
                  type="text"
                  value={newVariantLabel}
                  onChange={(e) => setNewVariantLabel(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] text-xs"
                />
              </div>
              <div>
                <label htmlFor="new-prod-stock" className="block text-xs font-medium mb-1">
                  Initial Stock
                </label>
                <input
                  id="new-prod-stock"
                  type="number"
                  min="0"
                  required
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] font-mono text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              className="px-4 h-[38px] rounded-lg bg-[#111110] text-white text-xs font-semibold cursor-pointer"
            >
              Publish Object
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 h-[38px] rounded-lg border border-[#D8D8D2] text-xs font-medium text-[#575652] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* High-Density Inventory Table */}
      <div className="bg-white border border-[#E3E3DE] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E3E3DE] bg-[#F8F8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6E6D68]">
                <th className="py-3 px-4">Object &amp; SKU</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Retail Price</th>
                <th className="py-3 px-4 text-right">Stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFEA] text-xs">
              {filtered.map((product) => {
                const primaryVariant = product.variants[0];
                const totalStock = getProductTotalStock(product);
                return (
                  <tr key={product.id} className="hover:bg-[#FAF9F7]">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#111110]">{product.name}</p>
                      <p className="font-mono text-[11px] text-[#6E6D68]">
                        {primaryVariant?.sku} · {product.variants.length}{' '}
                        {product.variants.length === 1 ? 'variant' : 'variants'}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-[#575652] whitespace-nowrap">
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
                          className="w-24 h-8 px-2 text-right font-mono tabular-nums rounded-md border border-[#D8D8D2] bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        />
                      ) : (
                        <span className="font-mono tabular-nums text-[#111110]">
                          {formatCurrency(product.price)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {canWriteCatalog && primaryVariant ? (
                        <input
                          type="number"
                          aria-label={`Edit primary variant stock for ${product.name}`}
                          min="0"
                          value={primaryVariant.stock}
                          onChange={(e) =>
                            onUpdatePriceAndStock(
                              product.id,
                              primaryVariant.id,
                              product.price,
                              Math.max(0, Math.floor(Number(e.target.value) || 0))
                            )
                          }
                          className="w-20 h-8 px-2 text-right font-mono tabular-nums rounded-md border border-[#D8D8D2] bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        />
                      ) : (
                        <span className="font-mono tabular-nums text-[#111110]">
                          {totalStock}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={!canWriteCatalog}
                        onClick={() => onToggleProductActive(product.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer disabled:opacity-50 ${
                          product.active
                            ? 'bg-[#EEFDF3] text-[#15803D]'
                            : 'bg-[#F2F2EE] text-[#6E6D68]'
                        }`}
                      >
                        {product.active ? 'Live' : 'Hidden'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={!canWriteCatalog}
                        onClick={() => onDeleteProduct(product.id)}
                        aria-label={`Archive ${product.name}`}
                        className="p-1.5 rounded-md text-[#86857F] hover:text-[#DC2626] disabled:opacity-35 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
