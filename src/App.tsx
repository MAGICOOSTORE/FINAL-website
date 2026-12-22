import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BagDrawer } from './components/BagDrawer';
import { GatewayPortal } from './components/GatewayPortal';
import { MobileBottomDock } from './components/MobileBottomDock';
import { NotificationsPage } from './components/NotificationsPage';
import { ProductDetailSheet } from './components/ProductDetailSheet';
import { StoreView } from './components/StoreView';
import { TopBar } from './components/TopBar';
import type {
  AccessoryItem,
  CartEntry,
  OrderAddonId,
  OrderRecord,
  PriceSortOrder,
  StoreCollection,
} from './types/store';
import {
  buildStoreOverview,
  fetchCatalogFromApi,
  fetchPackSettingsFromApi,
  inferDivisionFromCategory,
  type PackSettings,
} from './utils/catalogApi';
import {
  getDirection,
  getTranslations,
  localizeItem,
  parseLanguageFromSearch,
  resolveInitialLanguage,
  type Language,
} from './utils/i18n';
import {
  computeCartSummary,
  createCustomPackCartEntry,
  CUSTOM_PACK_PRICE,
  CUSTOM_PACK_SIZE,
  getCategoriesForItems,
  getSubCategoriesForItems,
  itemBelongsToDivision,
  normalizeOrderAddonIds,
  parseStoreFromSearch,
  syncCartCustomPackPrices,
  toggleOrderAddon,
} from './utils/storeLogic';

const FLOW_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const LANGUAGE_PREFERENCE_STORAGE_KEY = 'magicoo_lang_preference';
const ORDER_ADDONS_STORAGE_KEY = 'magicoo_order_addons';

function getInitialLanguage(): Language {
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(LANGUAGE_PREFERENCE_STORAGE_KEY);
  } catch {
    // Ignore storage access restrictions
  }
  return resolveInitialLanguage(window.location.search, stored);
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [activeView, setActiveView] = useState<'gateway' | StoreCollection>(() => {
    const fromUrl = parseStoreFromSearch(window.location.search);
    return fromUrl ?? 'gateway';
  });
  const [allItems, setAllItems] = useState<AccessoryItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);

  const loadCatalog = useCallback(async () => {
    fetchAbortRef.current?.abort();
    const controller = new AbortController();
    fetchAbortRef.current = controller;

    setCatalogLoading(true);
    setCatalogError(null);

    try {
      const items = await fetchCatalogFromApi(controller.signal);
      if (!controller.signal.aborted) {
        setAllItems(items);
        setCatalogLoading(false);
      }
    } catch (err) {
      if (controller.signal.aborted) {
        return;
      }
      setCatalogError(
        err instanceof Error
          ? err.message
          : 'Unable to retrieve catalog from Google Sheets.'
      );
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
    return () => {
      fetchAbortRef.current?.abort();
    };
  }, [loadCatalog]);

  const [packSettings, setPackSettings] = useState<PackSettings>({
    packPrice: CUSTOM_PACK_PRICE,
    packQty: CUSTOM_PACK_SIZE,
  });

  useEffect(() => {
    const controller = new AbortController();
    void fetchPackSettingsFromApi(controller.signal, {
      packPrice: CUSTOM_PACK_PRICE,
      packQty: CUSTOM_PACK_SIZE,
    }).then((settings) => {
      if (controller.signal.aborted) return;
      setPackSettings(settings);
      setCart((prev) =>
        syncCartCustomPackPrices(prev, settings.packPrice, settings.packQty)
      );
    });
    return () => {
      controller.abort();
    };
  }, []);

  const overview = useMemo(() => buildStoreOverview(allItems), [allItems]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSubCategory, setSelectedSubCategory] = useState('All');
  const availableCategories = useMemo(
    () => getCategoriesForItems(allItems),
    [allItems]
  );
  const availableSubCategories = useMemo(() => {
    const scopedItems =
      activeView === 'gateway'
        ? allItems
        : allItems.filter((item) => itemBelongsToDivision(item, activeView));
    return getSubCategoriesForItems(scopedItems, selectedCategory);
  }, [allItems, activeView, selectedCategory]);

  const [inspectedItem, setInspectedItem] = useState<AccessoryItem | null>(null);
  const [bagOpen, setBagOpen] = useState(
    () => new URLSearchParams(window.location.search).get('page') === 'bag'
  );
  const [notificationsOpen, setNotificationsOpen] = useState(
    () => new URLSearchParams(window.location.search).get('page') === 'privileges'
  );
  const [unreadNotifications, setUnreadNotifications] = useState(() => {
    try {
      if (window.localStorage.getItem('magicoo_notifications_read') === 'true') {
        return 0;
      }
    } catch {
      // Ignore storage access restrictions
    }
    return 3;
  });
  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const stored =
        window.localStorage.getItem('magicoo_cart') ??
        window.localStorage.getItem('sera_cart');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (e) => e && e.item && typeof e.item.id === 'string' && typeof e.quantity === 'number'
          );
        }
      }
    } catch {
      // Ignore storage access restrictions
    }
    return [];
  });
  const [notice, setNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [promoOnly, setPromoOnly] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSortOrder>('default');
  const [packsTab, setPacksTab] = useState<'ready' | 'custom'>('ready');
  const [selectedAddonIds, setSelectedAddonIds] = useState<OrderAddonId[]>(() => {
    try {
      const stored = window.localStorage.getItem(ORDER_ADDONS_STORAGE_KEY);
      if (stored) {
        return normalizeOrderAddonIds(JSON.parse(stored));
      }
    } catch {
      // Ignore storage access restrictions
    }
    return [];
  });

  const t = getTranslations(lang);
  const dir = getDirection(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = t.documentTitle;
  }, [lang, dir, t.documentTitle]);

  useEffect(() => {
    try {
      window.localStorage.setItem('magicoo_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage access restrictions
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        ORDER_ADDONS_STORAGE_KEY,
        JSON.stringify(selectedAddonIds)
      );
    } catch {
      // Ignore storage access restrictions
    }
  }, [selectedAddonIds]);

  useEffect(() => {
    const handlePopState = () => {
      const nextStore = parseStoreFromSearch(window.location.search);
      const pageParam = new URLSearchParams(window.location.search).get('page');
      setActiveView(nextStore ?? 'gateway');
      setBagOpen(pageParam === 'bag');
      setNotificationsOpen(pageParam === 'privileges');
      setInspectedItem(null);
      const nextLang = parseLanguageFromSearch(window.location.search);
      if (nextLang) {
        setLang(nextLang);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANGUAGE_PREFERENCE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage access restrictions
    }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', nextLang);
    window.history.replaceState({}, '', url.toString());
  };

  const navigateTo = (
    view: 'gateway' | StoreCollection,
    options?: { preserveFilters?: boolean }
  ) => {
    if (!options?.preserveFilters && view !== activeView) {
      setSelectedCategory('All');
      setSelectedSubCategory('All');
    }
    if (view !== 'packs') {
      setPacksTab('ready');
    }
    setActiveView(view);
    setInspectedItem(null);
    setBagOpen(false);
    setNotificationsOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    if (view === 'gateway') {
      url.searchParams.delete('store');
      url.searchParams.delete('autostart');
    } else {
      url.searchParams.set('store', view);
    }
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProductPage = (item: AccessoryItem) => {
    setBagOpen(false);
    setNotificationsOpen(false);
    setInspectedItem(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBagPage = () => {
    setInspectedItem(null);
    setNotificationsOpen(false);
    setNotice(null);
    setBagOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.set('page', 'bag');
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openNotificationsPage = () => {
    setUnreadNotifications(0);
    try {
      window.localStorage.setItem('magicoo_notifications_read', 'true');
    } catch {
      // Ignore storage access restrictions
    }
    if (notificationsOpen) {
      closeSubPage();
      return;
    }
    setInspectedItem(null);
    setBagOpen(false);
    setNotice(null);
    setNotificationsOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.set('page', 'privileges');
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeSubPage = () => {
    setInspectedItem(null);
    if (bagOpen || notificationsOpen) {
      setBagOpen(false);
      setNotificationsOpen(false);
      const url = new URL(window.location.href);
      url.searchParams.delete('page');
      window.history.pushState({}, '', url.toString());
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((current) => (current === message ? null : current));
    }, 2400);
  };

  const handleAddToBag = (item: AccessoryItem) => {
    if (item.stock <= 0) return;
    const localizedName = localizeItem(item, lang).name;

    setCart((prev) => {
      const existing = prev.find((entry) => entry.item.id === item.id);
      if (existing) {
        if (existing.quantity >= item.stock) {
          showNotice(t.notices.maxStockReached(localizedName));
          return prev;
        }
        return prev.map((entry) =>
          entry.item.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
    showNotice(t.notices.addedToBag(localizedName));
  };

  const handleAddCustomPack = (selectedItems: AccessoryItem[]) => {
    if (selectedItems.length !== packSettings.packQty) return;
    const packEntry = createCustomPackCartEntry(selectedItems, {
      titlePrefix: t.packTabs.customPackPrefix,
      packPrice: packSettings.packPrice,
      packQty: packSettings.packQty,
    });

    const existing = cart.find((entry) => entry.item.id === packEntry.item.id);
    if (existing && existing.quantity >= packEntry.item.stock) {
      showNotice(t.notices.maxStockReached(packEntry.item.name));
      return;
    }

    setCart((prev) => {
      const current = prev.find((entry) => entry.item.id === packEntry.item.id);
      if (current) {
        if (current.quantity >= packEntry.item.stock) {
          return prev;
        }
        return prev.map((entry) =>
          entry.item.id === packEntry.item.id
            ? {
                ...entry,
                item: {
                  ...entry.item,
                  price: packEntry.item.price,
                  originalPrice: packEntry.item.originalPrice,
                },
                quantity: entry.quantity + 1,
              }
            : entry
        );
      }
      return [...prev, packEntry];
    });
    showNotice(t.notices.packAddedToBag(packEntry.item.price));
  };

  const handleOrderPromoItem = (item: AccessoryItem) => {
    if (item.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((entry) => entry.item.id === item.id);
      if (existing) {
        if (existing.quantity >= item.stock) {
          return prev;
        }
        return prev.map((entry) =>
          entry.item.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
    openBagPage();
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) => {
          if (entry.item.id !== id) return entry;
          const nextQty = Math.min(entry.item.stock, entry.quantity + delta);
          return { ...entry, quantity: nextQty };
        })
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((entry) => entry.item.id !== id));
  };

  const handleToggleAddon = (addonId: OrderAddonId) => {
    setSelectedAddonIds((prev) => toggleOrderAddon(prev, addonId));
  };

  const handleOrderComplete = (_order: OrderRecord) => {
    setCart([]);
    setSelectedAddonIds([]);
    try {
      window.localStorage.removeItem('magicoo_cart');
      window.localStorage.removeItem('sera_cart');
      window.localStorage.removeItem(ORDER_ADDONS_STORAGE_KEY);
    } catch {
      // Ignore storage access restrictions
    }
  };

  const cartSummary = computeCartSummary(cart, undefined, selectedAddonIds);
  const inspectedEffectiveDivision =
    inspectedItem &&
    activeView !== 'gateway' &&
    itemBelongsToDivision(inspectedItem, activeView)
      ? activeView
      : inspectedItem?.division ?? null;
  const isWomenTheme =
    inspectedEffectiveDivision === 'women' ||
    (inspectedItem === null && activeView === 'women');
  const isMenTheme =
    inspectedEffectiveDivision === 'men' ||
    (inspectedItem === null && activeView === 'men');
  const isPochettesTheme =
    inspectedEffectiveDivision === 'pochettes' ||
    (inspectedItem === null && activeView === 'pochettes');
  const isPacksTheme =
    inspectedEffectiveDivision === 'packs' ||
    (inspectedItem === null && activeView === 'packs');
  const activeTheme: 'neutral' | 'men' | 'women' | 'pochettes' | 'packs' = isWomenTheme
    ? 'women'
    : isMenTheme
      ? 'men'
      : isPochettesTheme
        ? 'pochettes'
        : isPacksTheme
          ? 'packs'
          : 'neutral';
  const currentDockView: 'gateway' | StoreCollection | 'bag' = bagOpen
    ? 'bag'
    : activeView;
  const isCustomPackActive =
    activeView === 'packs' &&
    packsTab === 'custom' &&
    !bagOpen &&
    !notificationsOpen &&
    !inspectedItem;
  const bagBackLabel =
    activeView === 'men'
      ? t.pdp.backToStore(t.store.menTitle)
      : activeView === 'women'
        ? t.pdp.backToStore(t.store.womenTitle)
        : activeView === 'pochettes'
          ? t.pdp.backToStore(t.pochettes.heading)
          : activeView === 'packs'
            ? t.pdp.backToStore(t.store.packsTitle)
            : t.nav.backToCollections;

  return (
    <div
      dir={dir}
      className={`min-h-screen flex flex-col transition-colors duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isWomenTheme
          ? 'bg-[#F4EFE2] text-[#261114] selection:bg-[#4A1C21] selection:text-[#F7F3E9]'
          : isMenTheme
            ? 'bg-[#F2EDE3] text-[#112622] selection:bg-[#183630] selection:text-[#E3DAC9]'
            : isPochettesTheme
              ? 'bg-[#F4EFE4] text-[#1B2B36] selection:bg-[#263B4A] selection:text-[#F4EFE4]'
              : isPacksTheme
                ? 'bg-[#F4EEE4] text-[#241B15] selection:bg-[#2F2219] selection:text-[#F5EFE6]'
                : 'bg-[#F4EFE2] text-[#241B15] selection:bg-[#2F2219] selection:text-[#F5EFE6]'
      }`}
    >
      <TopBar
        activeView={currentDockView}
        cartCount={cartSummary.totalQuantity}
        lang={lang}
        isWomenTheme={isWomenTheme}
        theme={activeTheme}
        showBack={Boolean(inspectedItem || bagOpen || notificationsOpen)}
        onBack={
          inspectedItem || bagOpen || notificationsOpen
            ? closeSubPage
            : () => navigateTo('gateway')
        }
        onNavigate={navigateTo}
        onOpenBag={openBagPage}
        notificationCount={unreadNotifications}
        onOpenNotifications={openNotificationsPage}
        onChangeLanguage={handleLanguageChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setSelectedSubCategory('All');
          if (cat === 'All') {
            if (activeView === 'gateway') {
              const firstDivision: StoreCollection =
                overview.men.itemCount > 0
                  ? 'men'
                  : overview.women.itemCount > 0
                    ? 'women'
                    : overview.pochettes && overview.pochettes.itemCount > 0
                      ? 'pochettes'
                      : overview.packs && overview.packs.itemCount > 0
                        ? 'packs'
                        : 'men';
              navigateTo(firstDivision, { preserveFilters: true });
            }
            return;
          }
          const targetDivision = inferDivisionFromCategory(cat);
          if (activeView !== targetDivision) {
            navigateTo(targetDivision, { preserveFilters: true });
          }
        }}
        categories={availableCategories}
        selectedSubCategory={selectedSubCategory}
        onSelectSubCategory={setSelectedSubCategory}
        subCategories={availableSubCategories}
        onInspectItem={openProductPage}
        liveSearchItems={allItems}
        promoOnly={promoOnly}
        onTogglePromoOnly={() => setPromoOnly(!promoOnly)}
        priceSort={priceSort}
        onSelectPriceSort={setPriceSort}
        menCount={overview.men.itemCount}
        womenCount={overview.women.itemCount}
        pochettesCount={overview.pochettes?.itemCount ?? 0}
        packsCount={overview.packs?.itemCount ?? 0}
      />

      <main className="flex-1 relative overflow-x-clip">
        <AnimatePresence mode="popLayout" initial={false}>
          {bagOpen ? (
            <motion.div
              key="bag-page"
              className="w-full"
              initial={{ opacity: 0, y: 18, scale: 1.012 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.45, ease: FLOW_EASE }}
            >
              <BagDrawer
                entries={cart}
                lang={lang}
                isWomenTheme={isWomenTheme}
                theme={activeTheme}
                backLabel={bagBackLabel}
                onChangeLanguage={handleLanguageChange}
                onClose={closeSubPage}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                selectedAddonIds={selectedAddonIds}
                onToggleAddon={handleToggleAddon}
                onOrderComplete={handleOrderComplete}
              />
            </motion.div>
          ) : notificationsOpen ? (
            <motion.div
              key="notifications-page"
              className="w-full"
              initial={{ opacity: 0, y: 18, scale: 1.012 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.45, ease: FLOW_EASE }}
            >
              <NotificationsPage
                lang={lang}
                isWomenTheme={isWomenTheme}
                theme={activeTheme}
                unreadCount={unreadNotifications}
                backLabel={bagBackLabel}
                allItems={allItems}
                onMarkAllRead={() => setUnreadNotifications(0)}
                onClose={closeSubPage}
                onInspectItem={openProductPage}
                onNavigateDivision={(division) => navigateTo(division)}
              />
            </motion.div>
          ) : inspectedItem ? (
            <motion.div
              key={`product-${inspectedItem.id}`}
              className="w-full"
              initial={{ opacity: 0, y: 18, scale: 1.012 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.45, ease: FLOW_EASE }}
            >
              <ProductDetailSheet
                item={inspectedItem}
                activeDivision={activeView === 'gateway' ? undefined : activeView}
                lang={lang}
                cartCount={cartSummary.totalQuantity}
                onChangeLanguage={handleLanguageChange}
                onClose={closeSubPage}
                onAddToBag={handleAddToBag}
                onOpenBag={openBagPage}
              />
            </motion.div>
          ) : activeView === 'gateway' ? (
            <motion.div
              key="gateway"
              className="w-full"
              initial={{ opacity: 0, y: 18, scale: 1.01 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.48, ease: FLOW_EASE }}
            >
              <GatewayPortal
                overview={overview}
                lang={lang}
                loading={catalogLoading}
                error={catalogError}
                onRetry={() => void loadCatalog()}
                onChangeLanguage={handleLanguageChange}
                onSelectDivision={(division) => navigateTo(division)}
                onInspectItem={openProductPage}
                onAddToBag={handleAddToBag}
                onOrderItem={handleOrderPromoItem}
              />
            </motion.div>
          ) : (
            <motion.div
              key={activeView}
              className="w-full"
              initial={{ opacity: 0, y: 18, scale: 1.01 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.48, ease: FLOW_EASE }}
            >
              <StoreView
                division={activeView}
                allItems={allItems}
                loading={catalogLoading}
                error={catalogError}
                onRetry={() => void loadCatalog()}
                lang={lang}
                onChangeLanguage={handleLanguageChange}
                onSwitchDivision={(division) => navigateTo(division)}
                onInspectItem={openProductPage}
                onAddToBag={handleAddToBag}
                onOrderItem={handleOrderPromoItem}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                selectedSubCategory={selectedSubCategory}
                onSelectSubCategory={setSelectedSubCategory}
                promoOnly={promoOnly}
                priceSort={priceSort}
                packsTab={packsTab}
                onPacksTabChange={setPacksTab}
                customPackPrice={packSettings.packPrice}
                customPackQty={packSettings.packQty}
                onAddCustomPack={handleAddCustomPack}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Desktop Footer */}
      <footer
        className={`hidden md:block border-t transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCustomPackActive ? 'pb-20' : ''
        } ${
          isWomenTheme
            ? 'border-[#4A1C21]/15 bg-[#EFEAD8]'
            : isMenTheme
              ? 'border-[#183630]/15 bg-[#E3DAC9]'
              : isPochettesTheme
                ? 'border-[#263B4A]/15 bg-[#EAE1D0]'
                : isPacksTheme
                  ? 'border-[#2F2219]/15 bg-[#EAE0D0]'
                  : 'border-[#2F2219]/15 bg-[#EAE0D0]'
        }`}
      >
        <div
          className={`max-w-6xl mx-auto px-8 py-6 flex items-center justify-between text-xs ${
            isWomenTheme
              ? 'text-[#6E5A58]'
              : isMenTheme
                ? 'text-[#3B524C]'
                : isPochettesTheme
                  ? 'text-[#3B5160]'
                  : isPacksTheme
                    ? 'text-[#59483B]'
                    : 'text-[#59483B]'
          }`}
        >
          <span>{t.footer.brand}</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigateTo('men')}
              className={`transition-colors cursor-pointer ${
                isWomenTheme
                  ? 'hover:text-[#4A1C21]'
                  : isMenTheme
                    ? 'hover:text-[#183630]'
                    : isPochettesTheme
                      ? 'hover:text-[#985527]'
                      : isPacksTheme
                        ? 'hover:text-[#2F2219]'
                        : 'hover:text-[#2F2219]'
              }`}
            >
              {t.footer.men}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('women')}
              className={`transition-colors cursor-pointer ${
                isWomenTheme
                  ? 'hover:text-[#4A1C21]'
                  : isMenTheme
                    ? 'hover:text-[#183630]'
                    : isPochettesTheme
                      ? 'hover:text-[#985527]'
                      : isPacksTheme
                        ? 'hover:text-[#2F2219]'
                        : 'hover:text-[#2F2219]'
              }`}
            >
              {t.footer.women}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('pochettes')}
              className={`transition-colors cursor-pointer ${
                isWomenTheme
                  ? 'hover:text-[#4A1C21]'
                  : isMenTheme
                    ? 'hover:text-[#183630]'
                    : isPochettesTheme
                      ? 'hover:text-[#985527]'
                      : isPacksTheme
                        ? 'hover:text-[#2F2219]'
                        : 'hover:text-[#2F2219]'
              }`}
            >
              {t.footer.pochettes}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('packs')}
              className={`transition-colors cursor-pointer ${
                isWomenTheme
                  ? 'hover:text-[#4A1C21]'
                  : isMenTheme
                    ? 'hover:text-[#183630]'
                    : isPochettesTheme
                      ? 'hover:text-[#985527]'
                      : isPacksTheme
                        ? 'hover:text-[#2F2219]'
                        : 'hover:text-[#2F2219]'
              }`}
            >
              {t.footer.packs}
            </button>
          </div>
        </div>
      </footer>

      {!isCustomPackActive && (
        <MobileBottomDock
          activeView={currentDockView}
          cartCount={cartSummary.totalQuantity}
          lang={lang}
          isWomenTheme={isWomenTheme}
          theme={activeTheme}
          onNavigate={navigateTo}
          onOpenBag={openBagPage}
        />
      )}

      {/* Ephemeral Add-to-Bag Feedback Banner */}
      <AnimatePresence>
        {notice && !bagOpen && (
          <motion.button
            type="button"
            onClick={openBagPage}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            role="status"
            aria-live="polite"
            className={`fixed ${
              isCustomPackActive ? 'bottom-36 md:bottom-24' : 'bottom-16 md:bottom-6'
            } left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl text-xs font-medium shadow-lg whitespace-nowrap cursor-pointer ${
              isWomenTheme
                ? 'bg-[#4A1C21] text-[#F7F3E9] ring-1 ring-[#4A1C21]/20'
                : isMenTheme
                  ? 'bg-[#183630] text-[#F2EDE3] ring-1 ring-[#E5C690]/45'
                  : isPochettesTheme
                    ? 'bg-[#263B4A] text-[#F4EFE4] ring-1 ring-[#C78A54]/55'
                    : isPacksTheme
                      ? 'bg-[#2F2219] text-[#F5EFE6] ring-1 ring-[#E5C690]/45'
                      : 'bg-[#2F2219] text-[#F5EFE6] ring-1 ring-[#E5C690]/45'
            }`}
          >
            {notice}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
