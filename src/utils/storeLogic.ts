import type {
  AccessoryItem,
  CartEntry,
  CheckoutCustomer,
  CustomPackMember,
  OrderAddon,
  OrderAddonId,
  OrderRecord,
  PriceSortOrder,
  StoreCollection,
  StoreDivision,
  ValidationResult,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 0;
export const STANDARD_SHIPPING_FEE = 0;
export const CUSTOM_PACK_SIZE = 3;
export const CUSTOM_PACK_PRICE = 250;
export const ORDER_ADDON_PRICE = 20;
export const ORDER_ADDONS: readonly OrderAddon[] = [
  {
    id: 'cleaning_pack',
    sku: 'ADD-CLEAN-PACK',
    label: 'Pack Nettoyage',
    price: ORDER_ADDON_PRICE,
    includedItems: [
      'Chiffon de nettoyage',
      'Liquide de nettoyage',
      'Boîte',
    ],
  },
] as const;
export const WHATSAPP_ORDER_PHONE = '212660972451';
export const WHATSAPP_ORDER_DISPLAY = '+212 660-972451';

export function formatCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `${formatted} MAD`;
}

function normalizeFilterValue(value: string | undefined): string {
  return (value ?? '').trim().replace(/\s+/g, ' ');
}

export function parseCategoryTokens(rawCategory: string | undefined): string[] {
  const value = rawCategory ?? '';
  if (!value.trim()) return [];
  const seen = new Set<string>();
  const tokens: string[] = [];

  for (const part of value.split(',')) {
    const clean = normalizeFilterValue(part);
    if (!clean) continue;
    const key = clean.toUpperCase();
    if (!seen.has(key)) {
      seen.add(key);
      tokens.push(clean);
    }
  }
  return tokens;
}

export function categoryMatchesFilter(
  rawCategory: string | undefined,
  selectedCategory: string | undefined
): boolean {
  const normalizedSelected = normalizeFilterValue(selectedCategory).toUpperCase();
  if (!normalizedSelected || normalizedSelected === 'ALL' || normalizedSelected === 'TOUS' || normalizedSelected === 'TOUT') {
    return true;
  }

  const tokensUpper = parseCategoryTokens(rawCategory).map((token) =>
    token.toUpperCase()
  );
  return tokensUpper.includes(normalizedSelected);
}

export function itemBelongsToDivision(
  item: Pick<AccessoryItem, 'division' | 'divisions' | 'category'>,
  division: StoreCollection
): boolean {
  if (Array.isArray(item.divisions) && item.divisions.length > 0) {
    return item.divisions.includes(division);
  }
  return item.division === division;
}

export function getCategoriesForItems(items: AccessoryItem[]): string[] {
  const seen = new Map<string, string>();
  for (const item of items) {
    const tokens = parseCategoryTokens(item.category);
    for (const clean of tokens) {
      const key = clean.toUpperCase();
      if (!seen.has(key)) {
        seen.set(key, clean);
      }
    }
  }
  return ['All', ...Array.from(seen.values())];
}

export function getSubCategoriesForItems(
  items: AccessoryItem[],
  category: string = 'All'
): string[] {
  const seen = new Map<string, string>();

  for (const item of items) {
    if (!categoryMatchesFilter(item.category, category)) {
      continue;
    }

    const cleanSub = normalizeFilterValue(item.subCategory);
    if (!cleanSub) continue;
    const key = cleanSub.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, cleanSub);
    }
  }

  return ['All', ...Array.from(seen.values())];
}

export function formatSubCategoryLabel(subCategory: string): string {
  const clean = normalizeFilterValue(subCategory);
  if (!clean || clean.toLowerCase() === 'all') {
    return 'All';
  }
  return clean
    .toLowerCase()
    .replace(/\b[a-z]/g, (char) => char.toUpperCase());
}

export function filterStoreItems(
  items: AccessoryItem[],
  category: string,
  searchQuery: string,
  subCategory: string = 'All'
): AccessoryItem[] {
  const normalizedSubCategory = normalizeFilterValue(subCategory).toLowerCase();
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    if (!categoryMatchesFilter(item.category, category)) {
      return false;
    }

    const matchesSubCategory =
      !normalizedSubCategory ||
      normalizedSubCategory === 'all' ||
      normalizeFilterValue(item.subCategory).toLowerCase() === normalizedSubCategory;

    if (!matchesSubCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      item.name,
      item.category,
      item.subCategory ?? '',
      item.material,
      item.finish,
      item.sku,
      item.description,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function sortStoreItems(
  items: AccessoryItem[],
  sortOrder: PriceSortOrder = 'default'
): AccessoryItem[] {
  if (sortOrder === 'default') {
    return items;
  }
  const copy = [...items];
  copy.sort((a, b) => {
    const priceA = Number.isFinite(a.price) ? a.price : 0;
    const priceB = Number.isFinite(b.price) ? b.price : 0;
    if (sortOrder === 'price-desc') {
      return priceB - priceA;
    }
    return priceA - priceB;
  });
  return copy;
}

export function parsePromoEndDate(rawEndDate: string | undefined): Date | null {
  const trimmed = (rawEndDate ?? '').trim();
  if (!trimmed) {
    return null;
  }

  // Date-only ISO format: YYYY-MM-DD -> valid until end of that local day
  const isoDateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoDateOnly) {
    const year = Number(isoDateOnly[1]);
    const month = Number(isoDateOnly[2]) - 1;
    const day = Number(isoDateOnly[3]);
    const parsed = new Date(year, month, day, 23, 59, 59, 999);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  // French / Sheet date format: DD/MM/YYYY or DD/MM/YYYY HH:mm(:ss)
  const dmyMatch =
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(
      trimmed
    );
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]) - 1;
    const year = Number(dmyMatch[3]);
    const hasTime = dmyMatch[4] !== undefined;
    const hour = hasTime ? Number(dmyMatch[4]) : 23;
    const minute = hasTime ? Number(dmyMatch[5]) : 59;
    const second = hasTime ? Number(dmyMatch[6] ?? 0) : 59;
    const ms = hasTime ? 0 : 999;
    const parsed = new Date(year, month, day, hour, minute, second, ms);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const timestamp = Date.parse(trimmed);
  if (Number.isNaN(timestamp)) {
    return null;
  }
  return new Date(timestamp);
}

export function isPromoDateActive(
  rawEndDate: string | undefined,
  now: Date = new Date()
): boolean {
  const trimmed = (rawEndDate ?? '').trim();
  if (!trimmed) {
    return true;
  }
  const endDate = parsePromoEndDate(trimmed);
  if (!endDate) {
    return false;
  }
  return now.getTime() < endDate.getTime();
}

export function isPromotionalItem(
  item: AccessoryItem,
  now: Date = new Date()
): boolean {
  if (!isPromoDateActive(item.promoEndDate, now)) {
    return false;
  }
  return Boolean(
    item.isPromo ||
      (typeof item.originalPrice === 'number' &&
        Number.isFinite(item.originalPrice) &&
        item.originalPrice > item.price)
  );
}

export function getPromotionalItems(
  items: AccessoryItem[],
  now: Date = new Date()
): AccessoryItem[] {
  return items.filter((item) => isPromotionalItem(item, now));
}

export function getMobilePochettes(
  items: AccessoryItem[],
  divisionFilter: 'all' | StoreDivision = 'all'
): AccessoryItem[] {
  return items.filter((item) => {
    const isPochette =
      categoryMatchesFilter(item.category, 'Phone Pouches') ||
      itemBelongsToDivision(item, 'pochettes');
    if (!isPochette) return false;
    if (divisionFilter === 'all') return true;
    return itemBelongsToDivision(item, divisionFilter);
  });
}

export function computeDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price || originalPrice <= 0) {
    return 0;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function nextCardIndex(
  currentIndex: number,
  totalItems: number,
  direction: 'next' | 'prev'
): number {
  if (totalItems <= 0) {
    return 0;
  }
  const safeCurrent = ((currentIndex % totalItems) + totalItems) % totalItems;
  if (direction === 'next') {
    return (safeCurrent + 1) % totalItems;
  }
  return (safeCurrent - 1 + totalItems) % totalItems;
}

export function getIndividualStoreItems(items: AccessoryItem[]): AccessoryItem[] {
  return items.filter((item) => {
    if (item.isCustomPack || item.stock <= 0) {
      return false;
    }
    const divisions =
      Array.isArray(item.divisions) && item.divisions.length > 0
        ? item.divisions
        : [item.division];
    return divisions.some((div) => div !== 'packs');
  });
}

export function normalizeCustomPackQty(
  qty: number | undefined,
  fallback: number = CUSTOM_PACK_SIZE
): number {
  return typeof qty === 'number' && Number.isInteger(qty) && qty >= 1 && qty <= 50
    ? qty
    : fallback;
}

export function togglePackSelection(
  selectedIds: string[],
  itemId: string,
  maxSize: number = CUSTOM_PACK_SIZE
): string[] {
  const limit = normalizeCustomPackQty(maxSize);
  if (selectedIds.includes(itemId)) {
    return selectedIds.filter((id) => id !== itemId);
  }
  if (selectedIds.length >= limit) {
    return [...selectedIds];
  }
  return [...selectedIds, itemId];
}

export function isCustomPackEntry(entry: CartEntry): boolean {
  return entry.type === 'pack' || Boolean(entry.item.isCustomPack);
}

export function formatCustomPackTitle(
  memberNames: string[],
  titlePrefix: string = 'Pack Personnalisé'
): string {
  const prefix = titlePrefix.trim() || 'Pack Personnalisé';
  return `${prefix} (${memberNames.join(', ')})`;
}

export function normalizeCustomPackPrice(
  price: number | undefined,
  fallback: number = CUSTOM_PACK_PRICE
): number {
  return typeof price === 'number' && Number.isFinite(price) && price > 0
    ? price
    : fallback;
}

export function createCustomPackCartEntry(
  selectedItems: AccessoryItem[],
  options?: {
    id?: string;
    titlePrefix?: string;
    packPrice?: number;
    packQty?: number;
  }
): CartEntry {
  const requiredQty = normalizeCustomPackQty(options?.packQty);
  if (selectedItems.length !== requiredQty) {
    throw new Error(
      `A custom pack requires exactly ${requiredQty} ${requiredQty === 1 ? 'product' : 'products'} (received ${selectedItems.length}).`
    );
  }

  const resolvedPrice = normalizeCustomPackPrice(options?.packPrice);
  const members: CustomPackMember[] = selectedItems.map((item) => ({
    id: item.id,
    sku: item.sku,
    name: item.name,
    price: item.price,
    category: item.category,
    imageUrl: item.imageUrl,
  }));

  const sortedKey = [...members]
    .map((member) => member.id)
    .sort((a, b) => a.localeCompare(b))
    .join('__');

  const id = options?.id ?? `custom-pack-${sortedKey}`;
  const memberNames = members.map((member) => member.name);
  const individualTotal = selectedItems.reduce(
    (sum, item) => sum + (Number.isFinite(item.price) ? item.price : 0),
    0
  );
  const minStock = Math.min(
    ...selectedItems.map((item) =>
      Number.isFinite(item.stock) ? Math.max(0, Math.floor(item.stock)) : 1
    )
  );
  const galleryImages = selectedItems
    .map((item) => item.imageUrl?.trim())
    .filter((url): url is string => Boolean(url));

  const packItem: AccessoryItem = {
    id,
    sku: `MG-PACK-${requiredQty}`,
    division: 'packs',
    divisions: ['packs'],
    databaseSource: 'packs_single',
    name: formatCustomPackTitle(memberNames, options?.titlePrefix),
    category: 'Packs',
    price: resolvedPrice,
    originalPrice:
      individualTotal > resolvedPrice ? individualTotal : undefined,
    material: `Pack Personnalisé (${requiredQty} ${requiredQty === 1 ? 'pièce' : 'pièces'})`,
    finish: 'Sélection Client',
    stock: Math.max(1, minStock),
    editionLabel: `Pack ${requiredQty} ${requiredQty === 1 ? 'Produit' : 'Produits'}`,
    dimensions: `${requiredQty} ${requiredQty === 1 ? 'article inclus' : 'articles inclus'}`,
    description: memberNames.join(', '),
    imageUrl: galleryImages[0],
    galleryImages: galleryImages.length > 0 ? galleryImages : undefined,
    isCustomPack: true,
    packItems: members,
  };

  return {
    type: 'pack',
    item: packItem,
    quantity: 1,
  };
}

export function syncCartCustomPackPrices(
  entries: CartEntry[],
  packPrice: number,
  packQty?: number
): CartEntry[] {
  const resolvedPrice = normalizeCustomPackPrice(packPrice);
  const targetQty =
    packQty !== undefined ? normalizeCustomPackQty(packQty) : undefined;
  let changed = false;

  const updated = entries.map((entry) => {
    if (!isCustomPackEntry(entry)) return entry;
    if (
      targetQty !== undefined &&
      Array.isArray(entry.item.packItems) &&
      entry.item.packItems.length !== targetQty
    ) {
      return entry;
    }
    const individualTotal = Array.isArray(entry.item.packItems)
      ? entry.item.packItems.reduce(
          (sum, member) => sum + (Number.isFinite(member.price) ? member.price : 0),
          0
        )
      : entry.item.originalPrice ?? 0;
    const nextOriginalPrice =
      individualTotal > resolvedPrice ? individualTotal : undefined;

    if (
      entry.item.price === resolvedPrice &&
      entry.item.originalPrice === nextOriginalPrice
    ) {
      return entry;
    }

    changed = true;
    return {
      ...entry,
      item: {
        ...entry.item,
        price: resolvedPrice,
        originalPrice: nextOriginalPrice,
      },
    };
  });

  return changed ? updated : entries;
}

export function normalizeOrderAddonIds(raw: unknown): OrderAddonId[] {
  if (!Array.isArray(raw)) return [];
  const selected = new Set<string>(
    raw.filter((value): value is string => typeof value === 'string')
  );
  return ORDER_ADDONS.filter((addon) => selected.has(addon.id)).map(
    (addon) => addon.id
  );
}

export function toggleOrderAddon(
  selectedIds: OrderAddonId[],
  addonId: OrderAddonId
): OrderAddonId[] {
  const current = new Set(normalizeOrderAddonIds(selectedIds));
  if (current.has(addonId)) {
    current.delete(addonId);
  } else {
    current.add(addonId);
  }
  return ORDER_ADDONS.filter((addon) => current.has(addon.id)).map(
    (addon) => addon.id
  );
}

export function resolveSelectedOrderAddons(
  selectedIds: OrderAddonId[] = []
): OrderAddon[] {
  const normalized = new Set(normalizeOrderAddonIds(selectedIds));
  return ORDER_ADDONS.filter((addon) => normalized.has(addon.id)).map(
    (addon) => ({
      ...addon,
      ...(addon.includedItems ? { includedItems: [...addon.includedItems] } : {}),
    })
  );
}

export function computeCartSummary(
  entries: CartEntry[],
  freeThreshold: number = FREE_SHIPPING_THRESHOLD,
  selectedAddonIds: OrderAddonId[] = []
): {
  totalQuantity: number;
  subtotal: number;
  addonsTotal: number;
  shippingFee: number;
  total: number;
  amountUntilFreeShipping: number;
} {
  let totalQuantity = 0;
  let subtotal = 0;

  for (const entry of entries) {
    const qty = Math.max(0, Math.floor(entry.quantity));
    if (qty === 0) continue;
    totalQuantity += qty;
    subtotal += entry.item.price * qty;
  }

  const addonsTotal =
    totalQuantity > 0
      ? resolveSelectedOrderAddons(selectedAddonIds).reduce(
          (sum, addon) => sum + addon.price,
          0
        )
      : 0;
  const shippingFee =
    subtotal === 0 || subtotal >= freeThreshold ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + addonsTotal + shippingFee;
  const amountUntilFreeShipping =
    subtotal === 0 ? freeThreshold : Math.max(0, freeThreshold - subtotal);

  return {
    totalQuantity,
    subtotal,
    addonsTotal,
    shippingFee,
    total,
    amountUntilFreeShipping,
  };
}

export function validateOrderInput(customer: CheckoutCustomer): ValidationResult {
  const errors: Partial<Record<keyof CheckoutCustomer, string>> = {};

  if (customer.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const digits = customer.phone.replace(/\D/g, '');
  if (digits.length < 7) {
    errors.phone = 'Please enter a valid contact phone number.';
  }

  if (customer.address.trim().length < 5) {
    errors.address = 'Please enter your street delivery address.';
  }

  if (customer.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createLocalOrderRecord(
  customer: CheckoutCustomer,
  entries: CartEntry[],
  orderNumber: string = `MG-${Math.floor(1000 + Math.random() * 9000)}`,
  selectedAddonIds: OrderAddonId[] = []
): OrderRecord {
  const summary = computeCartSummary(
    entries,
    FREE_SHIPPING_THRESHOLD,
    selectedAddonIds
  );
  const selectedAddons =
    summary.totalQuantity > 0 ? resolveSelectedOrderAddons(selectedAddonIds) : [];
  return {
    orderNumber,
    createdAt: new Date().toISOString(),
    customer: {
      fullName: customer.fullName.trim(),
      phone: customer.phone.trim(),
      address: customer.address.trim(),
      city: customer.city.trim(),
    },
    items: entries.map(({ item, quantity }) => ({
      id: item.id,
      sku: item.sku,
      name: item.name,
      division: item.division,
      databaseSource: item.databaseSource,
      unitPrice: item.price,
      quantity,
      ...(item.isCustomPack ? { isCustomPack: true } : {}),
      ...(item.packItems && item.packItems.length > 0
        ? { packItems: item.packItems }
        : {}),
    })),
    ...(selectedAddons.length > 0
      ? { addons: selectedAddons, addonsTotal: summary.addonsTotal }
      : {}),
    subtotal: summary.subtotal,
    shippingFee: summary.shippingFee,
    total: summary.total,
    status: 'Confirmed — Preparing Single-Piece Dispatch',
  };
}

export function formatOrderLineForWhatsApp(
  line: {
    id: string;
    sku: string;
    name: string;
    unitPrice: number;
    quantity: number;
    isCustomPack?: boolean;
    packItems?: CustomPackMember[];
  },
  localizedNames?: Record<string, string>
): string[] {
  const displayName = localizedNames?.[line.id] ?? line.name;
  const lineTotal = formatCurrency(line.unitPrice * line.quantity);
  const header = `• ${displayName} (${line.sku}) × ${line.quantity} — ${lineTotal}`;
  if (line.isCustomPack && line.packItems && line.packItems.length > 0) {
    const memberLines = line.packItems.map((member) => {
      const memberName = localizedNames?.[member.id] ?? member.name;
      return `   - ${memberName} (${member.sku})`;
    });
    return [header, ...memberLines];
  }
  return [header];
}

export function buildWhatsAppOrderMessage(
  order: OrderRecord,
  localizedNames?: Record<string, string>
): string {
  const addonLines =
    order.addons && order.addons.length > 0
      ? [
          '',
          'Options:',
          ...order.addons.flatMap((addon) => {
            const label = localizedNames?.[addon.id] ?? addon.label;
            const subItems =
              addon.includedItems?.map((itemLabel) => `   - ${itemLabel}`) ?? [];
            return [`• ${label} (+${formatCurrency(addon.price)})`, ...subItems];
          }),
        ]
      : [];
  const lines: string[] = [
    `MAGICOO STORE — Order #${order.orderNumber}`,
    '',
    'Items:',
    ...order.items.flatMap((item) =>
      formatOrderLineForWhatsApp(item, localizedNames)
    ),
    ...addonLines,
    '',
    `Delivery: Free (Cash on Delivery)`,
    `Total: ${formatCurrency(order.total)}`,
    '',
    'Customer Details:',
    `Name: ${order.customer.fullName}`,
    `Phone: ${order.customer.phone}`,
    `Address: ${order.customer.address}, ${order.customer.city}`,
  ];
  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(
  message: string,
  phoneNumber: string = WHATSAPP_ORDER_PHONE
): string {
  const cleanDigits = phoneNumber.replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function parseStoreFromSearch(search: string): StoreCollection | null {
  const params = new URLSearchParams(search);
  const storeParam = params.get('store');
  if (
    storeParam === 'men' ||
    storeParam === 'women' ||
    storeParam === 'pochettes' ||
    storeParam === 'packs'
  ) {
    return storeParam;
  }
  if (params.get('autostart') === '1') {
    return 'men';
  }
  return null;
}
