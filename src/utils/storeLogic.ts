import type {
  AccessoryItem,
  CartEntry,
  CheckoutCustomer,
  OrderRecord,
  PriceSortOrder,
  StoreCollection,
  StoreDivision,
  ValidationResult,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 0;
export const STANDARD_SHIPPING_FEE = 0;
export const WHATSAPP_ORDER_PHONE = '212674467757';
export const WHATSAPP_ORDER_DISPLAY = '+212 674-467757';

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

export function computeCartSummary(
  entries: CartEntry[],
  freeThreshold: number = FREE_SHIPPING_THRESHOLD
): {
  totalQuantity: number;
  subtotal: number;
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

  const shippingFee =
    subtotal === 0 || subtotal >= freeThreshold ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shippingFee;
  const amountUntilFreeShipping =
    subtotal === 0 ? freeThreshold : Math.max(0, freeThreshold - subtotal);

  return {
    totalQuantity,
    subtotal,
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
  orderNumber: string = `MG-${Math.floor(1000 + Math.random() * 9000)}`
): OrderRecord {
  const summary = computeCartSummary(entries);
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
    })),
    subtotal: summary.subtotal,
    shippingFee: summary.shippingFee,
    total: summary.total,
    status: 'Confirmed — Preparing Single-Piece Dispatch',
  };
}

export function buildWhatsAppOrderMessage(
  order: OrderRecord,
  localizedNames?: Record<string, string>
): string {
  const lines: string[] = [
    `MAGICOO STORE — Order #${order.orderNumber}`,
    '',
    'Items:',
    ...order.items.map((item) => {
      const displayName = localizedNames?.[item.id] ?? item.name;
      return `• ${displayName} (${item.sku}) × ${item.quantity} — ${formatCurrency(
        item.unitPrice * item.quantity
      )}`;
    }),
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
