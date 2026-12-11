import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Edit3, Trash2, Layers, Package } from 'lucide-react';
import {
  useAdminInventory,
  useAdminPackages,
  useDeleteInventoryItem,
  useSaveInventoryItem,
  useSavePackage,
} from '@/hooks/useAdmin';
import { useUIStore } from '@/store/useUIStore';
import { formatCurrency, loc } from '@/lib/format';
import type { EventPackage, InventoryItem } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { cn } from '@/lib/utils';

export const InventoryManager: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { pushToast } = useUIStore();

  const [subTab, setSubTab] = useState<'items' | 'packages'>('items');
  const { data: invData, isLoading: loadingInv } = useAdminInventory();
  const { data: packages = [], isLoading: loadingPkg } = useAdminPackages();
  const saveItem = useSaveInventoryItem();
  const deleteItem = useDeleteInventoryItem();
  const savePackage = useSavePackage();

  // Item modal state
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemForm, setItemForm] = useState({
    sku: '',
    categoryId: '',
    nameEn: '',
    nameFr: '',
    descriptionEn: '',
    descriptionFr: '',
    pricePerDay: 100,
    securityDeposit: 40,
    replacementValue: 1000,
    totalQuantity: 10,
    maintenanceQuantity: 0,
    imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85',
    isActive: true,
  });

  // Package modal state
  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgForm, setPkgForm] = useState<{
    slug: string;
    nameEn: string;
    nameFr: string;
    taglineEn: string;
    taglineFr: string;
    descriptionEn: string;
    descriptionFr: string;
    basePrice: number;
    recommendedGuests: number;
    imageUrl: string;
    hoverImageUrl: string;
    isActive: boolean;
    items: Array<{ inventoryItemId: string; quantity: number }>;
  }>({
    slug: '',
    nameEn: '',
    nameFr: '',
    taglineEn: '',
    taglineFr: '',
    descriptionEn: '',
    descriptionFr: '',
    basePrice: 5000,
    recommendedGuests: 100,
    imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=85',
    hoverImageUrl: '',
    isActive: true,
    items: [],
  });

  const items = invData?.items || [];
  const categories = invData?.categories || [];

  const openNewItem = () => {
    setEditingItemId(null);
    setItemForm({
      sku: `ME-NEW-${Math.floor(100 + Math.random() * 900)}`,
      categoryId: categories[0]?.id || '',
      nameEn: '',
      nameFr: '',
      descriptionEn: '',
      descriptionFr: '',
      pricePerDay: 150,
      securityDeposit: 50,
      replacementValue: 1500,
      totalQuantity: 12,
      maintenanceQuantity: 0,
      imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
      isActive: true,
    });
    setItemModalOpen(true);
  };

  const openEditItem = (item: InventoryItem) => {
    setEditingItemId(item.id);
    setItemForm({
      sku: item.sku,
      categoryId: item.categoryId,
      nameEn: item.nameEn,
      nameFr: item.nameFr,
      descriptionEn: item.descriptionEn,
      descriptionFr: item.descriptionFr,
      pricePerDay: item.pricePerDay,
      securityDeposit: item.securityDeposit,
      replacementValue: item.replacementValue,
      totalQuantity: item.totalQuantity,
      maintenanceQuantity: item.maintenanceQuantity,
      imageUrl: item.imageUrl,
      isActive: item.isActive,
    });
    setItemModalOpen(true);
  };

  const handleSubmitItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveItem.mutateAsync({
        id: editingItemId || undefined,
        payload: {
          ...itemForm,
          pricePerDay: Number(itemForm.pricePerDay),
          securityDeposit: Number(itemForm.securityDeposit),
          replacementValue: Number(itemForm.replacementValue),
          totalQuantity: Number(itemForm.totalQuantity),
          maintenanceQuantity: Number(itemForm.maintenanceQuantity),
        },
      });
      pushToast(t('dashboard.savedSuccess'), 'success');
      setItemModalOpen(false);
    } catch {
      pushToast(t('common.error'), 'error');
    }
  };

  const openNewPkg = () => {
    setEditingPkgId(null);
    setPkgForm({
      slug: `curated-collection-${Date.now().toString().slice(-4)}`,
      nameEn: '',
      nameFr: '',
      taglineEn: '',
      taglineFr: '',
      descriptionEn: '',
      descriptionFr: '',
      basePrice: 5500,
      recommendedGuests: 100,
      imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=85',
      hoverImageUrl: '',
      isActive: true,
      items: items[0] ? [{ inventoryItemId: items[0].id, quantity: 1 }] : [],
    });
    setPkgModalOpen(true);
  };

  const openEditPkg = (pkg: EventPackage) => {
    setEditingPkgId(pkg.id);
    setPkgForm({
      slug: pkg.slug,
      nameEn: pkg.nameEn,
      nameFr: pkg.nameFr,
      taglineEn: pkg.taglineEn,
      taglineFr: pkg.taglineFr,
      descriptionEn: pkg.descriptionEn,
      descriptionFr: pkg.descriptionFr,
      basePrice: pkg.basePrice,
      recommendedGuests: pkg.recommendedGuests,
      imageUrl: pkg.imageUrl,
      hoverImageUrl: pkg.hoverImageUrl || '',
      isActive: pkg.isActive,
      items: pkg.items.map((pi) => ({
        inventoryItemId: pi.inventoryItemId,
        quantity: pi.quantity,
      })),
    });
    setPkgModalOpen(true);
  };

  const handleSubmitPkg = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await savePackage.mutateAsync({
        id: editingPkgId || undefined,
        payload: {
          ...pkgForm,
          basePrice: Number(pkgForm.basePrice),
          recommendedGuests: Number(pkgForm.recommendedGuests),
          hoverImageUrl: pkgForm.hoverImageUrl.trim() || null,
          items: pkgForm.items.map((l) => ({
            inventoryItemId: l.inventoryItemId,
            quantity: Number(l.quantity),
          })),
        },
      });
      pushToast(t('dashboard.savedSuccess'), 'success');
      setPkgModalOpen(false);
    } catch {
      pushToast(t('common.error'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl glass-panel p-1 gap-1">
          <button
            onClick={() => setSubTab('items')}
            className={cn(
              'inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all',
              subTab === 'items'
                ? 'bg-gold-gradient text-obsidian'
                : 'text-ink-muted hover:text-ink'
            )}
          >
            <Package className="h-3.5 w-3.5" />
            {t('admin.inventory.itemsTab')} ({items.length})
          </button>
          <button
            onClick={() => setSubTab('packages')}
            className={cn(
              'inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all',
              subTab === 'packages'
                ? 'bg-gold-gradient text-obsidian'
                : 'text-ink-muted hover:text-ink'
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            {t('admin.inventory.packagesTab')} ({packages.length})
          </button>
        </div>

        <MagneticButton size="sm" onClick={subTab === 'items' ? openNewItem : openNewPkg}>
          <Plus className="h-4 w-4" />
          {subTab === 'items' ? t('admin.inventory.addItem') : t('admin.inventory.addPackage')}
        </MagneticButton>
      </div>

      {subTab === 'items' ? (
        <div className="glass-strong rounded-2xl overflow-x-auto border border-black/10 dark:border-white/10">
          {loadingInv ? (
            <div className="p-10 text-center text-sm text-ink-muted">{t('common.loading')}</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-black/10 dark:border-white/10 text-left text-xs uppercase tracking-wider text-ink-subtle">
                  <th className="py-3.5 px-4">{t('admin.inventory.sku')}</th>
                  <th className="py-3.5 px-4">Item (EN / FR)</th>
                  <th className="py-3.5 px-4">{t('admin.inventory.category')}</th>
                  <th className="py-3.5 px-4 text-right">{t('admin.inventory.dailyRate')}</th>
                  <th className="py-3.5 px-4 text-center">{t('admin.inventory.stock')}</th>
                  <th className="py-3.5 px-4 text-center">{t('admin.inventory.maintenance')}</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/5">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-black/5 dark:hover:bg-white/5">
                    <td className="py-3 px-4 font-mono text-xs text-champagne-500 dark:text-champagne-300">
                      {item.sku}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.nameEn}
                          className="h-10 w-10 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-ink truncate">{item.nameEn}</p>
                          <p className="text-xs text-ink-muted truncate">{item.nameFr}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-ink-muted">
                      {item.category ? loc(item.category, 'name', lang) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-ink">
                      {formatCurrency(item.pricePerDay, lang)}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-ink">
                      {item.totalQuantity}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-amber-400">
                      {item.maintenanceQuantity}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEditItem(item)}
                          className="p-2 rounded-lg glass-panel hover:text-champagne-400"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={async () => {
                            await deleteItem.mutateAsync(item.id);
                            pushToast(t('admin.inventory.archive'), 'info');
                          }}
                          className="p-2 rounded-lg glass-panel hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {loadingPkg ? (
            <div className="h-48 rounded-2xl glass-panel animate-pulse" />
          ) : (
            packages.map((pkg) => (
              <div
                key={pkg.id}
                className="glass-strong rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 flex flex-col"
              >
                <div className="relative h-40">
                  <img
                    src={pkg.imageUrl}
                    alt={loc(pkg, 'name', lang)}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/30 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <h4 className="font-serif text-2xl font-semibold">{loc(pkg, 'name', lang)}</h4>
                      <p className="text-xs text-white/75">
                        {pkg.recommendedGuests} {t('common.guests')} · {pkg.items.length} SKU
                      </p>
                    </div>
                    <span className="font-serif text-2xl font-bold text-champagne-300">
                      {formatCurrency(pkg.basePrice, lang)}
                    </span>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {pkg.items.map((pi) => (
                      <span
                        key={pi.id}
                        className="rounded-lg bg-black/5 dark:bg-white/5 px-2.5 py-1 text-[11px] text-ink-muted"
                      >
                        {pi.quantity}× {loc(pi.inventoryItem, 'name', lang)}
                      </span>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <MagneticButton variant="glass" size="sm" onClick={() => openEditPkg(pkg)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      {t('admin.inventory.editPackage')}
                    </MagneticButton>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Item CRUD Modal */}
      <Modal
        open={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        title={editingItemId ? t('admin.inventory.editItem') : t('admin.inventory.addItem')}
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmitItem} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.sku')}
              </label>
              <input
                value={itemForm.sku}
                onChange={(e) => setItemForm({ ...itemForm, sku: e.target.value })}
                required
                className="luxury-input font-mono"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.category')}
              </label>
              <select
                value={itemForm.categoryId}
                onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
                className="luxury-input"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-charcoal text-white">
                    {loc(c, 'name', lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.nameEn')}
              </label>
              <input
                value={itemForm.nameEn}
                onChange={(e) => setItemForm({ ...itemForm, nameEn: e.target.value })}
                required
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.nameFr')}
              </label>
              <input
                value={itemForm.nameFr}
                onChange={(e) => setItemForm({ ...itemForm, nameFr: e.target.value })}
                required
                className="luxury-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.descEn')}
              </label>
              <textarea
                rows={2}
                value={itemForm.descriptionEn}
                onChange={(e) => setItemForm({ ...itemForm, descriptionEn: e.target.value })}
                required
                className="luxury-input resize-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.descFr')}
              </label>
              <textarea
                rows={2}
                value={itemForm.descriptionFr}
                onChange={(e) => setItemForm({ ...itemForm, descriptionFr: e.target.value })}
                required
                className="luxury-input resize-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.dailyRate')}
              </label>
              <input
                type="number"
                value={itemForm.pricePerDay}
                onChange={(e) => setItemForm({ ...itemForm, pricePerDay: Number(e.target.value) })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.deposit')}
              </label>
              <input
                type="number"
                value={itemForm.securityDeposit}
                onChange={(e) =>
                  setItemForm({ ...itemForm, securityDeposit: Number(e.target.value) })
                }
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.replacement')}
              </label>
              <input
                type="number"
                value={itemForm.replacementValue}
                onChange={(e) =>
                  setItemForm({ ...itemForm, replacementValue: Number(e.target.value) })
                }
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.stock')}
              </label>
              <input
                type="number"
                value={itemForm.totalQuantity}
                onChange={(e) =>
                  setItemForm({ ...itemForm, totalQuantity: Number(e.target.value) })
                }
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.maintenance')}
              </label>
              <input
                type="number"
                value={itemForm.maintenanceQuantity}
                onChange={(e) =>
                  setItemForm({ ...itemForm, maintenanceQuantity: Number(e.target.value) })
                }
                className="luxury-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
              {t('admin.inventory.imageUrl')}
            </label>
            <input
              type="url"
              value={itemForm.imageUrl}
              onChange={(e) => setItemForm({ ...itemForm, imageUrl: e.target.value })}
              required
              className="luxury-input"
            />
          </div>

          <div className="pt-3 flex justify-end gap-3">
            <MagneticButton variant="glass" type="button" onClick={() => setItemModalOpen(false)}>
              {t('common.cancel')}
            </MagneticButton>
            <MagneticButton type="submit" disabled={saveItem.isPending}>
              {t('admin.inventory.save')}
            </MagneticButton>
          </div>
        </form>
      </Modal>

      {/* Package CRUD Modal */}
      <Modal
        open={pkgModalOpen}
        onClose={() => setPkgModalOpen(false)}
        title={editingPkgId ? t('admin.inventory.editPackage') : t('admin.inventory.addPackage')}
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmitPkg} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.nameEn')}
              </label>
              <input
                value={pkgForm.nameEn}
                onChange={(e) => setPkgForm({ ...pkgForm, nameEn: e.target.value })}
                required
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.nameFr')}
              </label>
              <input
                value={pkgForm.nameFr}
                onChange={(e) => setPkgForm({ ...pkgForm, nameFr: e.target.value })}
                required
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.taglineEn')}
              </label>
              <input
                value={pkgForm.taglineEn}
                onChange={(e) => setPkgForm({ ...pkgForm, taglineEn: e.target.value })}
                required
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.taglineFr')}
              </label>
              <input
                value={pkgForm.taglineFr}
                onChange={(e) => setPkgForm({ ...pkgForm, taglineFr: e.target.value })}
                required
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.descEn')}
              </label>
              <textarea
                rows={2}
                value={pkgForm.descriptionEn}
                onChange={(e) => setPkgForm({ ...pkgForm, descriptionEn: e.target.value })}
                required
                className="luxury-input resize-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.descFr')}
              </label>
              <textarea
                rows={2}
                value={pkgForm.descriptionFr}
                onChange={(e) => setPkgForm({ ...pkgForm, descriptionFr: e.target.value })}
                required
                className="luxury-input resize-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.basePrice')}
              </label>
              <input
                type="number"
                value={pkgForm.basePrice}
                onChange={(e) => setPkgForm({ ...pkgForm, basePrice: Number(e.target.value) })}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.recommendedGuests')}
              </label>
              <input
                type="number"
                value={pkgForm.recommendedGuests}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, recommendedGuests: Number(e.target.value) })
                }
                className="luxury-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.imageUrl')}
              </label>
              <input
                type="url"
                value={pkgForm.imageUrl}
                onChange={(e) => setPkgForm({ ...pkgForm, imageUrl: e.target.value })}
                required
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('admin.inventory.hoverImageUrl')}
              </label>
              <input
                type="url"
                value={pkgForm.hoverImageUrl}
                onChange={(e) => setPkgForm({ ...pkgForm, hoverImageUrl: e.target.value })}
                className="luxury-input"
              />
            </div>
          </div>

          {/* Included Items */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs uppercase tracking-wider text-ink-muted">
                {t('admin.inventory.includedItems')}
              </label>
              <button
                type="button"
                onClick={() =>
                  items[0] &&
                  setPkgForm({
                    ...pkgForm,
                    items: [...pkgForm.items, { inventoryItemId: items[0].id, quantity: 1 }],
                  })
                }
                className="text-xs font-semibold text-champagne-400 hover:underline"
              >
                + {t('admin.inventory.addLine')}
              </button>
            </div>
            {pkgForm.items.map((line, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  value={line.inventoryItemId}
                  onChange={(e) => {
                    const next = [...pkgForm.items];
                    next[idx] = { ...next[idx], inventoryItemId: e.target.value };
                    setPkgForm({ ...pkgForm, items: next });
                  }}
                  className="luxury-input flex-1"
                >
                  {items.map((it) => (
                    <option key={it.id} value={it.id} className="bg-charcoal text-white">
                      {loc(it, 'name', lang)}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={line.quantity}
                  onChange={(e) => {
                    const next = [...pkgForm.items];
                    next[idx] = { ...next[idx], quantity: Math.max(1, Number(e.target.value)) };
                    setPkgForm({ ...pkgForm, items: next });
                  }}
                  className="luxury-input w-20 text-center"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPkgForm({
                      ...pkgForm,
                      items: pkgForm.items.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 text-ink-subtle hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 flex justify-end gap-3">
            <MagneticButton variant="glass" type="button" onClick={() => setPkgModalOpen(false)}>
              {t('common.cancel')}
            </MagneticButton>
            <MagneticButton type="submit" disabled={savePackage.isPending}>
              {t('admin.inventory.save')}
            </MagneticButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
