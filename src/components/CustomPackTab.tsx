import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Package, Plus, RefreshCw, ShoppingBag, X } from 'lucide-react';
import type { AccessoryItem, PriceSortOrder } from '../types/store';
import {
  getDirection,
  getTranslations,
  localizeItem,
  type Language,
} from '../utils/i18n';
import {
  CUSTOM_PACK_PRICE,
  CUSTOM_PACK_SIZE,
  formatCurrency,
  getIndividualStoreItems,
  itemBelongsToDivision,
  normalizeCustomPackQty,
  sortStoreItems,
  togglePackSelection,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

type DivisionFilter = 'all' | 'men' | 'women' | 'pochettes';

interface CustomPackTabProps {
  allItems: AccessoryItem[];
  loading: boolean;
  error: string | null;
  lang: Language;
  searchQuery: string;
  priceSort: PriceSortOrder;
  onRetry: () => void;
  onClearSearch: () => void;
  customPackPrice?: number;
  customPackQty?: number;
  onAddPack: (selectedItems: AccessoryItem[]) => void;
}

export function CustomPackTab({
  allItems,
  loading,
  error,
  lang,
  searchQuery,
  priceSort,
  onRetry,
  onClearSearch,
  customPackPrice = CUSTOM_PACK_PRICE,
  customPackQty = CUSTOM_PACK_SIZE,
  onAddPack,
}: CustomPackTabProps) {
  const requiredQty = normalizeCustomPackQty(customPackQty);
  const slotIndices = useMemo(
    () => Array.from({ length: requiredQty }, (_, index) => index),
    [requiredQty]
  );
  const slotSizeClass =
    requiredQty >= 5 ? 'w-7 h-7 md:w-9 md:h-9' : 'w-9 h-9 md:w-11 md:h-11';
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [divisionFilter, setDivisionFilter] = useState<DivisionFilter>('all');
  const t = getTranslations(lang);
  const dir = getDirection(lang);

  const individualItems = useMemo(
    () => getIndividualStoreItems(allItems),
    [allItems]
  );

  const availableDivisionFilters = useMemo(() => {
    const present: Array<Exclude<DivisionFilter, 'all'>> = [];
    for (const candidate of ['men', 'women', 'pochettes'] as const) {
      if (individualItems.some((item) => itemBelongsToDivision(item, candidate))) {
        present.push(candidate);
      }
    }
    return present;
  }, [individualItems]);

  const effectiveDivisionFilter: DivisionFilter =
    divisionFilter === 'all' || availableDivisionFilters.includes(divisionFilter)
      ? divisionFilter
      : 'all';

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = individualItems.filter((item) => {
      if (
        effectiveDivisionFilter !== 'all' &&
        !itemBelongsToDivision(item, effectiveDivisionFilter)
      ) {
        return false;
      }
      if (!q) return true;
      const localized = localizeItem(item, lang);
      const haystack = [
        item.name,
        item.category,
        item.subCategory ?? '',
        item.sku,
        localized.name,
        localized.category,
        localized.description,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
    return sortStoreItems(filtered, priceSort);
  }, [individualItems, effectiveDivisionFilter, searchQuery, lang, priceSort]);

  const itemById = useMemo(() => {
    const map = new Map<string, AccessoryItem>();
    for (const item of individualItems) {
      map.set(item.id, item);
    }
    return map;
  }, [individualItems]);

  const selectedItems = useMemo(
    () =>
      selectedIds
        .map((id) => itemById.get(id))
        .filter((item): item is AccessoryItem => Boolean(item))
        .slice(0, requiredQty),
    [selectedIds, itemById, requiredQty]
  );

  const activeSelectedIds = useMemo(
    () => selectedItems.map((item) => item.id),
    [selectedItems]
  );

  const selectedCount = selectedItems.length;
  const isComplete = selectedCount === requiredQty;
  const individualTotal = selectedItems.reduce(
    (sum, item) => sum + (Number.isFinite(item.price) ? item.price : 0),
    0
  );
  const savings = isComplete
    ? Math.max(0, individualTotal - customPackPrice)
    : 0;

  const handleToggleItem = (item: AccessoryItem) => {
    setSelectedIds((prev) => {
      const cleaned = prev.filter((id) => itemById.has(id)).slice(0, requiredQty);
      return togglePackSelection(cleaned, item.id, requiredQty);
    });
  };

  const handleRemoveById = (itemId: string) => {
    setSelectedIds((prev) =>
      prev
        .filter((id) => itemById.has(id))
        .slice(0, requiredQty)
        .filter((id) => id !== itemId)
    );
  };

  const handleClear = () => {
    setSelectedIds([]);
  };

  const handleSubmitPack = () => {
    if (!isComplete) return;
    onAddPack(selectedItems);
    setSelectedIds([]);
  };

  const getFilterLabel = (filter: DivisionFilter): string => {
    if (filter === 'all') return t.packTabs.filterAll;
    if (filter === 'men') return t.nav.menShort;
    if (filter === 'women') return t.nav.womenShort;
    return t.nav.pochettesShort;
  };

  const progressText = isComplete
    ? t.packTabs.progressComplete(customPackPrice, requiredQty)
    : t.packTabs.progressLabel(selectedCount, requiredQty);

  const stickyProgressBar =
    typeof document !== 'undefined'
      ? createPortal(
          <div
            dir={dir}
            data-testid="pack-progress-bar"
            role="region"
            aria-label={t.packTabs.customHeading(customPackPrice, requiredQty)}
            className="fixed bottom-0 inset-x-0 z-40 bg-[#FAF6EE]/97 backdrop-blur-md border-t border-[#2F2219]/18 shadow-[0_-8px_28px_rgba(36,27,21,0.12)] text-[#241B15]"
          >
            {/* Dynamic-segment slim progress indicator */}
            <div
              className="flex gap-0.5 h-1 bg-[#2F2219]/10"
              aria-hidden="true"
            >
              {slotIndices.map((slotIndex) => (
                <div
                  key={slotIndex}
                  className={`flex-1 h-full transition-colors duration-300 ${
                    slotIndex < selectedCount
                      ? isComplete
                        ? 'bg-[#2F2219]'
                        : 'bg-[#9E7B42]'
                      : 'bg-transparent'
                  }`}
                />
              ))}
            </div>

            <div className="max-w-6xl mx-auto px-4 md:px-8 py-2.5 md:py-3 pb-[calc(0.625rem+env(safe-area-inset-bottom))] md:pb-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 md:gap-4">
              {/* Preview slots + progress copy */}
              <div className="flex items-center justify-between md:justify-start gap-3 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex items-center gap-1.5 shrink-0 ${
                      requiredQty >= 5 ? 'max-w-[54vw] sm:max-w-none overflow-x-auto' : ''
                    }`}
                  >
                    {slotIndices.map((slotIndex) => {
                      const chosen = selectedItems[slotIndex];
                      if (!chosen) {
                        return (
                          <div
                            key={`empty-${slotIndex}`}
                            aria-label={t.packTabs.emptySlotAria(slotIndex + 1)}
                            className={`${slotSizeClass} rounded-lg border border-dashed border-[#2F2219]/30 bg-[#F2E9DA]/80 flex items-center justify-center text-[11px] font-mono tabular-nums text-[#6A5748] shrink-0`}
                          >
                            {slotIndex + 1}
                          </div>
                        );
                      }
                      const localizedChosen = localizeItem(chosen, lang);
                      return (
                        <button
                          key={chosen.id}
                          type="button"
                          onClick={() => handleRemoveById(chosen.id)}
                          aria-label={t.packTabs.removeSlotAria(localizedChosen.name)}
                          title={localizedChosen.name}
                          className={`group relative ${slotSizeClass} rounded-lg overflow-hidden border border-[#2F2219]/40 bg-[#ECE3D5] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F2219]`}
                        >
                          <ProductVisual
                            item={localizedChosen}
                            fit="cover"
                            fallbackLabel={t.card.specimenFallback}
                          />
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 bg-[#2F2219]/0 group-hover:bg-[#2F2219]/55 transition-colors flex items-center justify-center text-[#F5EFE6] opacity-0 group-hover:opacity-100"
                          >
                            <X className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="min-w-0">
                    <p
                      aria-live="polite"
                      data-testid="pack-progress-text"
                      className={`text-xs sm:text-sm font-semibold leading-snug truncate tabular-nums ${
                        isComplete ? 'text-[#241B15]' : 'text-[#3A2B20]'
                      }`}
                    >
                      {progressText}
                    </p>
                    {savings > 0 ? (
                      <p className="text-[11px] font-medium text-[#7A5B2A] tabular-nums">
                        <span dir="ltr" className="line-through opacity-75 me-1.5">
                          {formatCurrency(individualTotal)}
                        </span>
                        <span>{t.packTabs.savingsLabel(savings)}</span>
                      </p>
                    ) : selectedCount > 0 ? (
                      <p className="text-[11px] text-[#6A5748] truncate hidden sm:block">
                        {selectedItems
                          .map((item) => localizeItem(item, lang).name)
                          .join(' · ')}
                      </p>
                    ) : null}
                  </div>
                </div>

                {selectedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="md:hidden text-[11px] font-medium text-[#6A5748] hover:text-[#241B15] underline underline-offset-4 px-1.5 py-1 shrink-0 cursor-pointer"
                  >
                    {t.packTabs.clearSelection}
                  </button>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 shrink-0">
                {selectedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="hidden md:inline-flex text-xs font-medium text-[#6A5748] hover:text-[#241B15] underline underline-offset-4 px-2 py-1.5 cursor-pointer"
                  >
                    {t.packTabs.clearSelection}
                  </button>
                )}
                <button
                  type="button"
                  disabled={!isComplete}
                  onClick={handleSubmitPack}
                  data-testid="add-pack-to-cart-btn"
                  className={`w-full md:w-auto min-h-[46px] md:min-h-[48px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                    isComplete
                      ? 'bg-[#2F2219] text-[#F5EFE6] border border-[#E5C690]/50 hover:bg-[#231912] active:scale-[0.985] shadow-xs cursor-pointer'
                      : 'bg-[#E3D8C6] text-[#7D6C5D] border border-[#2F2219]/12 cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.packTabs.addPackCta(customPackPrice)}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div
      id="packs-panel-custom"
      role="tabpanel"
      aria-labelledby="packs-tab-custom"
      className="pb-28 md:pb-24"
    >
      {/* Intro & Optional Section Filter */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-lg sm:text-xl font-semibold text-[#241B15] tracking-tight">
            {t.packTabs.customHeading(customPackPrice, requiredQty)}
          </h2>
          <p className="text-xs sm:text-sm text-[#59483B] leading-relaxed">
            {t.packTabs.customSubtitle(customPackPrice, requiredQty)}
          </p>
        </div>
        {!loading && !error && (
          <p className="text-xs text-[#6A5542] shrink-0 tabular-nums">
            <span>{t.packTabs.availableCount(individualItems.length)}</span>
            <span aria-hidden="true"> · </span>
            <span dir="ltr" className="font-mono font-semibold text-[#241B15]">
              {selectedCount}/{requiredQty}
            </span>
          </p>
        )}
      </div>

      {!loading && !error && availableDivisionFilters.length > 1 && (
        <div
          role="group"
          aria-label={t.packTabs.filterAria}
          className="flex flex-wrap items-center gap-1.5 mb-5"
        >
          {(['all', ...availableDivisionFilters] as DivisionFilter[]).map(
            (filterKey) => {
              const active = effectiveDivisionFilter === filterKey;
              return (
                <button
                  key={filterKey}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDivisionFilter(filterKey)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#2F2219]/14 border border-[#2F2219] text-[#241B15] font-semibold'
                      : 'bg-[#FAF6EF]/85 border border-[#2F2219]/15 text-[#59483B] hover:text-[#2F2219] hover:border-[#2F2219]/35'
                  }`}
                >
                  {getFilterLabel(filterKey)}
                </button>
              );
            }
          )}
        </div>
      )}

      {/* Grid & States */}
      {loading ? (
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-5"
          aria-busy="true"
        >
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#2F2219]/12 bg-[#FAF6EF] overflow-hidden animate-pulse"
            >
              <div className="aspect-square bg-[#E8DFD1]" />
              <div className="p-3.5 space-y-2">
                <div className="h-3 w-1/3 bg-[#DFD4C4] rounded" />
                <div className="h-4 w-4/5 bg-[#DFD4C4] rounded" />
                <div className="h-8 w-full bg-[#E8DFD1] rounded-lg mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="max-w-md mx-auto rounded-2xl border border-[#2F2219]/18 bg-[#FAF6EF] p-8 text-center">
          <p className="text-sm font-medium text-[#241B15]">{t.store.loadError}</p>
          <button
            type="button"
            onClick={() => void onRetry()}
            className="mt-4 min-h-[44px] px-4 py-2 rounded-xl bg-[#2F2219] text-[#F5EFE6] text-xs font-medium inline-flex items-center gap-2 hover:bg-[#1E1510] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.store.retry}</span>
          </button>
        </div>
      ) : individualItems.length === 0 ? (
        <div className="max-w-md mx-auto rounded-2xl border border-[#2F2219]/18 bg-[#FAF6EF] py-12 px-6 text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#EAE0D0] border border-[#2F2219]/15 text-[#2F2219] flex items-center justify-center mx-auto">
            <Package className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-base font-semibold text-[#241B15]">
            {t.packTabs.emptyTitle}
          </p>
          <p className="text-xs leading-relaxed text-[#6A5542]">
            {t.packTabs.emptySubtitle}
          </p>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="max-w-md mx-auto rounded-2xl border border-[#2F2219]/18 bg-[#FAF6EF] py-12 px-6 text-center space-y-3">
          <p className="text-base font-semibold text-[#241B15]">
            {t.packTabs.noMatchesTitle}
          </p>
          <p className="text-xs leading-relaxed text-[#6A5542]">
            {t.packTabs.noMatchesSubtitle}
          </p>
          <button
            type="button"
            onClick={() => {
              setDivisionFilter('all');
              onClearSearch();
            }}
            className="mt-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#2F2219] text-[#F5EFE6] text-xs font-medium hover:bg-[#1E1510] transition-colors cursor-pointer"
          >
            {t.store.resetFilters}
          </button>
        </div>
      ) : (
        <div
          data-testid="custom-pack-grid"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-5"
        >
          {visibleItems.map((item) => {
            const localized = localizeItem(item, lang);
            const selectedOrder = activeSelectedIds.indexOf(item.id);
            const isSelected = selectedOrder !== -1;
            const isDisabled = !isSelected && isComplete;

            return (
              <button
                key={item.id}
                type="button"
                disabled={isDisabled}
                aria-pressed={isSelected}
                aria-label={t.packTabs.toggleItemAria(localized.name, isSelected)}
                data-testid={`custom-pack-item-${item.id}`}
                onClick={() => handleToggleItem(item)}
                className={`group text-start flex flex-col rounded-2xl overflow-hidden border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F2219] ${
                  isSelected
                    ? 'border-[#2F2219] ring-2 ring-[#2F2219]/22 bg-[#FCF9F3] shadow-[0_8px_22px_rgba(47,34,25,0.1)] cursor-pointer'
                    : isDisabled
                      ? 'border-[#2F2219]/10 bg-[#F7F1E7] opacity-55 cursor-not-allowed'
                      : 'border-[#2F2219]/15 bg-[#FAF6EF] hover:border-[#9E7B42]/65 hover:bg-[#FCF9F3] active:scale-[0.99] cursor-pointer'
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#ECE3D5]">
                  <ProductVisual
                    item={localized}
                    fit="cover"
                    fallbackLabel={t.card.specimenFallback}
                  />
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-2.5 end-2.5 w-7 h-7 rounded-full bg-[#2F2219] text-[#E5C690] ring-1 ring-[#E5C690]/50 text-xs font-mono font-bold tabular-nums flex items-center justify-center shadow-sm"
                    >
                      {selectedOrder + 1}
                    </span>
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-between p-3 sm:p-3.5 gap-3 w-full">
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#6A5748] truncate">
                      {localized.category}
                    </p>
                    <h3 className="text-xs sm:text-sm font-semibold leading-snug text-[#241B15] line-clamp-2">
                      {localized.name}
                    </h3>
                  </div>

                  <div className="space-y-2 w-full">
                    <span
                      dir="ltr"
                      className="block text-xs font-mono tabular-nums text-[#59483B]"
                    >
                      {formatCurrency(item.price)}
                    </span>

                    <div
                      className={`w-full min-h-[36px] px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        isSelected
                          ? 'bg-[#2F2219] text-[#F5EFE6]'
                          : isComplete
                            ? 'bg-[#EAE0D0] text-[#7D6C5D]'
                            : 'bg-[#EFE6D8] text-[#241B15] group-hover:bg-[#2F2219] group-hover:text-[#F5EFE6]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{t.packTabs.selectedLabel}</span>
                        </>
                      ) : isComplete ? (
                        <span>{t.packTabs.packFullLabel}</span>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{t.packTabs.chooseLabel}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {stickyProgressBar}
    </div>
  );
}
