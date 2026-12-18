import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Layers, LayoutGrid, RefreshCw, Search, X } from 'lucide-react';
import type { AccessoryItem, PriceSortOrder, StoreCollection } from '../types/store';
import {
  getTranslations,
  localizeItem,
  translateCategory,
  type Language,
} from '../utils/i18n';
import {
  categoryMatchesFilter,
  CUSTOM_PACK_PRICE,
  CUSTOM_PACK_SIZE,
  formatSubCategoryLabel,
  getCategoriesForItems,
  getPromotionalItems,
  getSubCategoriesForItems,
  isPromotionalItem,
  itemBelongsToDivision,
  sortStoreItems,
} from '../utils/storeLogic';
import { CardDeckBrowser } from './CardDeckBrowser';
import { CustomPackTab } from './CustomPackTab';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProductCard } from './ProductCard';
import { PromoZone } from './PromoZone';

interface StoreViewProps {
  division: StoreCollection;
  allItems: AccessoryItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  lang: Language;
  onChangeLanguage: (lang: Language) => void;
  onSwitchDivision: (division: StoreCollection) => void;
  onInspectItem: (item: AccessoryItem) => void;
  onAddToBag: (item: AccessoryItem) => void;
  onOrderItem?: (item: AccessoryItem) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  selectedSubCategory?: string;
  onSelectSubCategory?: (subCategory: string) => void;
  promoOnly?: boolean;
  priceSort?: PriceSortOrder;
  packsTab?: 'ready' | 'custom';
  onPacksTabChange?: (tab: 'ready' | 'custom') => void;
  customPackPrice?: number;
  customPackQty?: number;
  onAddCustomPack?: (selectedItems: AccessoryItem[]) => void;
}

export function StoreView({
  division,
  allItems,
  loading,
  error,
  onRetry,
  lang,
  onChangeLanguage,
  onSwitchDivision,
  onInspectItem,
  onAddToBag,
  onOrderItem,
  searchQuery: externalSearchQuery,
  onSearchChange: externalOnSearchChange,
  selectedCategory: externalSelectedCategory,
  onSelectCategory: externalOnSelectCategory,
  selectedSubCategory: externalSelectedSubCategory,
  onSelectSubCategory: externalOnSelectSubCategory,
  promoOnly = false,
  priceSort = 'default',
  packsTab = 'ready',
  onPacksTabChange,
  customPackPrice = CUSTOM_PACK_PRICE,
  customPackQty = CUSTOM_PACK_SIZE,
  onAddCustomPack,
}: StoreViewProps) {
  const items = useMemo(
    () => allItems.filter((item) => itemBelongsToDivision(item, division)),
    [allItems, division]
  );
  const [internalCategory, setInternalCategory] = useState('All');
  const [internalSubCategory, setInternalSubCategory] = useState('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const [browseMode, setBrowseMode] = useState<'deck' | 'grid'>('grid');

  const selectedCategory = externalSelectedCategory ?? internalCategory;
  const setSelectedCategory = (cat: string) => {
    setInternalCategory(cat);
    externalOnSelectCategory?.(cat);
  };

  const selectedSubCategory = externalSelectedSubCategory ?? internalSubCategory;
  const setSelectedSubCategory = (subCat: string) => {
    setInternalSubCategory(subCat);
    externalOnSelectSubCategory?.(subCat);
  };

  const searchQuery = externalSearchQuery ?? internalSearchQuery;
  const setSearchQuery = (q: string) => {
    setInternalSearchQuery(q);
    externalOnSearchChange?.(q);
  };

  const t = getTranslations(lang);
  const isPochettes = division === 'pochettes';
  const isPacksDivision = division === 'packs';
  const isCustomPackTab = isPacksDivision && packsTab === 'custom';

  const categories = useMemo(
    () =>
      isPochettes
        ? ['All']
        : getCategoriesForItems(items).filter(
            (cat) => !(division === 'men' && cat === 'Phone Pouches')
          ),
    [items, isPochettes, division]
  );

  const subCategories = useMemo(
    () => getSubCategoriesForItems(items, selectedCategory),
    [items, selectedCategory]
  );

  const showSubCategoryStrip =
    !loading &&
    !error &&
    !isCustomPackTab &&
    subCategories.length > 1;

  useEffect(() => {
    if (
      selectedCategory !== 'All' &&
      !loading &&
      !categories.some(
        (cat) => cat.trim().toLowerCase() === selectedCategory.trim().toLowerCase()
      )
    ) {
      setSelectedCategory('All');
    }
  }, [division, categories, selectedCategory, loading]);

  useEffect(() => {
    if (
      selectedSubCategory !== 'All' &&
      !loading &&
      !subCategories.some(
        (sub) => sub.trim().toLowerCase() === selectedSubCategory.trim().toLowerCase()
      )
    ) {
      setSelectedSubCategory('All');
    }
  }, [division, selectedCategory, subCategories, selectedSubCategory, loading]);

  const loadCatalog = onRetry;
  const promoItems = useMemo(() => getPromotionalItems(items), [items]);

  const filteredItems = useMemo(() => {
    const normalizedSub = selectedSubCategory.trim().toLowerCase();
    const q = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (promoOnly && !isPromotionalItem(item)) {
        return false;
      }
      const matchesCat =
        isPochettes ||
        categoryMatchesFilter(item.category, selectedCategory);
      if (!matchesCat) return false;

      const matchesSub =
        !normalizedSub ||
        normalizedSub === 'all' ||
        (item.subCategory ?? '').trim().toLowerCase() === normalizedSub;
      if (!matchesSub) return false;

      if (!q) return true;

      const localized = localizeItem(item, lang);
      const haystack = [
        item.name,
        item.category,
        item.subCategory ?? '',
        item.material,
        item.finish,
        item.sku,
        localized.name,
        localized.category,
        localized.material,
        localized.finish,
        localized.description,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    return sortStoreItems(filtered, priceSort);
  }, [items, selectedCategory, selectedSubCategory, searchQuery, lang, isPochettes, promoOnly, priceSort]);

  const storeTitle =
    division === 'men'
      ? t.store.menTitle
      : division === 'women'
        ? t.store.womenTitle
        : division === 'packs'
          ? t.store.packsTitle
          : t.pochettes.heading;
  const storeSubtitle =
    division === 'men'
      ? t.store.menSubtitle
      : division === 'women'
        ? t.store.womenSubtitle
        : division === 'packs'
          ? t.store.packsSubtitle
          : t.pochettes.subtitle;
  const isCrimson = division === 'women';
  const isForest = division === 'men';
  const isSlate = division === 'pochettes';
  const isBronze = division === 'packs';
  const themeVariant = isCrimson
    ? 'crimson'
    : isForest
      ? 'forest'
      : isSlate
        ? 'slate'
        : isBronze
          ? 'bronze'
          : 'light';

  return (
    <section
      aria-labelledby="store-heading"
      className="max-w-6xl mx-auto px-4 md:px-8 pt-3.5 pb-20 md:pt-6 md:pb-10"
    >
      {/* Head-of-Section Promotional Spotlight Zone */}
      {!loading && !error && !isCustomPackTab && !searchQuery.trim() && promoItems.length > 0 && (
        <PromoZone
          items={promoItems}
          lang={lang}
          variant={themeVariant}
          onInspectItem={onInspectItem}
          onAddToBag={onAddToBag}
          onOrderItem={onOrderItem}
        />
      )}

      {/* Store Header & Workspace Controls */}
      <div
        className={`flex flex-col gap-3 md:gap-4 pb-3.5 md:pb-5 border-b ${
          isCrimson
            ? 'border-[#4A1C21]/15'
            : isForest
              ? 'border-[#183630]/15'
              : isSlate
                ? 'border-[#263B4A]/15'
                : isBronze
                  ? 'border-[#2F2219]/15'
                  : 'border-zinc-200/80'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className={`text-xs font-medium ${
              isCrimson
                ? 'text-[#6E5A58]'
                : isForest
                  ? 'text-[#425B54]'
                  : isSlate
                    ? 'text-[#4D606E]'
                    : isBronze
                      ? 'text-[#6A5542]'
                      : 'text-zinc-500'
            }`}
          >
            {storeSubtitle}
            {!loading && !error && !isCustomPackTab && (
              <>
                {' '}
                <span aria-hidden="true">·</span>{' '}
                <span className="tabular-nums">
                  {isPochettes
                    ? t.pochettes.piecesCount(items.length)
                    : isBronze
                      ? t.gateway.packsCountLabel(items.length)
                      : t.store.piecesCount(items.length)}
                </span>
              </>
            )}
          </p>
          <div className="hidden" aria-hidden="true">
            <LanguageSwitcher
              lang={lang}
              variant={themeVariant}
              onChange={onChangeLanguage}
            />
          </div>
        </div>

        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <h1
            id="store-heading"
            className={`text-3xl md:text-4xl font-semibold ${
              isCrimson
                ? 'font-women-display md:text-[42px] text-[#261114] ltr:tracking-[0.07em] ltr:uppercase'
                : isForest
                  ? 'font-display text-[#112622] tracking-tight'
                  : isSlate
                    ? 'font-display text-[#1B2B36] tracking-tight'
                    : isBronze
                      ? 'font-women-display md:text-[42px] text-[#241B15] ltr:tracking-[0.08em] ltr:uppercase'
                      : 'font-display text-zinc-950 tracking-tight'
            }`}
          >
            {storeTitle}
          </h1>

          {/* Interactive Controls: Division Switcher + Deck/Gallery Mode + Search */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={t.store.divisionGroupAria}
              className={`inline-flex flex-wrap items-center p-1 ${
                isCrimson
                  ? 'bg-[#EAE3D2] border border-[#4A1C21]/15 rounded-lg'
                  : isForest
                    ? 'bg-[#E3DAC9] border border-[#183630]/15 rounded-xl'
                    : isSlate
                      ? 'bg-[#EAE1D0] border border-[#263B4A]/15 rounded-xl'
                      : isBronze
                        ? 'bg-[#E8DFD1] border border-[#2F2219]/15 rounded-xl'
                        : 'bg-zinc-200/75 rounded-xl'
              }`}
            >
              <button
                type="button"
                onClick={() => onSwitchDivision('men')}
                className={`relative min-h-[36px] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCrimson ? 'rounded-md' : 'rounded-lg'
                } ${
                  division === 'men'
                    ? 'text-[#E5C690] font-semibold'
                    : isCrimson
                      ? 'text-[#6E5A58] hover:text-[#4A1C21]'
                      : isForest
                        ? 'text-[#3B524C] hover:text-[#183630]'
                        : isSlate
                          ? 'text-[#3B5160] hover:text-[#263B4A]'
                          : isBronze
                            ? 'text-[#59483B] hover:text-[#2F2219]'
                            : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {division === 'men' && (
                  <motion.span
                    layoutId="store-division-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className={`absolute inset-0 shadow-xs bg-[#183630] ring-1 ring-[#E5C690]/40 ${
                      isCrimson ? 'rounded-md' : 'rounded-lg'
                    }`}
                  />
                )}
                <span className="relative z-10">{t.nav.menShort}</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchDivision('women')}
                className={`relative min-h-[36px] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCrimson ? 'rounded-md' : 'rounded-lg'
                } ${
                  division === 'women'
                    ? 'text-[#F7F3E9]'
                    : isCrimson
                      ? 'text-[#6E5A58] hover:text-[#4A1C21]'
                      : isForest
                        ? 'text-[#3B524C] hover:text-[#183630]'
                        : isSlate
                          ? 'text-[#3B5160] hover:text-[#263B4A]'
                          : isBronze
                            ? 'text-[#59483B] hover:text-[#2F2219]'
                            : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {division === 'women' && (
                  <motion.span
                    layoutId="store-division-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className={`absolute inset-0 shadow-xs bg-[#4A1C21] ${
                      isCrimson ? 'rounded-md' : 'rounded-lg'
                    }`}
                  />
                )}
                <span className="relative z-10">{t.nav.womenShort}</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchDivision('pochettes')}
                className={`relative min-h-[36px] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCrimson ? 'rounded-md' : 'rounded-lg'
                } ${
                  division === 'pochettes'
                    ? 'text-[#FAF7F0] font-semibold'
                    : isCrimson
                      ? 'text-[#6E5A58] hover:text-[#4A1C21]'
                      : isForest
                        ? 'text-[#3B524C] hover:text-[#183630]'
                        : isSlate
                          ? 'text-[#3B5160] hover:text-[#263B4A]'
                          : isBronze
                            ? 'text-[#59483B] hover:text-[#2F2219]'
                            : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {division === 'pochettes' && (
                  <motion.span
                    layoutId="store-division-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className={`absolute inset-0 shadow-xs bg-[#263B4A] ring-1 ring-[#C78A54]/45 ${
                      isCrimson ? 'rounded-md' : 'rounded-lg'
                    }`}
                  />
                )}
                <span className="relative z-10">{t.nav.pochettesShort}</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchDivision('packs')}
                className={`relative min-h-[36px] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCrimson ? 'rounded-md' : 'rounded-lg'
                } ${
                  division === 'packs'
                    ? 'text-[#E5C690] font-semibold'
                    : isCrimson
                      ? 'text-[#6E5A58] hover:text-[#4A1C21]'
                      : isForest
                        ? 'text-[#3B524C] hover:text-[#183630]'
                        : isSlate
                          ? 'text-[#3B5160] hover:text-[#263B4A]'
                          : isBronze
                            ? 'text-[#59483B] hover:text-[#2F2219]'
                            : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {division === 'packs' && (
                  <motion.span
                    layoutId="store-division-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className={`absolute inset-0 shadow-xs bg-[#2F2219] ring-1 ring-[#E5C690]/40 ${
                      isCrimson ? 'rounded-md' : 'rounded-lg'
                    }`}
                  />
                )}
                <span className="relative z-10">{t.nav.packsShort}</span>
              </button>
            </div>

            <div
              role="group"
              aria-label={t.store.browseStyleGroupAria}
              aria-hidden="true"
              className="hidden items-center p-1 bg-zinc-200/75 rounded-xl"
            >
              <button
                type="button"
                onClick={() => setBrowseMode('deck')}
                aria-pressed={browseMode === 'deck'}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  browseMode === 'deck'
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{t.store.deckMode}</span>
              </button>
              <button
                type="button"
                onClick={() => setBrowseMode('grid')}
                aria-pressed={browseMode === 'grid'}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  browseMode === 'grid'
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{t.store.gridMode}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                if (searchOpen) setSearchQuery('');
              }}
              aria-label={searchOpen ? t.store.searchCloseAria : t.store.searchOpenAria}
              aria-expanded={searchOpen}
              className={`min-h-[44px] min-w-[44px] md:min-h-[40px] md:min-w-[40px] border flex items-center justify-center transition-colors cursor-pointer ${
                isCrimson
                  ? 'rounded-lg border-[#4A1C21]/20 bg-[#FBF9F3] text-[#4A1C21] hover:bg-[#4A1C21] hover:text-[#F7F3E9]'
                  : isForest
                    ? 'rounded-xl border-[#183630]/20 bg-[#FAF8F4] text-[#183630] hover:bg-[#183630] hover:text-[#F2EDE3]'
                    : isSlate
                      ? 'rounded-xl border-[#263B4A]/20 bg-[#FAF7F0] text-[#263B4A] hover:bg-[#263B4A] hover:text-[#F4EFE4]'
                      : isBronze
                        ? 'rounded-xl border-[#2F2219]/20 bg-[#FAF6EF] text-[#2F2219] hover:bg-[#2F2219] hover:text-[#F5EFE6]'
                        : 'rounded-xl border-zinc-200 bg-white text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50'
              }`}
            >
              {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Optional Search Input */}
        {searchOpen && (
          <div className="pt-1">
            <label htmlFor="store-search-input" className="sr-only">
              {t.store.searchOpenAria}
            </label>
            <input
              id="store-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.store.searchPlaceholder(storeTitle)}
              className={`w-full h-11 px-4 border text-sm focus:outline-none ${
                isCrimson
                  ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/20 text-[#261114] placeholder:text-[#8A7976] focus:border-[#4A1C21]'
                  : isForest
                    ? 'rounded-xl bg-[#FAF8F4] border-[#183630]/20 text-[#112622] placeholder:text-[#6B7F79] focus:border-[#183630]'
                    : isSlate
                      ? 'rounded-xl bg-[#FAF7F0] border-[#263B4A]/20 text-[#1B2B36] placeholder:text-[#6B7E8C] focus:border-[#985527]'
                      : isBronze
                        ? 'rounded-xl bg-[#FAF6EF] border-[#2F2219]/20 text-[#241B15] placeholder:text-[#7A6857] focus:border-[#2F2219]'
                        : 'rounded-xl bg-white border-zinc-200 text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950'
              }`}
            />
          </div>
        )}

        {/* Horizontal Category Filter Strip (hidden in Mobile Pochettes) */}
        {!isPochettes && (
          <div
            role="tablist"
            aria-label={t.store.categoryFilterAria}
            aria-hidden="true"
            className="hidden items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
          >
            {categories.map((cat) => {
              const active =
                selectedCategory.trim().toLowerCase() === cat.trim().toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSelectedSubCategory('All');
                  }}
                  className={`relative min-h-[40px] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isCrimson
                      ? `rounded-md ltr:tracking-wide ${
                          active
                            ? 'text-[#F7F3E9]'
                            : 'bg-[#FBF9F3] border border-[#4A1C21]/18 text-[#5E4948] hover:text-[#4A1C21] hover:border-[#4A1C21]/45'
                        }`
                      : isForest
                        ? `rounded-xl ${
                            active
                              ? 'text-[#F2EDE3]'
                              : 'bg-[#FAF8F4] border border-[#183630]/18 text-[#3B524C] hover:text-[#183630] hover:border-[#183630]/45'
                          }`
                        : `rounded-xl ${
                            active
                              ? 'text-white'
                              : 'bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-950'
                          }`
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`store-category-pill-${division}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className={`absolute inset-0 ${
                        isCrimson
                          ? 'rounded-md bg-[#4A1C21]'
                          : isForest
                            ? 'rounded-xl bg-[#183630] ring-1 ring-[#E5C690]/35'
                            : 'rounded-xl bg-zinc-950'
                      }`}
                    />
                  )}
                  <span className="relative z-10">{translateCategory(cat, lang)}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Packs Sub-Section Tabs: Packs Prêts vs Composer mon Pack */}
        {isPacksDivision && onPacksTabChange && (
          <div className="pt-1">
            <div
              role="tablist"
              aria-label={t.packTabs.tablistAria}
              className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex items-stretch p-1 rounded-xl bg-[#E8DFD1] border border-[#2F2219]/15 gap-1"
            >
              <button
                id="packs-tab-ready"
                type="button"
                role="tab"
                aria-selected={packsTab === 'ready'}
                aria-controls="packs-panel-ready"
                data-testid="packs-tab-ready"
                onClick={() => onPacksTabChange('ready')}
                className={`relative min-h-[42px] px-3 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-center leading-tight flex items-center justify-center transition-colors cursor-pointer ${
                  packsTab === 'ready'
                    ? 'text-[#E5C690]'
                    : 'text-[#59483B] hover:text-[#241B15]'
                }`}
              >
                {packsTab === 'ready' && (
                  <motion.span
                    layoutId="packs-section-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-[#2F2219] ring-1 ring-[#E5C690]/40 shadow-xs"
                  />
                )}
                <span className="relative z-10">{t.packTabs.readyTab}</span>
              </button>
              <button
                id="packs-tab-custom"
                type="button"
                role="tab"
                aria-selected={packsTab === 'custom'}
                aria-controls="packs-panel-custom"
                data-testid="packs-tab-custom"
                onClick={() => onPacksTabChange('custom')}
                className={`relative min-h-[42px] px-3 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-center leading-tight flex items-center justify-center transition-colors cursor-pointer ${
                  packsTab === 'custom'
                    ? 'text-[#E5C690]'
                    : 'text-[#59483B] hover:text-[#241B15]'
                }`}
              >
                {packsTab === 'custom' && (
                  <motion.span
                    layoutId="packs-section-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-[#2F2219] ring-1 ring-[#E5C690]/40 shadow-xs"
                  />
                )}
                <span className="relative z-10">
                  {t.packTabs.customTab(customPackPrice, customPackQty)}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Sub-category Filter Strip (e.g., Glasses, Rings, Chains inside FEMMES) */}
        {showSubCategoryStrip && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span
              className={`text-[11px] font-semibold uppercase tracking-wider shrink-0 ${
                isCrimson
                  ? 'text-[#6E5A58]'
                  : isForest
                    ? 'text-[#425B54]'
                    : isSlate
                      ? 'text-[#4D606E]'
                      : 'text-zinc-500'
              }`}
            >
              {t.store.subCategoryLabel}:
            </span>
            <div
              role="tablist"
              aria-label={t.store.subCategoryFilterAria}
              className="flex flex-wrap items-center gap-1.5"
            >
              {subCategories.map((subCat) => {
                const active =
                  selectedSubCategory.trim().toLowerCase() === subCat.trim().toLowerCase();
                const displayLabel =
                  subCat.toLowerCase() === 'all'
                    ? translateCategory('All', lang)
                    : formatSubCategoryLabel(subCat);
                return (
                  <button
                    key={subCat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedSubCategory(subCat)}
                    className={`min-h-[34px] px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      isCrimson
                        ? `rounded-md ${
                            active
                              ? 'bg-[#4A1C21]/14 border border-[#4A1C21] text-[#261114] font-semibold'
                              : 'bg-[#FBF9F3]/80 border border-[#4A1C21]/15 text-[#5E4948] hover:text-[#4A1C21] hover:border-[#4A1C21]/40'
                          }`
                        : isForest
                          ? `rounded-lg ${
                              active
                                ? 'bg-[#183630]/14 border border-[#183630] text-[#112622] font-semibold'
                                : 'bg-[#FAF8F4]/80 border border-[#183630]/15 text-[#3B524C] hover:text-[#183630] hover:border-[#183630]/40'
                            }`
                          : isSlate
                            ? `rounded-lg ${
                                active
                                  ? 'bg-[#263B4A]/14 border border-[#263B4A] text-[#1B2B36] font-semibold'
                                  : 'bg-[#FAF7F0]/80 border border-[#263B4A]/15 text-[#3B5160] hover:text-[#263B4A]'
                              }`
                            : isBronze
                              ? `rounded-lg ${
                                  active
                                    ? 'bg-[#2F2219]/14 border border-[#2F2219] text-[#241B15] font-semibold'
                                    : 'bg-[#FAF6EF]/80 border border-[#2F2219]/15 text-[#59483B] hover:text-[#2F2219]'
                                }`
                              : `rounded-lg ${
                                  active
                                    ? 'bg-zinc-900/10 border border-zinc-900 text-zinc-950 font-semibold'
                                    : 'bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-950'
                                }`
                    }`}
                  >
                    {displayLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div
        id={isPacksDivision && !isCustomPackTab ? 'packs-panel-ready' : undefined}
        role={isPacksDivision && !isCustomPackTab ? 'tabpanel' : undefined}
        aria-labelledby={isPacksDivision && !isCustomPackTab ? 'packs-tab-ready' : undefined}
        className="pt-5 md:pt-6"
      >
        {isCustomPackTab && onAddCustomPack ? (
          <CustomPackTab
            allItems={allItems}
            loading={loading}
            error={error}
            lang={lang}
            searchQuery={searchQuery}
            priceSort={priceSort}
            onRetry={loadCatalog}
            onClearSearch={() => setSearchQuery('')}
            customPackPrice={customPackPrice}
            customPackQty={customPackQty}
            onAddPack={onAddCustomPack}
          />
        ) : (
        <>

        {isCrimson && !loading && !error && !searchQuery.trim() && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-24 sm:h-36 md:h-44 w-full rounded-lg overflow-hidden border border-[#4A1C21]/20 mb-5 bg-[#4A1C21]"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#361216]/90 via-[#4A1C21]/38 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 md:p-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium text-[#EFEAD8] ltr:tracking-[0.14em] ltr:uppercase">
                  {t.store.womenBannerKicker}
                </p>
                <p className="font-women-display text-lg sm:text-xl md:text-2xl font-semibold text-[#FBF9F3] mt-0.5 ltr:tracking-[0.04em]">
                  {t.store.womenBannerTitle}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 md:gap-6" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`overflow-hidden animate-pulse border ${
                  isCrimson
                    ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/15'
                    : isForest
                      ? 'rounded-2xl bg-[#FAF8F4] border-[#183630]/15'
                      : isSlate
                        ? 'rounded-2xl bg-[#FAF7F0] border-[#263B4A]/15'
                        : isBronze
                          ? 'rounded-2xl bg-[#FAF6EF] border-[#2F2219]/15'
                          : 'rounded-2xl bg-white border-zinc-200/80'
                }`}
              >
                <div
                  className={`aspect-[4/3] ${
                    isCrimson
                      ? 'bg-[#EAE3D2]'
                      : isForest
                        ? 'bg-[#E3DAC9]'
                        : isSlate
                          ? 'bg-[#EAE1D0]'
                          : isBronze
                            ? 'bg-[#E8DFD1]'
                            : 'bg-zinc-200/80'
                  }`}
                />
                <div className="p-4 space-y-2">
                  <div
                    className={`h-3 w-24 rounded ${
                      isCrimson
                        ? 'bg-[#E2DACA]'
                        : isForest
                          ? 'bg-[#DDD4C1]'
                          : isSlate
                            ? 'bg-[#E0D6C3]'
                            : isBronze
                              ? 'bg-[#DFD4C4]'
                              : 'bg-zinc-200'
                    }`}
                  />
                  <div
                    className={`h-5 w-44 rounded ${
                      isCrimson
                        ? 'bg-[#E2DACA]'
                        : isForest
                          ? 'bg-[#DDD4C1]'
                          : isSlate
                            ? 'bg-[#E0D6C3]'
                            : isBronze
                              ? 'bg-[#DFD4C4]'
                              : 'bg-zinc-200'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            className={`p-8 text-center max-w-md mx-auto border ${
              isCrimson
                ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/18'
                : isForest
                  ? 'rounded-2xl bg-[#FAF8F4] border-[#183630]/18'
                  : isSlate
                    ? 'rounded-2xl bg-[#FAF7F0] border-[#263B4A]/18'
                    : isBronze
                      ? 'rounded-2xl bg-[#FAF6EF] border-[#2F2219]/18'
                      : 'rounded-2xl bg-white border-zinc-200'
            }`}
          >
            <p
              className={`text-sm font-medium ${
                isCrimson
                  ? 'text-[#261114]'
                  : isForest
                    ? 'text-[#112622]'
                    : isSlate
                      ? 'text-[#1B2B36]'
                      : isBronze
                        ? 'text-[#241B15]'
                        : 'text-zinc-900'
              }`}
            >
              {t.store.loadError}
            </p>
            <button
              type="button"
              onClick={() => void loadCatalog()}
              className={`mt-4 min-h-[44px] px-4 py-2 text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isCrimson
                  ? 'rounded-md bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                  : isForest
                    ? 'rounded-xl bg-[#183630] text-[#F2EDE3] hover:bg-[#102621]'
                    : isSlate
                      ? 'rounded-xl bg-[#263B4A] text-[#F4EFE4] hover:bg-[#1D2F3C]'
                      : isBronze
                        ? 'rounded-xl bg-[#2F2219] text-[#F5EFE6] hover:bg-[#1E1510]'
                        : 'rounded-xl bg-zinc-950 text-white hover:bg-zinc-800'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t.store.retry}</span>
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div
            className={`p-8 text-center max-w-md mx-auto border ${
              isCrimson
                ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/18'
                : isForest
                  ? 'rounded-2xl bg-[#FAF8F4] border-[#183630]/18'
                  : isSlate
                    ? 'rounded-2xl bg-[#FAF7F0] border-[#263B4A]/18'
                    : isBronze
                      ? 'rounded-2xl bg-[#FAF6EF] border-[#2F2219]/18'
                      : 'rounded-2xl bg-white border-zinc-200'
            }`}
          >
            <p
              className={`text-base font-semibold ${
                isCrimson
                  ? 'text-[#261114]'
                  : isForest
                    ? 'text-[#112622]'
                    : isSlate
                      ? 'text-[#1B2B36]'
                      : isBronze
                        ? 'text-[#241B15]'
                        : 'text-zinc-950'
              }`}
            >
              {items.length === 0 ? t.store.catalogEmptyTitle : t.store.emptyTitle}
            </p>
            <p
              className={`text-sm mt-1 ${
                isCrimson
                  ? 'text-[#6E5A58]'
                  : isForest
                    ? 'text-[#425B54]'
                    : isSlate
                      ? 'text-[#4D606E]'
                      : isBronze
                        ? 'text-[#6A5542]'
                        : 'text-zinc-500'
              }`}
            >
              {items.length === 0 ? t.store.catalogEmptySubtitle : t.store.emptySubtitle}
            </p>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedSubCategory('All');
                  setSearchQuery('');
                }}
                className={`mt-4 min-h-[44px] px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  isCrimson
                    ? 'rounded-md bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                    : isForest
                      ? 'rounded-xl bg-[#183630] text-[#F2EDE3] hover:bg-[#102621]'
                      : isSlate
                        ? 'rounded-xl bg-[#263B4A] text-[#F4EFE4] hover:bg-[#1D2F3C]'
                        : isBronze
                          ? 'rounded-xl bg-[#2F2219] text-[#F5EFE6] hover:bg-[#1E1510]'
                          : 'rounded-xl bg-zinc-950 text-white hover:bg-zinc-800'
                }`}
              >
                {t.store.resetFilters}
              </button>
            )}
          </div>
        ) : browseMode === 'deck' ? (
          <CardDeckBrowser
            items={filteredItems}
            lang={lang}
            onInspect={onInspectItem}
            onAddToBag={onAddToBag}
          />
        ) : (
          <motion.div
            layout
            className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 md:gap-6"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredItems.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
                  transition={{
                    layout: { type: 'spring', stiffness: 280, damping: 28, mass: 0.85 },
                    opacity: { duration: 0.38, delay: Math.min(idx * 0.04, 0.24), ease: [0.22, 1, 0.36, 1] },
                    y: { duration: 0.44, delay: Math.min(idx * 0.04, 0.24), ease: [0.22, 1, 0.36, 1] },
                    scale: { duration: 0.44, delay: Math.min(idx * 0.04, 0.24), ease: [0.22, 1, 0.36, 1] },
                  }}
                >
                  <ProductCard
                    item={item}
                    lang={lang}
                    galleryOnly={isPochettes}
                    variant={
                      isCrimson
                        ? 'crimson'
                        : isForest
                          ? 'forest'
                          : isSlate
                            ? 'slate'
                            : isBronze
                              ? 'bronze'
                              : 'default'
                    }
                    onInspect={onInspectItem}
                    onAddToBag={onAddToBag}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
        </>
        )}
      </div>
    </section>
  );
}
