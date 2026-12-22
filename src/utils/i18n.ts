import type {
  AccessoryItem,
  CheckoutCustomer,
  OrderAddonId,
  StoreCollection,
} from '../types/store';

export type Language = 'en' | 'fr' | 'ar';

export const DEFAULT_LANGUAGE: Language = 'fr';

export interface LanguageOption {
  code: Language;
  shortLabel: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'fr', shortLabel: 'FR', nativeLabel: 'Français', dir: 'ltr' },
  { code: 'en', shortLabel: 'EN', nativeLabel: 'English', dir: 'ltr' },
  { code: 'ar', shortLabel: 'AR', nativeLabel: 'العربية', dir: 'rtl' },
];

export interface LocalizedCatalogFields {
  name: string;
  category: string;
  editionLabel: string;
  material: string;
  finish: string;
  dimensions: string;
  description: string;
}

export interface TranslationBundle {
  documentTitle: string;
  languageGroupLabel: string;
  nav: {
    primaryAria: string;
    mobileAria: string;
    collections: string;
    menAccessories: string;
    womenArticles: string;
    mobilePochettes: string;
    packsCollection: string;
    explore: string;
    menShort: string;
    womenShort: string;
    pochettesShort: string;
    packsShort: string;
    bag: string;
    backToCollections: string;
    openBagAria: (count: number) => string;
  };
  gateway: {
    kicker: string;
    heading: string;
    subtitle: string;
    menTitle: string;
    menSubtitle: string;
    menCountLabel: (count: number) => string;
    menPortalAria: (count: number) => string;
    menImageAlt: string;
    womenTitle: string;
    womenSubtitle: string;
    womenCountLabel: (count: number) => string;
    womenPortalAria: (count: number) => string;
    womenImageAlt: string;
    pochettesTitle: string;
    pochettesSubtitle: string;
    pochettesCountLabel: (count: number) => string;
    pochettesPortalAria: (count: number) => string;
    pochettesImageAlt: string;
    packsTitle: string;
    packsSubtitle: string;
    packsCountLabel: (count: number) => string;
    packsPortalAria: (count: number) => string;
    packsImageAlt: string;
  };
  pochettes: {
    kicker: string;
    heading: string;
    subtitle: string;
    unisex: string;
    filterAria: string;
    filterAll: string;
    filterMen: string;
    filterWomen: string;
    piecesCount: (count: number) => string;
  };
  store: {
    menTitle: string;
    menSubtitle: string;
    womenTitle: string;
    womenSubtitle: string;
    packsTitle: string;
    packsSubtitle: string;
    womenBannerKicker: string;
    womenBannerTitle: string;
    piecesCount: (count: number) => string;
    divisionGroupAria: string;
    browseStyleGroupAria: string;
    deckMode: string;
    gridMode: string;
    searchOpenAria: string;
    searchCloseAria: string;
    searchPlaceholder: (title: string) => string;
    categoryFilterAria: string;
    subCategoryFilterAria: string;
    subCategoryLabel: string;
    filterTitle: string;
    filterSortLabel: string;
    sortDefault: string;
    sortExpensiveToCheap: string;
    sortCheapToExpensive: string;
    filterPromoTitle: string;
    filterPromoDesc: string;
    filterCategoryLabel: string;
    filterReset: string;
    filterApply: string;
    loadError: string;
    retry: string;
    emptyTitle: string;
    emptySubtitle: string;
    catalogEmptyTitle: string;
    catalogEmptySubtitle: string;
    resetFilters: string;
  };
  promo: {
    kicker: string;
    heroLead: string;
    heroAccent: string;
    heading: string;
    subtitle: string;
    shopPieceCta: string;
    upToLabel: string;
    offLabel: string;
    saveLabel: string;
    leftLabel: string;
    pieceLabel: string;
    trustAuthentic: string;
    trustShipping: string;
    trustCod: string;
    articlesCount: (count: number) => string;
    discountLabel: (pct: number) => string;
    promoBadge: string;
    orderNow: string;
    viewOffer: string;
    zoneAria: string;
    railAria: string;
  };
  card: {
    inspectAria: (name: string) => string;
    addAria: (name: string) => string;
    details: string;
    addToBag: string;
    addShort: string;
    soldOut: string;
    outShort: string;
    prev: string;
    next: string;
    prevAria: string;
    nextAria: string;
    deckPositionAria: string;
    showPieceAria: (index: number, name: string) => string;
    photoGalleryAria: string;
    selectPhotoAria: (index: number, total: number) => string;
    specimenFallback: string;
  };
  pdp: {
    closeAria: string;
    backToStore: (storeName: string) => string;
    availableCount: (count: number) => string;
    outOfStock: string;
    material: string;
    finish: string;
    dimensions: string;
    addToBagWithPrice: (price: string) => string;
  };
  bag: {
    title: string;
    confirmedTitle: string;
    closeAria: string;
    pieceCount: (count: number) => string;
    freeDeliveryUnlocked: string;
    addMoreForFreeDelivery: (amount: string) => string;
    emptyTitle: string;
    emptySubtitle: string;
    removeAria: (name: string) => string;
    decreaseQtyAria: (name: string) => string;
    increaseQtyAria: (name: string) => string;
    subtotal: string;
    delivery: string;
    free: string;
    totalCod: string;
    checkoutHeading: string;
    fullName: string;
    fullNamePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    address: string;
    addressPlaceholder: string;
    city: string;
    cityPlaceholder: string;
    confirmingOrder: string;
    confirmOrderLabel: string;
    confirmOrderWithPrice: (price: string) => string;
    sendWhatsappCta: string;
    whatsappPromptNote: string;
    genericOrderError: string;
    orderConfirmedBanner: (orderNumber: string) => string;
    orderConfirmedStatus: string;
    supportContactSoonTitle: string;
    supportContactSoon: string;
    deliveryRecipient: string;
    continueBrowsing: string;
    addons: {
      heading: string;
      optionalNote: string;
      summaryLabel: string;
      packTitle: string;
      includedItems: string[];
      items: Record<OrderAddonId, string>;
    };
    validationErrors: Record<keyof CheckoutCustomer, string>;
  };
  packTabs: {
    tablistAria: string;
    readyTab: string;
    customTab: (price: number, qty: number) => string;
    customHeading: (price: number, qty: number) => string;
    customSubtitle: (price: number, qty: number) => string;
    availableCount: (count: number) => string;
    filterAll: string;
    filterAria: string;
    progressLabel: (count: number, max: number) => string;
    progressComplete: (price: number, qty: number) => string;
    addPackCta: (price: number) => string;
    chooseLabel: string;
    selectedLabel: string;
    packFullLabel: string;
    clearSelection: string;
    emptySlotAria: (index: number) => string;
    removeSlotAria: (name: string) => string;
    toggleItemAria: (name: string, selected: boolean) => string;
    customPackPrefix: string;
    packBadgeLabel: (qty: number) => string;
    savingsLabel: (amount: number) => string;
    emptyTitle: string;
    emptySubtitle: string;
    noMatchesTitle: string;
    noMatchesSubtitle: string;
  };
  notices: {
    addedToBag: (name: string) => string;
    packAddedToBag: (price: number) => string;
    maxStockReached: (name: string) => string;
  };
  footer: {
    brand: string;
    men: string;
    women: string;
    pochettes: string;
    packs: string;
  };
  categories: Record<string, string>;
  items: Record<string, LocalizedCatalogFields>;
}

const BUNDLES: Record<Language, TranslationBundle> = {
  en: {
    documentTitle: 'MAGICOO — Mobile Accessories Atelier',
    languageGroupLabel: 'Language selector',
    nav: {
      primaryAria: 'Primary navigation',
      mobileAria: 'Mobile navigation',
      collections: 'Collections',
      menAccessories: 'Men Accessories',
      womenArticles: 'Women Articles',
      mobilePochettes: 'Mobile Pochettes',
      packsCollection: 'Packs',
      explore: 'Explore',
      menShort: 'Men',
      womenShort: 'Women',
      pochettesShort: 'Pochettes',
      packsShort: 'Packs',
      bag: 'Bag',
      backToCollections: 'Back to collections',
      openBagAria: (count) => `Open shopping bag, ${count} items`,
    },
    gateway: {
      kicker: 'Curated Single-Piece Editions',
      heading: 'Select Your Collection',
      subtitle:
        "Tap a portal card to enter its dedicated catalog—Men's accessories, Women's articles, Mobile Pochettes, or Packs.",
      menTitle: 'Men — Accessories',
      menSubtitle: 'Architectural watches, titanium eyewear, leather & cuffs.',
      menCountLabel: (count) => `${count} single items`,
      menPortalAria: (count) => `Enter Men Accessories store, ${count} single items`,
      menImageAlt:
        "Men's minimalist chronograph watch, titanium cuff, and calfskin cardholder",
      womenTitle: 'Women — Articles',
      womenSubtitle: 'Baroque pearl hoops, micro clutches, Como silk & eyewear.',
      womenCountLabel: (count) => `${count} single articles`,
      womenPortalAria: (count) => `Enter Women Articles store, ${count} single articles`,
      womenImageAlt:
        "Women's baroque pearl earrings, structured ivory clutch, and silk scarf",
      pochettesTitle: 'Mobile Pochettes',
      pochettesSubtitle: 'Unisex soft-touch liquid silicone cases for iPhone 17 Pro & Pro Max.',
      pochettesCountLabel: (count) =>
        `${count} ${count === 1 ? 'single pochette' : 'single pochettes'}`,
      pochettesPortalAria: (count) =>
        `Enter Mobile Pochettes collection, ${count} ${count === 1 ? 'single pochette' : 'single pochettes'}`,
      pochettesImageAlt:
        'Matte black and warm cognac calfskin mobile pochettes on a travertine plinth',
      packsTitle: 'PACKS',
      packsSubtitle: 'Curated gift coffrets and coordinated atelier sets.',
      packsCountLabel: (count) => `${count} ${count === 1 ? 'pack' : 'packs'}`,
      packsPortalAria: (count) =>
        `Enter Packs collection, ${count} ${count === 1 ? 'pack' : 'packs'}`,
      packsImageAlt:
        'Luxury suede-lined presentation gift pack with minimalist eyewear, timepiece, and leather cardholder',
    },
    pochettes: {
      kicker: 'Atelier Carry · Phone Pouches',
      heading: 'Mobile Pochettes',
      subtitle: 'Tap any pochette to view product details and order.',
      unisex: 'Unisex',
      filterAria: 'Filter mobile pochettes by division',
      filterAll: 'All',
      filterMen: 'Men',
      filterWomen: 'Women',
      piecesCount: (count) => `${count} ${count === 1 ? 'pochette' : 'pochettes'}`,
    },
    store: {
      menTitle: "Men's Accessories",
      menSubtitle: 'Dedicated single-piece men’s catalog',
      womenTitle: "Women's Articles",
      womenSubtitle: 'Dedicated single-piece women’s catalog',
      packsTitle: 'PACKS',
      packsSubtitle: 'Curated coffrets & luxury bundle editions',
      womenBannerKicker: 'Nocturne Atelier Edition',
      womenBannerTitle: 'Sculpted Single-Article Creations',
      piecesCount: (count) => `${count} pieces`,
      divisionGroupAria: 'Store division',
      browseStyleGroupAria: 'Browse style',
      deckMode: 'Deck',
      gridMode: 'Grid',
      searchOpenAria: 'Search catalog',
      searchCloseAria: 'Close search',
      searchPlaceholder: (title) =>
        `Search ${title.toLowerCase()} by name, material, or SKU...`,
      categoryFilterAria: 'Filter by category',
      subCategoryFilterAria: 'Filter by sub-category',
      subCategoryLabel: 'Sub-category',
      filterTitle: 'Filter & Sort',
      filterSortLabel: 'Price Order',
      sortDefault: 'Featured',
      sortExpensiveToCheap: 'Expensive → Cheap',
      sortCheapToExpensive: 'Cheap → Expensive',
      filterPromoTitle: 'Promotional Pieces Only',
      filterPromoDesc: 'Show active discounted creations',
      filterCategoryLabel: 'Category',
      filterReset: 'Reset All',
      filterApply: 'Apply Filters',
      loadError: 'Unable to load store items right now.',
      retry: 'Retry',
      emptyTitle: 'No matching pieces',
      emptySubtitle: 'Try clearing your category filter or search query.',
      catalogEmptyTitle: 'No products in this collection',
      catalogEmptySubtitle: 'Products added to this collection will appear here.',
      resetFilters: 'Reset Filters',
    },
    promo: {
      kicker: 'Limited Time Only',
      heroLead: 'Elevate Your',
      heroAccent: 'Style Today',
      heading: 'Promotional Editions',
      subtitle: 'Curated single-piece editions. Timeless design. Seasonal privilege pricing.',
      shopPieceCta: 'Shop the Piece',
      upToLabel: 'Up to',
      offLabel: 'Off',
      saveLabel: 'Save',
      leftLabel: 'Left',
      pieceLabel: 'Edition',
      trustAuthentic: 'Authentic Single Piece',
      trustShipping: 'Free Delivery',
      trustCod: 'Cash on Delivery',
      articlesCount: (count) => `${count} promo ${count === 1 ? 'article' : 'articles'}`,
      discountLabel: (pct) => `-${pct}%`,
      promoBadge: 'PROMO',
      orderNow: 'Order Now',
      viewOffer: 'View Offer',
      zoneAria: 'Promotional articles',
      railAria: 'Promotional articles showcase',
    },
    card: {
      inspectAria: (name) => `Inspect ${name}`,
      addAria: (name) => `Add ${name} to bag`,
      details: 'Details',
      addToBag: 'Add to Bag',
      addShort: 'Add',
      soldOut: 'Sold Out',
      outShort: 'Out',
      prev: 'Prev',
      next: 'Next',
      prevAria: 'Previous piece',
      nextAria: 'Next piece',
      deckPositionAria: 'Deck position',
      showPieceAria: (index, name) => `Show piece ${index}: ${name}`,
      photoGalleryAria: 'Product photos',
      selectPhotoAria: (index, total) => `View photo ${index} of ${total}`,
      specimenFallback: 'Studio Specimen',
    },
    pdp: {
      closeAria: 'Close product details',
      backToStore: (storeName) => `Back to ${storeName}`,
      availableCount: (count) => `${count} available`,
      outOfStock: 'Out of stock',
      material: 'Material',
      finish: 'Finish',
      dimensions: 'Dimensions',
      addToBagWithPrice: (price) => `Add to Bag — ${price}`,
    },
    bag: {
      title: 'Your Bag',
      confirmedTitle: 'Order Confirmed',
      closeAria: 'Close shopping bag',
      pieceCount: (count) => `${count} piece${count === 1 ? '' : 's'}`,
      freeDeliveryUnlocked: 'Complimentary insured courier delivery unlocked.',
      addMoreForFreeDelivery: (amount) => `Add ${amount} more for free delivery.`,
      emptyTitle: 'Your bag is empty',
      emptySubtitle:
        "Explore Men's Accessories or Women's Articles and add single pieces to your bag.",
      removeAria: (name) => `Remove ${name}`,
      decreaseQtyAria: (name) => `Decrease quantity for ${name}`,
      increaseQtyAria: (name) => `Increase quantity for ${name}`,
      subtotal: 'Subtotal',
      delivery: 'Delivery',
      free: 'Free',
      totalCod: 'Total (Cash on Delivery)',
      checkoutHeading: 'Express Cash-on-Delivery Details',
      fullName: 'Full Name',
      fullNamePlaceholder: 'e.g. Nadia Mansouri',
      phone: 'Phone Number',
      phonePlaceholder: 'e.g. +1 555 234 5678',
      address: 'Street Address',
      addressPlaceholder: '42 Rue Royal',
      city: 'City',
      cityPlaceholder: 'Casablanca',
      confirmingOrder: 'Preparing WhatsApp Order...',
      confirmOrderLabel: 'Confirm via WhatsApp',
      confirmOrderWithPrice: (price) => `Confirm Order · ${price}`,
      sendWhatsappCta: 'Send Order on WhatsApp',
      whatsappPromptNote: 'Tap below to send your order details directly on WhatsApp.',
      genericOrderError: 'Could not complete order.',
      orderConfirmedBanner: (orderNumber) => `Order #${orderNumber} Ready`,
      orderConfirmedStatus: 'Tap Send Order on WhatsApp to finalize your Cash-on-Delivery dispatch.',
      supportContactSoonTitle: 'Thank you for your order',
      supportContactSoon: 'Our support team will contact you soon to confirm your delivery.',
      deliveryRecipient: 'Delivery Recipient',
      continueBrowsing: 'Continue Browsing',
      addons: {
        heading: 'Optional Pack',
        optionalNote: '+20 DHS',
        summaryLabel: 'Cleaning Pack',
        packTitle: 'Cleaning Pack',
        includedItems: ['Chiffon de nettoyage', 'Liquide de nettoyage', 'Boîte'],
        items: {
          cleaning_pack: 'Cleaning Pack',
        },
      },
      validationErrors: {
        fullName: 'Please enter your full name.',
        phone: 'Please enter a valid contact phone number.',
        address: 'Please enter your street delivery address.',
        city: 'Please enter your city.',
      },
    },
    packTabs: {
      tablistAria: 'Packs sections',
      readyTab: 'Ready Packs',
      customTab: (price, qty) => `Build a Pack (${qty} = ${price} DHS)`,
      customHeading: (price, qty) =>
        `Build Your Pack (${qty} ${qty === 1 ? 'piece' : 'pieces'} = ${price} DHS)`,
      customSubtitle: (price, qty) =>
        `Select any ${qty} individual ${qty === 1 ? 'product' : 'products'} from the store in one click for a fixed price of ${price} DHS.`,
      availableCount: (count) => `${count} available ${count === 1 ? 'product' : 'products'}`,
      filterAll: 'All',
      filterAria: 'Filter products by section',
      progressLabel: (count, max) =>
        `${count}/${max} ${max === 1 ? 'product' : 'products'} selected`,
      progressComplete: (price, qty) => `${qty}/${qty}: Pack complete at ${price} DHS!`,
      addPackCta: (price) => `Add Pack to Bag (${price} DHS)`,
      chooseLabel: 'Select',
      selectedLabel: 'Selected',
      packFullLabel: 'Pack full',
      clearSelection: 'Clear',
      emptySlotAria: (index) => `Empty pack slot ${index}`,
      removeSlotAria: (name) => `Remove ${name} from pack`,
      toggleItemAria: (name, selected) =>
        selected ? `Remove ${name} from your pack` : `Add ${name} to your pack`,
      customPackPrefix: 'Custom Pack',
      packBadgeLabel: (qty) => `Pack · ${qty} ${qty === 1 ? 'product' : 'products'}`,
      savingsLabel: (amount) => `Save ${Math.round(amount)} DHS`,
      emptyTitle: 'No individual products available yet',
      emptySubtitle:
        'Individual products added to your store catalog will appear here automatically.',
      noMatchesTitle: 'No matching products',
      noMatchesSubtitle: 'Try clearing your search or switching sections.',
    },
    notices: {
      addedToBag: (name) => `Added ${name} to bag`,
      packAddedToBag: (price) => `Custom pack (${price} DHS) added to bag`,
      maxStockReached: (name) => `Maximum available stock reached for ${name}`,
    },
    footer: {
      brand: 'MAGICOO Accessories Atelier',
      men: "Men's Accessories",
      women: "Women's Articles",
      pochettes: 'Mobile Pochettes',
      packs: 'PACKS',
    },
    categories: {
      All: 'All',
      Timepieces: 'Timepieces',
      Eyewear: 'Eyewear',
      Wristwear: 'Wristwear',
      Leather: 'Leather',
      Rings: 'Rings',
      Jewelry: 'Jewelry',
      'Leather Goods': 'Leather Goods',
      Silk: 'Silk',
      'Hair Articles': 'Hair Articles',
      'Phone Pouches': 'Phone Pouches',
      Packs: 'Packs',
    },
    items: {},
  },

  fr: {
    documentTitle: "MAGICOO — Atelier d'Accessoires Mobile",
    languageGroupLabel: 'Sélecteur de langue',
    nav: {
      primaryAria: 'Navigation principale',
      mobileAria: 'Navigation mobile',
      collections: 'Collections',
      menAccessories: 'Accessoires Homme',
      womenArticles: 'Articles Femme',
      mobilePochettes: 'Pochettes Mobile',
      packsCollection: 'PACKS',
      explore: 'Explorer',
      menShort: 'Homme',
      womenShort: 'Femme',
      pochettesShort: 'Pochettes',
      packsShort: 'Packs',
      bag: 'Panier',
      backToCollections: 'Retour aux collections',
      openBagAria: (count) => `Ouvrir le panier, ${count} articles`,
    },
    gateway: {
      kicker: 'Éditions Pièce Unique',
      heading: 'Choisissez Votre Collection',
      subtitle:
        'Touchez une carte pour entrer dans son catalogue dédié — accessoires homme, articles femme, pochettes mobile ou packs.',
      menTitle: 'Homme — Accessoires',
      menSubtitle: 'Montres architecturales, lunettes en titane, cuir et manchettes.',
      menCountLabel: (count) => `${count} pièces uniques`,
      menPortalAria: (count) =>
        `Entrer dans la boutique Accessoires Homme, ${count} pièces uniques`,
      menImageAlt:
        'Montre chronographe minimaliste pour homme, bracelet en titane et porte-cartes en cuir',
      womenTitle: 'Femme — Articles',
      womenSubtitle: 'Créoles perles baroques, mini pochettes, soie de Côme et lunettes.',
      womenCountLabel: (count) => `${count} articles uniques`,
      womenPortalAria: (count) =>
        `Entrer dans la boutique Articles Femme, ${count} articles uniques`,
      womenImageAlt:
        "Boucles d'oreilles perles baroques pour femme, pochette ivoire structurée et foulard en soie",
      pochettesTitle: 'Pochettes Mobile',
      pochettesSubtitle: 'Coques unisexes en silicone doux pour iPhone 17 Pro & Pro Max.',
      pochettesCountLabel: (count) =>
        `${count} ${count === 1 ? 'pochette unique' : 'pochettes uniques'}`,
      pochettesPortalAria: (count) =>
        `Entrer dans la collection Pochettes Mobile, ${count} ${count === 1 ? 'pochette unique' : 'pochettes uniques'}`,
      pochettesImageAlt:
        'Pochettes téléphone en cuir grainé noir et cuir cognac sur socle en travertin',
      packsTitle: 'PACKS',
      packsSubtitle: 'Coffrets signatures et ensembles coordonnés de l’atelier.',
      packsCountLabel: (count) => `${count} ${count === 1 ? 'pack' : 'packs'}`,
      packsPortalAria: (count) =>
        `Entrer dans la collection Packs, ${count} ${count === 1 ? 'pack' : 'packs'}`,
      packsImageAlt:
        'Coffret de présentation luxe avec lunettes minimalistes, montre dorée et porte-cartes en cuir',
    },
    pochettes: {
      kicker: 'Maroquinerie Mobile · Pochettes',
      heading: 'Pochettes Mobile',
      subtitle: 'Touchez une pochette pour voir ses détails et commander.',
      unisex: 'Unisexe',
      filterAria: 'Filtrer les pochettes mobile par collection',
      filterAll: 'Tout',
      filterMen: 'Homme',
      filterWomen: 'Femme',
      piecesCount: (count) => `${count} ${count === 1 ? 'pochette' : 'pochettes'}`,
    },
    store: {
      menTitle: 'Accessoires Homme',
      menSubtitle: 'Catalogue homme pièce unique dédié',
      womenTitle: 'Articles Femme',
      womenSubtitle: 'Catalogue femme pièce unique dédié',
      packsTitle: 'PACKS',
      packsSubtitle: 'Coffrets exclusifs & ensembles coordonnés',
      womenBannerKicker: 'Édition Atelier Nocturne',
      womenBannerTitle: 'Créations Sculptées en Pièce Unique',
      piecesCount: (count) => `${count} pièces`,
      divisionGroupAria: 'Division de la boutique',
      browseStyleGroupAria: "Mode d'affichage",
      deckMode: 'Cartes',
      gridMode: 'Grille',
      searchOpenAria: 'Rechercher dans le catalogue',
      searchCloseAria: 'Fermer la recherche',
      searchPlaceholder: (title) =>
        `Rechercher dans ${title.toLowerCase()} par nom, matière ou référence...`,
      categoryFilterAria: 'Filtrer par catégorie',
      subCategoryFilterAria: 'Filtrer par sous-catégorie',
      subCategoryLabel: 'Sous-catégorie',
      filterTitle: 'Filtrer & Trier',
      filterSortLabel: 'Trier par prix',
      sortDefault: 'Par défaut',
      sortExpensiveToCheap: 'Plus cher → Moins cher',
      sortCheapToExpensive: 'Moins cher → Plus cher',
      filterPromoTitle: 'Promotions uniquement',
      filterPromoDesc: 'Afficher les pièces actuellement en promotion',
      filterCategoryLabel: 'Catégorie',
      filterReset: 'Réinitialiser',
      filterApply: 'Appliquer',
      loadError: 'Impossible de charger les articles pour le moment.',
      retry: 'Réessayer',
      emptyTitle: 'Aucune pièce correspondante',
      emptySubtitle:
        'Essayez de réinitialiser le filtre de catégorie ou votre recherche.',
      catalogEmptyTitle: 'Aucun produit dans cette collection',
      catalogEmptySubtitle:
        'Les produits ajoutés à cette collection apparaîtront ici.',
      resetFilters: 'Réinitialiser',
    },
    promo: {
      kicker: 'Offre Limitée',
      heroLead: 'Sublimez Votre',
      heroAccent: 'Allure Aujourd’hui',
      heading: 'Articles en Promotion',
      subtitle: 'Éditions pièce unique. Design intemporel. Tarifs privilège saisonniers.',
      shopPieceCta: 'Découvrir la Pièce',
      upToLabel: 'Jusqu’à',
      offLabel: 'Remise',
      saveLabel: 'Économie',
      leftLabel: 'Dispo',
      pieceLabel: 'Édition',
      trustAuthentic: 'Pièce Unique Certifiée',
      trustShipping: 'Livraison Offerte',
      trustCod: 'Paiement à la livraison',
      articlesCount: (count) => `${count} article${count > 1 ? 's' : ''} en promotion`,
      discountLabel: (pct) => `-${pct}%`,
      promoBadge: 'PROMO',
      orderNow: 'Commander',
      viewOffer: "Voir l'offre",
      zoneAria: 'Articles en promotion',
      railAria: 'Vitrine des articles en promotion',
    },
    card: {
      inspectAria: (name) => `Voir les détails de ${name}`,
      addAria: (name) => `Ajouter ${name} au panier`,
      details: 'Détails',
      addToBag: 'Ajouter au panier',
      addShort: 'Ajouter',
      soldOut: 'Épuisé',
      outShort: 'Épuisé',
      prev: 'Préc.',
      next: 'Suiv.',
      prevAria: 'Pièce précédente',
      nextAria: 'Pièce suivante',
      deckPositionAria: 'Position dans la pile',
      showPieceAria: (index, name) => `Afficher la pièce ${index} : ${name}`,
      photoGalleryAria: 'Photos du produit',
      selectPhotoAria: (index, total) => `Voir la photo ${index} sur ${total}`,
      specimenFallback: 'Pièce Studio',
    },
    pdp: {
      closeAria: 'Fermer les détails du produit',
      backToStore: (storeName) => `Retour à ${storeName}`,
      availableCount: (count) => `${count} disponible${count > 1 ? 's' : ''}`,
      outOfStock: 'Rupture de stock',
      material: 'Matière',
      finish: 'Finition',
      dimensions: 'Dimensions',
      addToBagWithPrice: (price) => `Ajouter au panier — ${price}`,
    },
    bag: {
      title: 'Votre Panier',
      confirmedTitle: 'Commande Confirmée',
      closeAria: 'Fermer le panier',
      pieceCount: (count) => `${count} pièce${count === 1 ? '' : 's'}`,
      freeDeliveryUnlocked: 'Livraison express assurée offerte débloquée.',
      addMoreForFreeDelivery: (amount) =>
        `Ajoutez ${amount} pour profiter de la livraison gratuite.`,
      emptyTitle: 'Votre panier est vide',
      emptySubtitle:
        'Explorez Accessoires Homme ou Articles Femme et ajoutez des pièces uniques à votre panier.',
      removeAria: (name) => `Retirer ${name}`,
      decreaseQtyAria: (name) => `Diminuer la quantité pour ${name}`,
      increaseQtyAria: (name) => `Augmenter la quantité pour ${name}`,
      subtotal: 'Sous-total',
      delivery: 'Livraison',
      free: 'Gratuite',
      totalCod: 'Total (Paiement à la livraison)',
      checkoutHeading: 'Livraison Express — Paiement à la réception',
      fullName: 'Nom complet',
      fullNamePlaceholder: 'ex. Nadia Mansouri',
      phone: 'Numéro de téléphone',
      phonePlaceholder: 'ex. +33 6 12 34 56 78',
      address: 'Adresse postale',
      addressPlaceholder: '42 Rue Royale',
      city: 'Ville',
      cityPlaceholder: 'Casablanca',
      confirmingOrder: 'Préparation WhatsApp...',
      confirmOrderLabel: 'Confirmer via WhatsApp',
      confirmOrderWithPrice: (price) => `Confirmer · ${price}`,
      sendWhatsappCta: 'Envoyer la commande sur WhatsApp',
      whatsappPromptNote: 'Appuyez ci-dessous pour envoyer votre commande sur WhatsApp.',
      genericOrderError: 'Impossible de finaliser la commande.',
      orderConfirmedBanner: (orderNumber) => `Commande #${orderNumber} Prête`,
      orderConfirmedStatus: 'Appuyez sur Envoyer sur WhatsApp pour finaliser la livraison.',
      supportContactSoonTitle: 'Merci pour votre commande',
      supportContactSoon: 'Notre service client vous contactera très prochainement pour confirmer votre livraison.',
      deliveryRecipient: 'Destinataire de livraison',
      continueBrowsing: 'Continuer la visite',
      addons: {
        heading: 'Option en plus',
        optionalNote: '+20 DHS',
        summaryLabel: 'Pack Nettoyage',
        packTitle: 'Pack Nettoyage',
        includedItems: ['Chiffon de nettoyage', 'Liquide de nettoyage', 'Boîte'],
        items: {
          cleaning_pack: 'Pack Nettoyage',
        },
      },
      validationErrors: {
        fullName: 'Veuillez saisir votre nom complet.',
        phone: 'Veuillez saisir un numéro de téléphone valide.',
        address: 'Veuillez saisir votre adresse de livraison.',
        city: 'Veuillez saisir votre ville.',
      },
    },
    packTabs: {
      tablistAria: 'Sections des packs',
      readyTab: 'Packs Prêts',
      customTab: (price, qty) => `Composer mon Pack (${qty} = ${price} DHS)`,
      customHeading: (price, qty) =>
        `Composer mon Pack (${qty} ${qty === 1 ? 'pièce' : 'pièces'} = ${price} DHS)`,
      customSubtitle: (price, qty) =>
        `Sélectionnez jusqu’à ${qty} ${qty === 1 ? 'produit individuel' : 'produits individuels'} parmi tout le store en un clic pour un prix fixe de ${price} DHS.`,
      availableCount: (count) =>
        `${count} ${count <= 1 ? 'produit disponible' : 'produits disponibles'}`,
      filterAll: 'Tout',
      filterAria: 'Filtrer les produits par rayon',
      progressLabel: (count, max) =>
        `${count}/${max} ${max <= 1 ? 'produit choisi' : 'produits choisis'}`,
      progressComplete: (price, qty) =>
        `${qty}/${qty} : Pack complet à ${price} DHS !`,
      addPackCta: (price) => `Ajouter le Pack au Panier (${price} DHS)`,
      chooseLabel: 'Choisir',
      selectedLabel: 'Sélectionné',
      packFullLabel: 'Pack complet',
      clearSelection: 'Vider',
      emptySlotAria: (index) => `Emplacement ${index} du pack vide`,
      removeSlotAria: (name) => `Retirer ${name} du pack`,
      toggleItemAria: (name, selected) =>
        selected ? `Retirer ${name} de votre pack` : `Ajouter ${name} à votre pack`,
      customPackPrefix: 'Pack Personnalisé',
      packBadgeLabel: (qty) => `Pack · ${qty} ${qty <= 1 ? 'produit' : 'produits'}`,
      savingsLabel: (amount) => `Économie : ${Math.round(amount)} DHS`,
      emptyTitle: 'Aucun produit individuel disponible',
      emptySubtitle:
        'Les produits individuels de votre boutique apparaîtront automatiquement ici.',
      noMatchesTitle: 'Aucun produit trouvé',
      noMatchesSubtitle: 'Effacez votre recherche ou changez de rayon.',
    },
    notices: {
      addedToBag: (name) => `${name} ajouté au panier`,
      packAddedToBag: (price) => `Pack personnalisé (${price} DHS) ajouté au panier`,
      maxStockReached: (name) => `Stock maximal disponible atteint pour ${name}`,
    },
    footer: {
      brand: "Atelier d'Accessoires MAGICOO",
      men: 'Accessoires Homme',
      women: 'Articles Femme',
      pochettes: 'Pochettes Mobile',
      packs: 'PACKS',
    },
    categories: {
      All: 'Tout',
      Timepieces: 'Horlogerie',
      Eyewear: 'Lunettes',
      Wristwear: 'Bracelets',
      Leather: 'Maroquinerie',
      Rings: 'Bagues',
      Jewelry: 'Joaillerie',
      'Leather Goods': 'Petite Maroquinerie',
      Silk: 'Soie',
      'Hair Articles': 'Coiffure',
      'Phone Pouches': 'Pochette Téléphone',
      Packs: 'Packs',
    },
    items: {
      'men-chrono-01': {
        name: 'Chronographe Obsidienne 40 mm',
        category: 'Horlogerie',
        editionLabel: 'Pièce Unique',
        material: 'Acier inoxydable 316L microbillé',
        finish: 'PVD Noir Obsidienne Mat',
        dimensions: 'Boîtier 40 mm · Profil 9,4 mm · Bracelet 20 mm',
        description:
          'Cadran noir mat architectural avec sous-compteurs creusés, verre saphir et bracelet en cuir de veau italien tanné végétal.',
      },
      'men-eyewear-01': {
        name: 'Lunettes de Soleil Aviateur Minimalistes Kuro',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Alliage Renforcé & Verres Polarisés UV400',
        finish: 'Noir Mat / Polarisé Anthracite',
        dimensions: 'Verre 54 mm · Pont 18 mm · Branche 145 mm',
        description: 'Silhouette aviateur aux lignes épurées avec verres polarisés antireflet et branches légères en alliage.',
      },
      'men-eyewear-02': {
        name: 'Lunettes Hexagonales Géométriques Atelier',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Alliage Architectural & Polycarbonate Résistant',
        finish: 'Anthracite Brossé / Fumé Dégradé',
        dimensions: 'Verre 52 mm · Pont 19 mm · Branche 142 mm',
        description: 'Géométrie hexagonale contemporaine aux profils biseautés et protection solaire UV400 intégrale.',
      },
      'men-eyewear-03': {
        name: 'Lunettes Carrées Contour Obsidienne',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Acétate Haute Densité & Verre Minéral Polarisé',
        finish: 'Obsidienne Brillante / Teinte Foncée',
        dimensions: 'Verre 53 mm · Pont 20 mm · Branche 145 mm',
        description: 'Monture carrée affirmée avec pont chanfreiné, armature renforcée et verres protecteurs UV400.',
      },
      'men-eyewear-04': {
        name: 'Monture Navigateur Polarisée Monolith',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Alliage Inox Ultraléger & Verre Polarisé',
        finish: 'Gris Titane Satiné / Gris Neutre',
        dimensions: 'Verre 55 mm · Pont 17 mm · Branche 144 mm',
        description: 'Navigateur double pont épuré conçu pour une clarté optique remarquable et un équilibre parfait au quotidien.',
      },
      'men-eyewear-05': {
        name: 'Lunettes Bouclier Sport Vanguard',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Polymère Aérodynamique TR90 & Verres Miroir',
        finish: 'Carbone Mat / Flash Ambré',
        dimensions: 'Bouclier 60 mm · Pont 16 mm · Branche 138 mm',
        description: 'Silhouette panoramique dynamique assurant une protection oculaire complète et un contraste optique supérieur.',
      },
      'men-eyewear-06': {
        name: 'Lunettes Semi-Cerclées Polarisées Horizon',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Acier Inoxydable Usiné & Polycarbonate Haute Précision',
        finish: 'Argent Poli / Dégradé Cobalt',
        dimensions: 'Verre 56 mm · Pont 16 mm · Branche 142 mm',
        description: 'Profil semi-cerclé d’une grande pureté avec bordures de verres biseautées et reflets cobalt protecteurs.',
      },
      'men-eyewear-07': {
        name: 'Lunettes Carrées Biseautées Stealth',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Éco-Acétate Renforcé & Verre UV400',
        finish: 'Noir Minuit Mat / Teinte Noire Profonde',
        dimensions: 'Verre 52 mm · Pont 21 mm · Branche 145 mm',
        description: 'Monture masculine structurée aux angles travaillés, inserts métalliques subtils et verres antireflet sombres.',
      },
      'men-eyewear-08': {
        name: 'Lunettes Pilote Double Pont Travertine',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Alliage Brossé à la Main & Verres Polarisés',
        finish: 'Anthracite Antique / Sépia Chaud',
        dimensions: 'Verre 57 mm · Pont 15 mm · Branche 145 mm',
        description: 'Monture pilote goutte d’eau à double barre supérieure et verres polarisés sépia haute définition.',
      },
      'men-eyewear-09': {
        name: 'Monture Enveloppante Sport Chrono',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'TR90 Souple & Verres Anti-Choc',
        finish: 'Onyx Brillant / Fumé Polarisé',
        dimensions: 'Verre 62 mm · Pont 15 mm · Branche 135 mm',
        description: 'Forme galbée idéale pour la conduite et les activités actives avec vision périphérique sans reflets parasites.',
      },
      'men-eyewear-10': {
        name: 'Lunettes Minimalistes Lignes Épurées',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Alliage Titane Fin & Verre UV400',
        finish: 'PVD Graphite / Teinte Émeraude Profonde',
        dimensions: 'Verre 51 mm · Pont 19 mm · Branche 145 mm',
        description: 'Structure filaire aérienne sublimée par une teinte vert émeraude foncée et un pont architectural équilibré.',
      },
      'men-eyewear-11': {
        name: 'Monture Clubmaster Architecturale Noir',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Acétate de Cellulose & Métal Fraisé',
        finish: 'Noir et Or / Teinte Verte G-15',
        dimensions: 'Verre 51 mm · Pont 21 mm · Branche 145 mm',
        description: 'Ligne browline emblématique revisitée avec accents dorés précieux et verres minéraux G-15 haute fidélité.',
      },
      'men-eyewear-12': {
        name: 'Lunettes Wayfarer Écaille Facettée',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Bio-Acétate Mazzucchelli & Verre Polarisé',
        finish: 'Écaille Havane Foncée / Dégradé Brun',
        dimensions: 'Verre 52 mm · Pont 20 mm · Branche 145 mm',
        description: 'Acétate écaille lustré à la main aux tons havane chauds avec rivets argentés polis et verres dégradés bruns.',
      },
      'men-eyewear-13': {
        name: 'Lunettes Branches Fibre de Carbone Aero',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Fibre de Carbone Véritable & Aluminium Anodisé',
        finish: 'Ardoise Mate / Miroir Argenté',
        dimensions: 'Verre 54 mm · Pont 18 mm · Branche 142 mm',
        description: 'Branches performantes en tissage de carbone véritable combinées à des cerclages en aluminium mat.',
      },
      'men-eyewear-14': {
        name: 'Lunettes Octogonales Filaire Eclipse',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Fil Métallique Sculpté & Verres Polarisés UV400',
        finish: 'Bronze Brossé / Ambre Sombre',
        dimensions: 'Verre 50 mm · Pont 21 mm · Branche 145 mm',
        description: 'Forme octogonale raffinée avec gravures subtiles sur branches, éclat bronze et verres ambrés contrastés.',
      },
      'men-eyewear-15': {
        name: 'Monture Flat-Top Urbaine Navigator',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Polycarbonate & Barre Supérieure en Acier Inoxydable',
        finish: 'Anthracite Profond / Miroir Polarisé',
        dimensions: 'Verre 58 mm · Pont 16 mm · Branche 145 mm',
        description: 'Ligne supérieure plate audacieuse avec verres miroir polarisés et finition anthracite sombre antireflet.',
      },
      'men-eyewear-16': {
        name: 'Lunettes Rondes Métal Atelier Classic',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Métal Étié de Haute Précision & Verre Minéral',
        finish: 'Platine Poli / Vert Polarisé',
        dimensions: 'Verre 49 mm · Pont 21 mm · Branche 145 mm',
        description: 'Silhouette ronde intemporelle gravée sur le pont, finition platine lumineuse et verres polarisés anti-fatigue.',
      },
      'men-eyewear-17': {
        name: 'Lunettes de Conduite Bouclier Apex',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'TR90 Résistant aux Chocs & Composite Polarisé',
        finish: 'Gunmetal Mat / Teinte Double Usage Jour/Nuit',
        dimensions: 'Verre 64 mm · Pont 14 mm · Branche 135 mm',
        description: 'Conçues pour éliminer les éblouissements de jour comme de nuit grâce à une couverture enveloppante protectrice.',
      },
      'men-eyewear-18': {
        name: 'Lunettes Carrées Biseautées Obsidienne',
        category: 'Lunettes',
        editionLabel: 'Pièce Unique',
        material: 'Acétate Triple Épaisseur & Protection UV400',
        finish: 'Obsidienne Satinée / Fumé Dégradé',
        dimensions: 'Verre 53 mm · Pont 19 mm · Branche 145 mm',
        description: 'Profil carré architectural avec branches effilées confortables et verres fumés solaires haute protection.',
      },
      'men-cuff-03': {
        name: 'Manchette Ouverte en Titane Forgé',
        category: 'Bracelets',
        editionLabel: 'Pièce Unique',
        material: 'Titane Aérospatial Grade 5',
        finish: 'Gris Brut Satiné Brossé',
        dimensions: 'Largeur 6 mm · Circonférence intérieure 165 mm',
        description:
          'Manchette ouverte usinée avec précision, aux bords intérieurs chanfreinés pour un confort naturel tout au long de la journée.',
      },
      'men-wallet-04': {
        name: 'Porte-Cartes Fin Cuir Grainé',
        category: 'Maroquinerie',
        editionLabel: 'Pièce Unique',
        material: 'Veau Box Français Pleine Fleur',
        finish: 'Charbon Expresso',
        dimensions: '102 mm × 72 mm × 5 mm',
        description:
          'Étui cinq fentes fileté à la main avec tranches teintées et doublure en lin protectrice anti-RFID.',
      },
      'men-ring-05': {
        name: 'Chevalière Monolithe Chanfreinée',
        category: 'Bagues',
        editionLabel: 'Pièce Unique',
        material: 'Argent Sterling 925 & Rhodium',
        finish: 'Satiné Dessus Biseau Miroir',
        dimensions: 'Plateau 11 mm · Tailles 8–11',
        description:
          'Chevalière octogonale à profil bas sculptée dans l’argent massif poinçonné avec facettes architecturales biseautées.',
      },
      'men-cord-06': {
        name: 'Bracelet Tressé Fermoir Marin',
        category: 'Bracelets',
        editionLabel: 'Pièce Unique',
        material: 'Cordon Dyneema Ciré & Manille Acier',
        finish: 'Ardoise Graphite',
        dimensions: 'Cordon 4 mm · Réglable 170–205 mm',
        description:
          'Cordon technique à double tressage résistant aux intempéries, ancré par un fermoir crochet usiné en acier inoxydable.',
      },
      'women-pearl-01': {
        name: 'Créoles Vermeil Perles Baroques',
        category: 'Joaillerie',
        editionLabel: 'Article Unique',
        material: 'Vermeil Or 18 carats & Perle d’Eau Douce',
        finish: 'Or Chaud Brossé',
        dimensions: 'Hauteur 28 mm · Perle amovible',
        description:
          'Anneaux organiques sculptés à la main ornés de perles baroques lumineuses naturelles sur fermoir charnière sécurisé.',
      },
      'women-clutch-02': {
        name: 'Mini Pochette Atelier Ivoire',
        category: 'Petite Maroquinerie',
        editionLabel: 'Article Unique',
        material: 'Cuir de Veau Grainé Pleine Fleur & Laiton',
        finish: 'Ivoire Craie / Or Satiné',
        dimensions: '175 mm × 135 mm × 60 mm',
        description:
          'Silhouette architecturale structurée façonnée en cuir grainé souple avec fermoir géométrique facetté sur mesure.',
      },
      'women-scarf-03': {
        name: 'Carré Soie de Côme 70',
        category: 'Soie',
        editionLabel: 'Article Unique',
        material: '100 % Twill de Soie de Mûrier 16 Mommes',
        finish: 'Champagne & Bordure Ardoise',
        dimensions: '70 cm × 70 cm · Roulotté main',
        description:
          'Carré de soie italienne lumineux tissé à Côme aux bords roulottés main, idéal autour du cou, du poignet ou d’un sac.',
      },
      'women-cateye-04': {
        name: 'Lunettes Œil-de-Chat Écaille Sculptée',
        category: 'Lunettes',
        editionLabel: 'Article Unique',
        material: 'Bio-Acétate & Armature Fil Doré',
        finish: 'Écaille Ambre / Verres Brun Doux',
        dimensions: 'Verre 50 mm · Pont 19 mm · Branche 142 mm',
        description:
          'Monture biseautée subtilement étirée en acétate d’origine végétale avec verres dégradés UV400 et charnières cinq barillets.',
      },
      'women-hairpin-05': {
        name: 'Épingle à Chignon Croissant Laiton',
        category: 'Coiffure',
        editionLabel: 'Article Unique',
        material: 'Laiton Massif Sculpté',
        finish: 'Or Satiné Bruni à la Main',
        dimensions: 'Longueur 125 mm · Courbe ergonomique',
        description:
          'Épingle architecturale équilibrée conçue pour maintenir chignons et torsades avec souplesse et sans tension.',
      },
      'women-chain-06': {
        name: 'Chaîne de Poignet Maille Épi Fluide',
        category: 'Joaillerie',
        editionLabel: 'Article Unique',
        material: 'Vermeil Or Recyclé 18 carats',
        finish: 'Poli Miroir Soyeux',
        dimensions: 'Tresse plate 4,5 mm · Longueur 175 mm',
        description:
          'Chaîne souple à maillons plats qui épouse délicatement le poignet grâce à un fermoir boîte dissimulé.',
      },
      'men-pouch-07': {
        name: 'Pochette Téléphone Cuir Grainé Noir',
        category: 'Pochette Téléphone',
        editionLabel: 'Pièce Unique',
        material: 'Cuir de Veau Grainé Pleine Fleur & Acier Anthracite',
        finish: 'Obsidienne Mat / Fermoir Brossé',
        dimensions: '185 mm × 110 mm × 28 mm · Bandoulière réglable',
        description:
          'Pochette téléphone verticale portée croisé en cuir grainé, doublure microfibre douce, fente carte arrière et fermoir acier rapide.',
      },
      'women-pouch-07': {
        name: 'Pochette Téléphone Cuir Ivoire',
        category: 'Pochette Téléphone',
        editionLabel: 'Article Unique',
        material: 'Cuir de Veau Grainé Souple & Laiton Satiné',
        finish: 'Ivoire Craie / Or Satiné',
        dimensions: '180 mm × 108 mm × 26 mm · Bandoulière amovible',
        description:
          'Pochette téléphone verticale sculptée en cuir grainé lumineux avec fermoir géométrique sur mesure, doublure suédine et fine lanière.',
      },
      'men-pouch-08': {
        name: 'Pochette Téléphone Cuir Cognac',
        category: 'Pochette Téléphone',
        editionLabel: 'Pièce Unique',
        material: 'Cuir de Veau Sellerie Tannage Végétal & Acier Anthracite',
        finish: 'Cognac Chaud / Fermoir Brossé',
        dimensions: '185 mm × 110 mm × 28 mm · Bandoulière réglable',
        description:
          'Pochette téléphone verticale structurée en cuir lisse cognac avec fine bandoulière croisée amovible et fente carte arrière.',
      },
      'women-pouch-08': {
        name: 'Pochette Chaîne Cuir Bordeaux Nocturne',
        category: 'Pochette Téléphone',
        editionLabel: 'Article Unique',
        material: 'Veau Box & Chaîne Laiton Satiné Brossé',
        finish: 'Bordeaux Profond / Or Satiné',
        dimensions: '182 mm × 106 mm × 26 mm · Chaîne amovible',
        description:
          'Pochette téléphone verticale sculptée en cuir box bordeaux profond avec fermoir tourniquet facetté et chaîne dorée.',
      },
      'pochette-iphone17-silicone-01': {
        name: 'Coque Silicone iPhone 17 Pro & Pro Max',
        category: 'Pochette Téléphone',
        editionLabel: 'Coque Unisexe',
        material: 'Silicone liquide doux & doublure microfibre',
        finish: 'Rouge Carmin',
        dimensions: 'iPhone 17 Pro / 17 Pro Max · Rebords caméra surélevés',
        description:
          'Coque protectrice en silicone liquide Rouge Carmin au toucher soyeux avec intérieur microfibre doux, boutons tactiles et rebord caméra surélevé.',
      },
      'pochette-iphone17-silicone-02': {
        name: 'Coque Silicone iPhone 17 Pro & Pro Max — Rose Corail',
        category: 'Pochette Téléphone',
        editionLabel: 'Coque Unisexe',
        material: 'Silicone liquide doux & doublure microfibre',
        finish: 'Rose Corail',
        dimensions: 'iPhone 17 Pro / 17 Pro Max · Rebords caméra surélevés',
        description:
          'Coque protectrice en silicone liquide Rose Corail au toucher soyeux avec intérieur microfibre doux, boutons tactiles et rebord caméra surélevé.',
      },
      'pochette-iphone17-silicone-03': {
        name: 'Coque Silicone iPhone 17 Pro & Pro Max — Orange Solaire',
        category: 'Pochette Téléphone',
        editionLabel: 'Coque Unisexe',
        material: 'Silicone liquide doux & doublure microfibre',
        finish: 'Orange Solaire',
        dimensions: 'iPhone 17 Pro / 17 Pro Max · Rebords caméra surélevés',
        description:
          'Coque protectrice en silicone liquide Orange Solaire au toucher soyeux avec intérieur microfibre doux, boutons tactiles et rebord caméra surélevé.',
      },
      'pochette-iphone17-silicone-04': {
        name: 'Coque Silicone iPhone 17 Pro & Pro Max — Bleu Cobalt',
        category: 'Pochette Téléphone',
        editionLabel: 'Coque Unisexe',
        material: 'Silicone liquide doux & doublure microfibre',
        finish: 'Bleu Cobalt',
        dimensions: 'iPhone 17 Pro / 17 Pro Max · Rebords caméra surélevés',
        description:
          'Coque protectrice en silicone liquide Bleu Cobalt au toucher soyeux avec intérieur microfibre doux, boutons tactiles et rebord caméra surélevé.',
      },
    },
  },

  ar: {
    documentTitle: 'MAGICOO — أتيليه الإكسسوارات للموبايل',
    languageGroupLabel: 'محدد اللغة',
    nav: {
      primaryAria: 'التنقل الرئيسي',
      mobileAria: 'تنقل الهاتف',
      collections: 'المجموعات',
      menAccessories: 'إكسسوارات الرجال',
      womenArticles: 'منتجات النساء',
      mobilePochettes: 'حافظات الموبايل',
      packsCollection: 'PACKS',
      explore: 'استكشف',
      menShort: 'رجال',
      womenShort: 'نساء',
      pochettesShort: 'الحافظات',
      packsShort: 'الباقات',
      bag: 'الحقيبة',
      backToCollections: 'العودة إلى المجموعات',
      openBagAria: (count) => `فتح حقيبة التسوق، ${count} قطع`,
    },
    gateway: {
      kicker: 'إصدارات منتقاة بقطعة واحدة',
      heading: 'اختر مجموعتك',
      subtitle:
        'اضغط على البطاقة للدخول إلى المتجر المخصص — إكسسوارات الرجال، منتجات النساء، حافظات الموبايل، أو الباقات.',
      menTitle: 'الرجال — الإكسسوارات',
      menSubtitle: 'ساعات هندسية، نظارات تيتانيوم، جلود وأساور.',
      menCountLabel: (count) => `${count} قطع فردية`,
      menPortalAria: (count) => `الدخول إلى متجر إكسسوارات الرجال، ${count} قطع فردية`,
      menImageAlt: 'ساعة كرونوغراف رجالية بسيطة، سوار تيتانيوم وحافظة بطاقات جلدية',
      womenTitle: 'النساء — المنتجات',
      womenSubtitle: 'أقراط اللؤلؤ الباروكي، حقائب صغيرة، حرير كومو ونظارات.',
      womenCountLabel: (count) => `${count} منتجات فردية`,
      womenPortalAria: (count) => `الدخول إلى متجر منتجات النساء، ${count} منتجات فردية`,
      womenImageAlt: 'أقراط لؤلؤ باروكي نسائية، حقيبة عاجية منظمة ووشاح حريري',
      pochettesTitle: 'حافظات الموبايل',
      pochettesSubtitle: 'حافظات سيليكون ناعمة للجنسين لهواتف iPhone 17 Pro و Pro Max.',
      pochettesCountLabel: (count) =>
        count === 1 ? 'حافظة واحدة' : `${count} حافظات فردية`,
      pochettesPortalAria: (count) =>
        `الدخول إلى مجموعة حافظات الموبايل، ${count === 1 ? 'حافظة واحدة' : `${count} حافظات فردية`}`,
      pochettesImageAlt: 'حافظات هاتف جلدية باللون الأسود والكونياك على قاعدة حجرية',
      packsTitle: 'PACKS',
      packsSubtitle: 'مجموعات وهدايا منسقة من الأتيليه.',
      packsCountLabel: (count) => (count === 1 ? 'باقة واحدة' : `${count} باقات`),
      packsPortalAria: (count) =>
        `الدخول إلى قسم PACKS، ${count === 1 ? 'باقة واحدة' : `${count} باقات`}`,
      packsImageAlt: 'صندوق هدايا فاخر يضم نظارة شمسية وساعة ذهبية وحافظة بطاقات جلدية',
    },
    pochettes: {
      kicker: 'حافظات الهاتف',
      heading: 'حافظات الموبايل',
      subtitle: 'اختر الحافظة لعرض التفاصيل والطلب.',
      unisex: 'للجنسين',
      filterAria: 'تصفية حافظات الموبايل حسب القسم',
      filterAll: 'الكل',
      filterMen: 'رجال',
      filterWomen: 'نساء',
      piecesCount: (count) => `${count} ${count === 1 ? 'حافظة' : 'حافظات'}`,
    },
    store: {
      menTitle: 'إكسسوارات الرجال',
      menSubtitle: 'كتالوج الرجال المخصص للقطع الفردية',
      womenTitle: 'منتجات النساء',
      womenSubtitle: 'كتالوج النساء المخصص للقطع الفردية',
      packsTitle: 'PACKS',
      packsSubtitle: 'باقات ومجموعات فاخرة منسقة',
      womenBannerKicker: 'إصدار الأتيليه الليلي',
      womenBannerTitle: 'إبداعات منحوتة بقطعة فردية',
      piecesCount: (count) => `${count} قطع`,
      divisionGroupAria: 'قسم المتجر',
      browseStyleGroupAria: 'طريقة العرض',
      deckMode: 'بطاقات',
      gridMode: 'شبكة',
      searchOpenAria: 'البحث في الكتالوج',
      searchCloseAria: 'إغلاق البحث',
      searchPlaceholder: (title) => `ابحث في ${title} بالاسم أو الخامة أو الرمز...`,
      categoryFilterAria: 'تصفية حسب الفئة',
      subCategoryFilterAria: 'تصفية حسب الفئة الفرعية',
      subCategoryLabel: 'الفئة الفرعية',
      filterTitle: 'تصفية وترتيب',
      filterSortLabel: 'الترتيب حسب السعر',
      sortDefault: 'الافتراضي',
      sortExpensiveToCheap: 'الأغلى ← الأرخص',
      sortCheapToExpensive: 'الأرخص ← الأغلى',
      filterPromoTitle: 'العروض الترويجية فقط',
      filterPromoDesc: 'عرض القطع المشمولة بالتخفيضات الحالية',
      filterCategoryLabel: 'الفئة',
      filterReset: 'إعادة ضبط',
      filterApply: 'تطبيق',
      loadError: 'تعذر تحميل عناصر المتجر حالياً.',
      retry: 'إعادة المحاولة',
      emptyTitle: 'لا توجد قطع مطابقة',
      emptySubtitle: 'جرّب مسح فلتر الفئة أو عبارة البحث.',
      catalogEmptyTitle: 'لا توجد منتجات في هذه المجموعة',
      catalogEmptySubtitle: 'ستظهر المنتجات المضافة إلى هذه المجموعة هنا.',
      resetFilters: 'إعادة تعيين الفلاتر',
    },
    promo: {
      kicker: 'لفترة محدودة',
      heroLead: 'ارتقِ بأناقتك',
      heroAccent: 'اليوم بإصدار خاص',
      heading: 'منتجات العرض الخاص',
      subtitle: 'إصدارات منتقاة بقطعة فردية، تصميم خالد وأسعار موسمية مميزة.',
      shopPieceCta: 'اكتشف القطعة',
      upToLabel: 'خصم',
      offLabel: 'تخفيض',
      saveLabel: 'توفير',
      leftLabel: 'متبقية',
      pieceLabel: 'إصدار',
      trustAuthentic: 'قطعة أصلية فردية',
      trustShipping: 'توصيل مجاني',
      trustCod: 'الدفع عند الاستلام',
      articlesCount: (count) => `${count} ${count === 1 ? 'منتج مخفض' : 'منتجات مخفضة'}`,
      discountLabel: (pct) => `خصم ${pct}%`,
      promoBadge: 'عرض',
      orderNow: 'اطلب الآن',
      viewOffer: 'عرض التفاصيل',
      zoneAria: 'منتجات العرض الخاص',
      railAria: 'عرض المنتجات المخفضة',
    },
    card: {
      inspectAria: (name) => `معاينة ${name}`,
      addAria: (name) => `إضافة ${name} إلى الحقيبة`,
      details: 'التفاصيل',
      addToBag: 'أضف للحقيبة',
      addShort: 'أضف',
      soldOut: 'نفذت الكمية',
      outShort: 'نفذ',
      prev: 'السابق',
      next: 'التالي',
      prevAria: 'القطعة السابقة',
      nextAria: 'القطعة التالية',
      deckPositionAria: 'موضع البطاقة',
      showPieceAria: (index, name) => `عرض القطعة ${index}: ${name}`,
      photoGalleryAria: 'صور المنتج',
      selectPhotoAria: (index, total) => `عرض الصورة ${index} من ${total}`,
      specimenFallback: 'نموذج الاستوديو',
    },
    pdp: {
      closeAria: 'إغلاق تفاصيل المنتج',
      backToStore: (storeName) => `العودة إلى ${storeName}`,
      availableCount: (count) => `${count} متاح`,
      outOfStock: 'غير متوفر',
      material: 'الخامة',
      finish: 'التشطيب',
      dimensions: 'الأبعاد',
      addToBagWithPrice: (price) => `أضف للحقيبة — ${price}`,
    },
    bag: {
      title: 'حقيبتك',
      confirmedTitle: 'تم تأكيد الطلب',
      closeAria: 'إغلاق الحقيبة',
      pieceCount: (count) => `${count} ${count === 1 ? 'قطعة' : 'قطع'}`,
      freeDeliveryUnlocked: 'تم تفعيل التوصيل السريع المجاني المؤمّن.',
      addMoreForFreeDelivery: (amount) => `أضف ${amount} للحصول على توصيل مجاني.`,
      emptyTitle: 'حقيبتك فارغة',
      emptySubtitle:
        'تصفح إكسسوارات الرجال أو منتجات النساء وأضف القطع الفردية إلى حقيبتك.',
      removeAria: (name) => `إزالة ${name}`,
      decreaseQtyAria: (name) => `تقليل الكمية لـ ${name}`,
      increaseQtyAria: (name) => `زيادة الكمية لـ ${name}`,
      subtotal: 'المجموع الفرعي',
      delivery: 'التوصيل',
      free: 'مجاني',
      totalCod: 'الإجمالي (الدفع عند الاستلام)',
      checkoutHeading: 'بيانات التوصيل السريع والدفع عند الاستلام',
      fullName: 'الاسم الكامل',
      fullNamePlaceholder: 'مثال: نادية منصوري',
      phone: 'رقم الهاتف',
      phonePlaceholder: 'مثال: 611223344 212+',
      address: 'عنوان الشارع',
      addressPlaceholder: '42 شارع رويال',
      city: 'المدينة',
      cityPlaceholder: 'الدار البيضاء',
      confirmingOrder: 'جاري تجهيز طلب واتساب...',
      confirmOrderLabel: 'تأكيد عبر واتساب',
      confirmOrderWithPrice: (price) => `تأكيد الطلب · ${price}`,
      sendWhatsappCta: 'إرسال الطلب عبر واتساب',
      whatsappPromptNote: 'اضغط أدناه لإرسال تفاصيل طلبك مباشرة عبر واتساب.',
      genericOrderError: 'تعذر إتمام الطلب.',
      orderConfirmedBanner: (orderNumber) => `الطلب #${orderNumber} جاهز`,
      orderConfirmedStatus: 'اضغط على إرسال عبر واتساب لتأكيد التوصيل والدفع عند الاستلام.',
      supportContactSoonTitle: 'شكراً لطلبك',
      supportContactSoon: 'سيتواصل معك فريق الدعم قريباً لتأكيد التوصيل.',
      deliveryRecipient: 'المستلم',
      continueBrowsing: 'مواصلة التسوق',
      addons: {
        heading: 'إضافة اختيارية',
        optionalNote: '+20 درهم',
        summaryLabel: 'باقة التنظيف',
        packTitle: 'باقة التنظيف',
        includedItems: ['منديل تنظيف', 'سائل تنظيف', 'علبة'],
        items: {
          cleaning_pack: 'باقة التنظيف',
        },
      },
      validationErrors: {
        fullName: 'يرجى إدخال الاسم الكامل.',
        phone: 'يرجى إدخال رقم هاتف صحيح.',
        address: 'يرجى إدخال عنوان التوصيل.',
        city: 'يرجى إدخال اسم المدينة.',
      },
    },
    packTabs: {
      tablistAria: 'أقسام الباقات',
      readyTab: 'باقات جاهزة',
      customTab: (price, qty) => `كوّن باقتك (${qty} = ${price} درهم)`,
      customHeading: (price, qty) =>
        `كوّن باقتك (${qty} ${qty === 1 ? 'قطعة' : 'قطع'} = ${price} درهم)`,
      customSubtitle: (price, qty) =>
        `اختر ${qty} ${qty === 1 ? 'منتج فردي' : 'منتجات فردية'} من المتجر بنقرة واحدة بسعر ثابت قدره ${price} درهم.`,
      availableCount: (count) => `${count} منتجات متوفرة`,
      filterAll: 'الكل',
      filterAria: 'تصفية المنتجات حسب القسم',
      progressLabel: (count, max) => `${count}/${max} منتجات مختارة`,
      progressComplete: (price, qty) =>
        `${qty}/${qty} : الباقة مكتملة بسعر ${price} درهم!`,
      addPackCta: (price) => `إضافة الباقة إلى السلة (${price} درهم)`,
      chooseLabel: 'اختيار',
      selectedLabel: 'تم الاختيار',
      packFullLabel: 'الباقة مكتملة',
      clearSelection: 'مسح',
      emptySlotAria: (index) => `خانة فارغة رقم ${index} في الباقة`,
      removeSlotAria: (name) => `إزالة ${name} من الباقة`,
      toggleItemAria: (name, selected) =>
        selected ? `إزالة ${name} من باقتك` : `إضافة ${name} إلى باقتك`,
      customPackPrefix: 'باقة مخصصة',
      packBadgeLabel: (qty) => `باقة · ${qty} ${qty === 1 ? 'منتج' : 'منتجات'}`,
      savingsLabel: (amount) => `وفّر ${Math.round(amount)} درهم`,
      emptyTitle: 'لا توجد منتجات فردية متوفرة حالياً',
      emptySubtitle: 'ستظهر هنا تلقائياً المنتجات الفردية المتاحة في المتجر.',
      noMatchesTitle: 'لا توجد منتجات مطابقة',
      noMatchesSubtitle: 'امسح نص البحث أو غيّر القسم.',
    },
    notices: {
      addedToBag: (name) => `تمت إضافة ${name} إلى الحقيبة`,
      packAddedToBag: (price) => `تمت إضافة الباقة المخصصة (${price} درهم) إلى السلة`,
      maxStockReached: (name) => `تم بلوغ الحد الأقصى المتاح من ${name}`,
    },
    footer: {
      brand: 'أتيليه MAGICOO للإكسسوارات',
      men: 'إكسسوارات الرجال',
      women: 'منتجات النساء',
      pochettes: 'حافظات الموبايل',
      packs: 'PACKS',
    },
    categories: {
      All: 'الكل',
      Timepieces: 'الساعات',
      Eyewear: 'النظارات',
      Wristwear: 'الأساور',
      Leather: 'الجلديات',
      Rings: 'الخواتم',
      Jewelry: 'المجوهرات',
      'Leather Goods': 'الحقائب الجلدية',
      Silk: 'الحرير',
      'Hair Articles': 'إكسسوارات الشعر',
      'Phone Pouches': 'حافظات الهاتف',
      Packs: 'الباقات',
    },
    items: {
      'men-chrono-01': {
        name: 'ساعة كرونوغراف أوبسيديان 40 ملم',
        category: 'الساعات',
        editionLabel: 'قطعة فردية',
        material: 'فولاذ مقاوم للصدأ 316L معالج بالخرز',
        finish: 'طلاء PVD أسود مطفي',
        dimensions: 'قطر 40 ملم · سُمك 9.4 ملم · سوار 20 ملم',
        description:
          'ميناء أسود مطفي هندسي بعدادات غائرة وزجاج ياقوتي وسوار من جلد العجل الإيطالي المدبوغ نباتياً.',
      },
      'men-eyewear-01': {
        name: 'نظارة شمسية أفياتور كورو مينيماليست',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'سبيكة مقواة وعدسات مستقطبة UV400',
        finish: 'أسود مطفي / رمادي فحمي مستقطب',
        dimensions: 'عدسة 54 ملم · جسر 18 ملم · ذراع 145 ملم',
        description: 'تصميم أفياتور أنيق بعدسات مستقطبة مضادة للوهج وأذرع سبيكة معدنية خفيفة الوزن.',
      },
      'men-eyewear-02': {
        name: 'نظارة شمسية سداسية أتيليه هندسية',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'سبيكة معمارية وبوليكربونات متين',
        finish: 'رمادي معدني مصقول / دخاني متدرج',
        dimensions: 'عدسة 52 ملم · جسر 19 ملم · ذراع 142 ملم',
        description: 'إطار سداسي عصري بأوجه مصقولة ومفصلات مرنة مع حماية شمسية كاملة UV400.',
      },
      'men-eyewear-03': {
        name: 'نظارة شمسية مربعة كونتور أوبسيديان',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'أسيتات عالي الكثافة وزجاج معدني مستقطب',
        finish: 'أوبسيديان لامع / تظليل داكن',
        dimensions: 'عدسة 53 ملم · جسر 20 ملم · ذراع 145 ملم',
        description: 'إطار مربع جريء بجسر مشطوف وهيكل داخلي معزز مع حماية فائقة من الأشعة فوق البنفسجية.',
      },
      'men-eyewear-04': {
        name: 'نظارة نافيجيتور مستقطبة مونوليث',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'سبيكة فولاذية فائقة الخفة وزجاج مستقطب',
        finish: 'رمادي تيتانيوم حريري / رمادي محايد',
        dimensions: 'عدسة 55 ملم · جسر 17 ملم · ذراع 144 ملم',
        description: 'إطار نافيجيتور بجسر مزدوج انسيابي صُمم لصفاء بصري مريح ووزن متوازن للاستخدام اليومي.',
      },
      'men-eyewear-05': {
        name: 'نظارة رياضية درع فانغارد',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'بوليمر ديناميكي TR90 وعدسات عاكسة',
        finish: 'كربون مطفي / بريق كهرماني',
        dimensions: 'درع 60 ملم · جسر 16 ملم · ذراع 138 ملم',
        description: 'تصميم بانورامي ديناميكي يوفر تغطية كاملة للعين وتباين بصري عالي مع مقابض مانعة للانزلاق.',
      },
      'men-eyewear-06': {
        name: 'نظارة مستقطبة نصف إطار هورايزون',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'فولاذ مصقول وبوليكربونات عالي النقاء',
        finish: 'فضي لامع / تدرج أزرق كوبالت',
        dimensions: 'عدسة 56 ملم · جسر 16 ملم · ذراع 142 ملم',
        description: 'إطار نصف cerclé نقي بحواف عدسات مشطوفة بدقة وانعكاسات زرقاء كوبالت جذابة.',
      },
      'men-eyewear-07': {
        name: 'نظارة شمسية ستيلث مربعة مشطوفة',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'أسيتات معزز وزجاج UV400',
        finish: 'أسود ليلي مطفي / تظليل أسود عميق',
        dimensions: 'عدسة 52 ملم · جسر 21 ملم · ذراع 145 ملم',
        description: 'إطار رجالي منظم بزوايا مشطوفة ولمسات معدنية رقيقة وعدسات داكنة مضادة للانعكاس.',
      },
      'men-eyewear-08': {
        name: 'نظارة بايلوت بجسرين ترافيرتين',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'سبيكة مصقولة يدوياً وعدسات مستقطبة',
        finish: 'معدني عتيق / بني سيبي دافئ',
        dimensions: 'عدسة 57 ملم · جسر 15 ملم · ذراع 145 ملم',
        description: 'إطار طيار تقليدي بجسر علوي مزدوج ووسادات مريحة وعدسات مستقطبة تبرز وضوح الألوان.',
      },
      'men-eyewear-09': {
        name: 'نظارة رياضية منحنية كرونو سبورت',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'مرن TR90 وعدسات مقاومة للصدمات',
        finish: 'أونيكس لامع / دخاني مستقطب',
        dimensions: 'عدسة 62 ملم · جسر 15 ملم · ذراع 135 ملم',
        description: 'شكل منحنٍ مثالي للقيادة والرياضة يتيح رؤية محيطية واسعة مع منع التوهج والانعكاس.',
      },
      'men-eyewear-10': {
        name: 'نظارة سلكية خطية أنيقة',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'سبيكة تيتانيوم رقيقة وزجاج UV400',
        finish: 'طلاء جرافيت PVD / أخضر زمردي داكن',
        dimensions: 'عدسة 51 ملم · جسر 19 ملم · ذراع 145 ملم',
        description: 'هيكل سلكي خفيف بلون زمردي داكن وجسر معماري مريح متناسق الملامح.',
      },
      'men-eyewear-11': {
        name: 'نظارة كلوب ماستر معمارية نوار',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'أسيتات سيليلوز وإطار معدني مصقول',
        finish: 'أسود وذهبي / أخضر G-15 كلاسيكي',
        dimensions: 'عدسة 51 ملم · جسر 21 ملم · ذراع 145 ملم',
        description: 'إطار حاجب كلاسيكي بتفاصيل ذهبية وعدسات G-15 المعدنية الشهيرة بصفائها البصري.',
      },
      'men-eyewear-12': {
        name: 'نظارة ويفارير هافانا بطبعة سلحفاة',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'أسيتات حيوي ماتزوتشيلي وزجاج مستقطب',
        finish: 'هافانا داكن / تدرج بني دافئ',
        dimensions: 'عدسة 52 ملم · جسر 20 ملم · ذراع 145 ملم',
        description: 'أسيتات تورتويز مصقول يدوياً بدرجات هافانا دافئة ومسامير فضية مصقولة وعدسات متدرجة.',
      },
      'men-eyewear-13': {
        name: 'نظارة ألياف الكربون إيرو سبورت',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'ألياف كربون حقيقية وألومنيوم مؤكسد',
        finish: 'أردوازي مطفي / مرآة فضية',
        dimensions: 'عدسة 54 ملم · جسر 18 ملم · ذراع 142 ملم',
        description: 'أذرع مصنوعة من ألياف الكربون الحقيقية مع إطار ألومنيوم مطفي وعدسات عاكسة فضية.',
      },
      'men-eyewear-14': {
        name: 'نظارة سلكية ثمانية الأضلاع إكليبس',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'سلك معدني منحوت وعدسات مستقطبة UV400',
        finish: 'برونزي مصقول / عنبري داكن',
        dimensions: 'عدسة 50 ملم · جسر 21 ملم · ذراع 145 ملم',
        description: 'إطار هندسي مثمن بنقوش محفورة ولمعان برونزي وعدسات عنبرية مريحة للعينين.',
      },
      'men-eyewear-15': {
        name: 'نظارة فلات توب نافيجيتور حضرية',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'بوليكربونات وفولاذ مقاوم للصدأ',
        finish: 'فحمي عميق / مرآة مستقطبة',
        dimensions: 'عدسة 58 ملم · جسر 16 ملم · ذراع 145 ملم',
        description: 'خط علوي مسطح جريء مع عدسات مستقطبة عاكسة وتشطيب فحمي داكن مانع للتوهج.',
      },
      'men-eyewear-16': {
        name: 'نظارة دائرية معدنية أتيليه كلاسيك',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'معدن مسحوب عالي الدقة وزجاج بصري',
        finish: 'بلاتينيوم مصقول / أخضر مستقطب',
        dimensions: 'عدسة 49 ملم · جسر 21 ملم · ذراع 145 ملم',
        description: 'شكل دائري كلاسيكي بنقوش دقيقة على الجسر وتشطيب بلاتيني وعدسات خضراء مريحة للنظر.',
      },
      'men-eyewear-17': {
        name: 'نظارة قيادة درع أبيكس للنهار والليل',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'مركب TR90 المقاوم وعدسات مستقطبة',
        finish: 'جونميتال مطفي / عدسات صفراء للرؤية الليلية والنهارية',
        dimensions: 'عدسة 64 ملم · جسر 14 ملم · ذراع 135 ملم',
        description: 'صُممت لتفادي الوهج الشديد في القيادة النهارية والليلية بفضل تصميم الدرع الواقي الخفيف.',
      },
      'men-eyewear-18': {
        name: 'نظارة شمسية مربعة مشطوفة أوبسيديان',
        category: 'النظارات',
        editionLabel: 'قطعة فردية',
        material: 'أسيتات ثلاثي الطبقات وحماية UV400',
        finish: 'أوبسيديان حريري / دخاني متدرج',
        dimensions: 'عدسة 53 ملم · جسر 19 ملم · ذراع 145 ملم',
        description: 'إطار مربع معماري بأذرع مشطوفة ومفصلات انسيابية وعدسات دخانية متدرجة عالية الأداء.',
      },
      'men-cuff-03': {
        name: 'سوار مفتوح من التيتانيوم المطروق',
        category: 'الأساور',
        editionLabel: 'قطعة فردية',
        material: 'تيتانيوم فضائي درجة 5',
        finish: 'رمادي خام مصقول بتشطيب حريري',
        dimensions: 'عرض 6 ملم · محيط داخلي 165 ملم',
        description:
          'سوار مفتوح مشكّل بدقة بحواف داخلية مشطوفة لراحة انسيابية طوال اليوم.',
      },
      'men-wallet-04': {
        name: 'حافظة بطاقات رفيعة من الجلد المحبب',
        category: 'الجلديات',
        editionLabel: 'قطعة فردية',
        material: 'جلد عجل فرنسي كامل الحبيبات',
        finish: 'إسبريسو فحمي',
        dimensions: '102 ملم × 72 ملم × 5 ملم',
        description:
          'حافظة بخمس فتحات مطوية يدوياً مع حواف مطلية وبطانة كتان واقية بتقنية حجب RFID.',
      },
      'men-ring-05': {
        name: 'خاتم سيجنيت مونوليث مشطوف',
        category: 'الخواتم',
        editionLabel: 'قطعة فردية',
        material: 'فضة إسترلينية 925 مطلية بالروديوم',
        finish: 'سطح حريري بحواف لامعة',
        dimensions: 'واجهة 11 ملم · المقاسات 8–11',
        description:
          'خاتم ثماني الأضلاع منخفض الارتفاع منحوت من الفضة الخالصة المختومة بأوجه هندسية متقنة.',
      },
      'men-cord-06': {
        name: 'سوار مضفر بمشبك بحري',
        category: 'الأساور',
        editionLabel: 'قطعة فردية',
        material: 'حبل داينيما مشمع ومشبك فولاذي',
        finish: 'رمادي أردوازي داكن',
        dimensions: 'سُمك 4 ملم · قابل للتعديل 170–205 ملم',
        description:
          'حبل تقني مزدوج الضفر مقاوم للعوامل الجوية ومزوّد بمشبك خطاف فولاذي سريع الإغلاق.',
      },
      'women-pearl-01': {
        name: 'أقراط لؤلؤ باروكي مطلية بالذهب',
        category: 'المجوهرات',
        editionLabel: 'منتج فردي',
        material: 'فضة مطلية بذهب 18 قيراط ولؤلؤ طبيعي',
        finish: 'ذهب دافئ مصقول',
        dimensions: 'انسياب 28 ملم · لؤلؤ قابل للفصل',
        description:
          'حلقات عضوية منحوتة يدوياً تتدلى منها لآلئ باروكية طبيعية مضيئة بمشبك مفصلي محكم.',
      },
      'women-clutch-02': {
        name: 'حقيبة كلاتش صغيرة عاجية منظمة',
        category: 'الحقائب الجلدية',
        editionLabel: 'منتج فردي',
        material: 'جلد عجل محبب كامل ونحاس',
        finish: 'عاجي ناعم / ذهب حريري',
        dimensions: '175 ملم × 135 ملم × 60 ملم',
        description:
          'تصميم هندسي متماسك مصنوع من الجلد المحبب الفاخر مع قفل معدني دوار متعدد الأوجه.',
      },
      'women-scarf-03': {
        name: 'وشاح حرير كومو المربع 70',
        category: 'الحرير',
        editionLabel: 'منتج فردي',
        material: '100% حرير تويل التوت عيار 16 مومي',
        finish: 'شمبانيا بحواف أردوازية',
        dimensions: '70 سم × 70 سم · حواف ملفوفة يدوياً',
        description:
          'وشاح مربع من الحرير الإيطالي اللامع منسوج في كومو بحواف ملفوفة يدوياً لتنسيقه على العنق أو المعصم أو الحقيبة.',
      },
      'women-cateye-04': {
        name: 'نظارة عين القطة بنقش السلحفاة',
        category: 'النظارات',
        editionLabel: 'منتج فردي',
        material: 'أسيتات حيوي وإطار سلكي ذهبي',
        finish: 'عنبر هافانا / عدسات بنية دافئة',
        dimensions: 'عدسة 50 ملم · جسر 19 ملم · ذراع 142 ملم',
        description:
          'إطار مسحوب بأناقة ومشطوف الحواف من الأسيتات النباتي مع عدسات متدرجة بحماية UV400 ومفصلات خماسية.',
      },
      'women-hairpin-05': {
        name: 'دبوس شعر هلالي من النحاس المنحوت',
        category: 'إكسسوارات الشعر',
        editionLabel: 'منتج فردي',
        material: 'نحاس صلب منحوت',
        finish: 'ذهب حريري مصقول يدوياً',
        dimensions: 'الطول 125 ملم · انحناء مريح',
        description:
          'دبوس شعر متوازن بتصميم هندسي يثبّت التسريحات المرفوعة بسلاسة ودون شد.',
      },
      'women-chain-06': {
        name: 'سوار سلسلة متموجة بنسج هيرينجبون',
        category: 'المجوهرات',
        editionLabel: 'منتج فردي',
        material: 'فضة معاد تدويرها مطلية بذهب 18 قيراط',
        finish: 'لمعان مرآتي حريري',
        dimensions: 'نسج مسطح 4.5 ملم · الطول 175 ملم',
        description:
          'سلسلة مسطحة انسيابية تلتف بنعومة حول المعصم مع مشبك صندوقي مخفي.',
      },
      'men-pouch-07': {
        name: 'حافظة هاتف جلد محبب أسود مطفي',
        category: 'حافظات الهاتف',
        editionLabel: 'قطعة فردية',
        material: 'جلد عجل محبب كامل وفولاذ داكن',
        finish: 'أوبسيديان مطفي / مشبك مصقول',
        dimensions: '185 ملم × 110 ملم × 28 ملم · حزام قابل للتعديل',
        description:
          'حافظة هاتف عمودية للحمل الكتفي من الجلد المحبب ببطانة مايكروفايبر ناعمة وجيب بطاقات خلفي ومشبك معدني سريع الفتح.',
      },
      'women-pouch-07': {
        name: 'حافظة هاتف جلد عاجي',
        category: 'حافظات الهاتف',
        editionLabel: 'منتج فردي',
        material: 'جلد عجل محبب ناعم ونحاس حريري',
        finish: 'عاجي ناعم / ذهب حريري',
        dimensions: '180 ملم × 108 ملم × 26 ملم · حزام قابل للفصل',
        description:
          'حافظة هاتف عمودية منحوتة من الجلد المحبب الفاخر مع قفل هندسي دوار وبطانة مخملية وحزام كتف رفيع.',
      },
      'men-pouch-08': {
        name: 'حافظة هاتف جلد كونياك فاخر',
        category: 'حافظات الهاتف',
        editionLabel: 'قطعة فردية',
        material: 'جلد عجل مدبوغ نباتياً وفولاذ داكن',
        finish: 'كونياك دافئ / مشبك مصقول',
        dimensions: '185 ملم × 110 ملم × 28 ملم · حزام قابل للتعديل',
        description:
          'حافظة هاتف عمودية أنيقة من جلد السرج الناعم بلون الكونياك مع حزام كتف رفيع قابل للفصل وجيب بطاقات خلفي.',
      },
      'women-pouch-08': {
        name: 'حافظة هاتف بسلسلة جلد عنابي داكن',
        category: 'حافظات الهاتف',
        editionLabel: 'منتج فردي',
        material: 'جلد عجل مصقول وسلسلة نحاس حريرية',
        finish: 'عنابي عميق / ذهب حريري',
        dimensions: '182 ملم × 106 ملم × 26 ملم · سلسلة قابلة للفصل',
        description:
          'حافظة هاتف عمودية منحوتة من الجلد العنابي الداكن مع قفل معدني دوار فاخر وسلسلة كتف ذهبية رقيقة.',
      },
      'pochette-iphone17-silicone-01': {
        name: 'حافظة سيليكون iPhone 17 Pro و Pro Max',
        category: 'حافظات الهاتف',
        editionLabel: 'حافظة للجنسين',
        material: 'سيليكون سائل ناعم الملمس وبطانة مايكروفايبر',
        finish: 'أحمر قرمزي',
        dimensions: 'iPhone 17 Pro / 17 Pro Max · حافة حماية بارزة للكاميرا',
        description:
          'حافظة حماية من السيليكون السائل باللون الأحمر القرمزي مع بطانة داخلية من المايكروفايبر، أزرار جانبية مريحة وحماية مرتفعة لإطار الكاميرا.',
      },
      'pochette-iphone17-silicone-02': {
        name: 'حافظة سيليكون iPhone 17 Pro و Pro Max — مرجاني وردي',
        category: 'حافظات الهاتف',
        editionLabel: 'حافظة للجنسين',
        material: 'سيليكون سائل ناعم الملمس وبطانة مايكروفايبر',
        finish: 'مرجاني وردي',
        dimensions: 'iPhone 17 Pro / 17 Pro Max · حافة حماية بارزة للكاميرا',
        description:
          'حافظة حماية من السيليكون السائل باللون المرجاني الوردي مع بطانة داخلية من المايكروفايبر، أزرار جانبية مريحة وحماية مرتفعة لإطار الكاميرا.',
      },
      'pochette-iphone17-silicone-03': {
        name: 'حافظة سيليكون iPhone 17 Pro و Pro Max — برتقالي مشرق',
        category: 'حافظات الهاتف',
        editionLabel: 'حافظة للجنسين',
        material: 'سيليكون سائل ناعم الملمس وبطانة مايكروفايبر',
        finish: 'برتقالي مشرق',
        dimensions: 'iPhone 17 Pro / 17 Pro Max · حافة حماية بارزة للكاميرا',
        description:
          'حافظة حماية من السيليكون السائل باللون البرتقالي المشرق مع بطانة داخلية من المايكروفايبر، أزرار جانبية مريحة وحماية مرتفعة لإطار الكاميرا.',
      },
      'pochette-iphone17-silicone-04': {
        name: 'حافظة سيليكون iPhone 17 Pro و Pro Max — أزرق كوبالت',
        category: 'حافظات الهاتف',
        editionLabel: 'حافظة للجنسين',
        material: 'سيليكون سائل ناعم الملمس وبطانة مايكروفايبر',
        finish: 'أزرق كوبالت',
        dimensions: 'iPhone 17 Pro / 17 Pro Max · حافة حماية بارزة للكاميرا',
        description:
          'حافظة حماية من السيليكون السائل بالأزرق الكوبالت مع بطانة داخلية من المايكروفايبر، أزرار جانبية مريحة وحماية مرتفعة لإطار الكاميرا.',
      },
    },
  },
};

export function isValidLanguage(value: string | null | undefined): value is Language {
  return value === 'en' || value === 'fr' || value === 'ar';
}

export function getDirection(lang: Language): 'ltr' | 'rtl' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

export function getTranslations(lang: Language): TranslationBundle {
  return BUNDLES[lang] ?? BUNDLES[DEFAULT_LANGUAGE];
}

export function translateCategory(category: string, lang: Language): string {
  const bundle = getTranslations(lang);
  const translateSingle = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) return '';
    if (bundle.categories[trimmed]) {
      return bundle.categories[trimmed];
    }
    const normalized = trimmed.toLowerCase();
    for (const [key, label] of Object.entries(bundle.categories)) {
      if (key.toLowerCase() === normalized) {
        return label;
      }
    }
    return trimmed;
  };

  if (category.includes(',')) {
    const translatedTokens = category
      .split(',')
      .map(translateSingle)
      .filter(Boolean);
    if (translatedTokens.length > 0) {
      return translatedTokens.join(lang === 'ar' ? '، ' : ', ');
    }
  }

  return translateSingle(category) || category;
}

export function localizeItem(item: AccessoryItem, lang: Language): AccessoryItem {
  if (lang === 'en') {
    return item;
  }
  const bundle = getTranslations(lang);
  const translated = bundle.items[item.id];
  if (!translated) {
    return {
      ...item,
      category: translateCategory(item.category, lang),
    };
  }
  return {
    ...item,
    name: translated.name,
    category: translated.category,
    editionLabel: translated.editionLabel,
    material: translated.material,
    finish: translated.finish,
    dimensions: translated.dimensions,
    description: translated.description,
  };
}

export function getDivisionLabel(division: StoreCollection, lang: Language): string {
  const t = getTranslations(lang);
  if (division === 'men') return t.store.menTitle;
  if (division === 'women') return t.store.womenTitle;
  if (division === 'packs') return t.store.packsTitle;
  return t.pochettes.heading;
}

export function parseLanguageFromSearch(search: string): Language | null {
  const params = new URLSearchParams(search);
  const langParam = params.get('lang');
  return isValidLanguage(langParam) ? langParam : null;
}

export function resolveInitialLanguage(
  search: string,
  storedPreference?: string | null
): Language {
  const fromUrl = parseLanguageFromSearch(search);
  if (fromUrl) return fromUrl;
  if (isValidLanguage(storedPreference)) return storedPreference;
  return DEFAULT_LANGUAGE;
}
