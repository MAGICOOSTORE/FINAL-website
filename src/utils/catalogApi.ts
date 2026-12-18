import type {
  AccessoryItem,
  DatabaseSource,
  StoreCollection,
  StoreOverview,
} from '../types/store';
import {
  CUSTOM_PACK_PRICE,
  CUSTOM_PACK_SIZE,
  getPromotionalItems,
  isPromoDateActive,
  itemBelongsToDivision,
  normalizeCustomPackQty,
  parseCategoryTokens,
} from './storeLogic';

export const GOOGLE_SHEETS_API_URL =
  'https://script.google.com/macros/s/AKfycbz4es-XsljpngVDotq-B0flyEzshc6OHcWpZLsG_s_ypVC8J3Rpydu8jNOFBhLWIPe_/exec';

export const PRODUCT_IMAGE_PLACEHOLDER = 'images/product-placeholder.svg';

export interface ApiProductRaw {
  id?: unknown;
  name?: unknown;
  price?: unknown;
  category?: unknown;
  sub_category?: unknown;
  image?: unknown;
  image_url?: unknown;
  imageUrl?: unknown;
  description?: unknown;
  [key: string]: unknown;
}

const warnedImageUrls = new Set<string>();

export function normalizeCatalogLabel(raw: unknown): string {
  if (typeof raw === 'string') {
    return raw.trim().replace(/\s+/g, ' ');
  }
  if (raw !== undefined && raw !== null) {
    return String(raw).trim().replace(/\s+/g, ' ');
  }
  return '';
}

export function isImgbbPageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host !== 'ibb.co' && host !== 'www.ibb.co') {
      return false;
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    return segments.length === 1;
  } catch {
    return false;
  }
}

export function warnImageLoadFailure(url: string, reason = 'Failed to load product image'): void {
  const trimmed = url.trim();
  if (!trimmed) return;
  const key = `${reason}:${trimmed}`;
  if (warnedImageUrls.has(key)) return;
  warnedImageUrls.add(key);
  console.warn(`[MAGICOO] ${reason}: ${trimmed}`);
}

export function parseApiPrice(rawPrice: unknown): number {
  if (typeof rawPrice === 'number') {
    return Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : 0;
  }
  if (typeof rawPrice === 'string') {
    const cleaned = rawPrice.trim().replace(/[^\d.,-]/g, '');
    if (!cleaned) return 0;
    // Handle single comma decimal separator like "120,50" vs thousands separators
    const normalized =
      cleaned.includes(',') && !cleaned.includes('.')
        ? cleaned.replace(',', '.')
        : cleaned.replace(/,/g, '');
    const parsed = Number(normalized);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }
  return 0;
}

function isPromoTagToken(token: string): boolean {
  const normalized = normalizeCatalogLabel(token).toLowerCase();
  return /^(promo|promotion|promotions|solde|soldes|offre|offres|discount|sale)$/.test(
    normalized
  );
}

function inferSingleTokenDivision(token: string): StoreCollection {
  const normalized = normalizeCatalogLabel(token).toLowerCase();

  if (/\bpacks?\b|coffret|bundle|ensemble|باقات|باك/.test(normalized)) {
    return 'packs';
  }

  if (
    /femme|women|woman|lady|ladies|earring|necklace|scarf|clutch|handbag|pearl|نساء|نسائي|سيدات/.test(
      normalized
    )
  ) {
    return 'women';
  }

  if (
    /pochette|pouch|phone|case|coque|silicone|iphone|samsung|housse|حافظة|جراب/.test(
      normalized
    )
  ) {
    return 'pochettes';
  }

  return 'men';
}

export function inferDivisionsFromCategory(category: string): StoreCollection[] {
  const tokens = parseCategoryTokens(category);
  if (tokens.length === 0) {
    return ['men'];
  }

  const nonPromoTokens = tokens.filter((token) => !isPromoTagToken(token));
  const effectiveTokens = nonPromoTokens.length > 0 ? nonPromoTokens : tokens;

  const divisions: StoreCollection[] = [];
  for (const token of effectiveTokens) {
    const mapped = inferSingleTokenDivision(token);
    if (!divisions.includes(mapped)) {
      divisions.push(mapped);
    }
  }
  return divisions.length > 0 ? divisions : ['men'];
}

export function inferDivisionFromCategory(category: string): StoreCollection {
  return inferDivisionsFromCategory(category)[0] ?? 'men';
}

function getDatabaseSourceForDivision(division: StoreCollection): DatabaseSource {
  if (division === 'women') return 'women_articles_single';
  if (division === 'pochettes') return 'pochettes_single';
  if (division === 'packs') return 'packs_single';
  return 'men_accessories_single';
}

function getRecordField(
  record: Record<string, unknown>,
  candidateKeys: string[]
): unknown {
  for (const key of candidateKeys) {
    if (key in record && record[key] !== undefined && record[key] !== null) {
      return record[key];
    }
  }
  const normalizedMap = new Map<string, unknown>();
  for (const [rawKey, value] of Object.entries(record)) {
    const cleanKey = rawKey.trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (!normalizedMap.has(cleanKey)) {
      normalizedMap.set(cleanKey, value);
    }
  }
  for (const key of candidateKeys) {
    const cleanCandidate = key.trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (normalizedMap.has(cleanCandidate)) {
      const value = normalizedMap.get(cleanCandidate);
      if (value !== undefined && value !== null) {
        return value;
      }
    }
  }
  return undefined;
}

function collectUrlsFromText(text: string): string[] {
  let value = text.trim();
  if (!value) {
    return [];
  }

  // Strip accidental wrapping quotes from CSV cells
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }

  // Extract URLs from any pasted HTML <img src="..."> snippets
  const htmlMatches: string[] = [];
  const imgTagRegex = /<img\b[^>]*\bsrc\s*=\s*['"]([^'"]+)['"]/gi;
  let match: RegExpExecArray | null;
  while ((match = imgTagRegex.exec(value)) !== null) {
    const src = match[1]?.trim();
    if (src) htmlMatches.push(src);
  }
  if (htmlMatches.length > 0) {
    return htmlMatches;
  }

  // Split comma-, semicolon-, pipe-, newline-, or space-separated URLs cleanly
  const parts = value
    .split(/,\s*(?=https?:\/\/|images\/)|[\r\n|;]+|\s+(?=https?:\/\/)/i)
    .map((part) => part.trim().replace(/^['"]|['"]$/g, '').trim())
    .filter((part) => part.length > 0);

  return parts;
}

function normalizeGoogleDriveImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host === 'drive.google.com' || host === 'www.drive.google.com') {
      const fileMatch = /\/file\/d\/([^/]+)/.exec(parsed.pathname);
      const id = fileMatch?.[1] ?? parsed.searchParams.get('id');
      if (id) {
        return `https://lh3.googleusercontent.com/d/${id}`;
      }
    }
  } catch {
    // Keep non-URL relative asset paths untouched
  }
  return trimmed;
}

export function extractImageUrls(raw: unknown): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();

  const pushUnique = (candidate: string) => {
    const normalized = normalizeGoogleDriveImageUrl(candidate);
    if (!normalized || seen.has(normalized)) return;
    seen.add(normalized);
    urls.push(normalized);
  };

  if (Array.isArray(raw)) {
    for (const entry of raw) {
      for (const extracted of extractImageUrls(entry)) {
        pushUnique(extracted);
      }
    }
    return urls;
  }

  if (typeof raw === 'string') {
    for (const extracted of collectUrlsFromText(raw)) {
      pushUnique(extracted);
    }
  }

  return urls;
}

export function extractDirectImageUrl(raw: unknown): string | undefined {
  return extractImageUrls(raw)[0];
}

function parseDiscountPercent(raw: unknown): number {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 && raw < 100 ? Math.round(raw) : 0;
  }
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/[^\d.,-]/g, '').replace(',', '.');
    if (!cleaned) return 0;
    const parsed = Math.abs(Number(cleaned));
    return Number.isFinite(parsed) && parsed > 0 && parsed < 100
      ? Math.round(parsed)
      : 0;
  }
  return 0;
}

function parsePromoFlag(raw: unknown): { isPromo: boolean; discountPct: number } {
  if (typeof raw === 'boolean') {
    return { isPromo: raw, discountPct: 0 };
  }
  if (typeof raw === 'number') {
    return { isPromo: raw > 0, discountPct: 0 };
  }
  if (typeof raw !== 'string') {
    return { isPromo: false, discountPct: 0 };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { isPromo: false, discountPct: 0 };
  }
  const lower = trimmed.toLowerCase();
  if (['false', 'no', 'non', '0', 'off', 'none', '-'].includes(lower)) {
    return { isPromo: false, discountPct: 0 };
  }
  if (trimmed.includes('%')) {
    const pct = parseDiscountPercent(trimmed);
    return { isPromo: pct > 0, discountPct: pct };
  }
  return { isPromo: true, discountPct: 0 };
}

function parseApiStock(raw: unknown): number {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 5;
  }
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const parsed = Number(raw.trim().replace(/[^\d-]/g, ''));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 5;
  }
  return 5;
}

export function normalizeApiProduct(
  raw: unknown,
  index: number
): AccessoryItem | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const record = raw as ApiProductRaw;
  const rawName = normalizeCatalogLabel(getRecordField(record, ['name', 'title']));

  if (!rawName) {
    return null;
  }

  const rawId = getRecordField(record, ['id']);
  const id =
    rawId !== undefined &&
    rawId !== null &&
    String(rawId).trim().length > 0
      ? String(rawId).trim()
      : `sheet-item-${index + 1}`;

  const category =
    normalizeCatalogLabel(getRecordField(record, ['category', 'cat'])) ||
    'Accessories';
  const subCategory =
    normalizeCatalogLabel(getRecordField(record, ['sub_category', 'subcategory', 'subCategory'])) ||
    undefined;

  const regularPrice = parseApiPrice(getRecordField(record, ['price']));
  let price = regularPrice;
  let originalPrice = parseApiPrice(
    getRecordField(record, [
      'original_price',
      'originalPrice',
      'old_price',
      'oldPrice',
      'compare_at_price',
      'compareAtPrice',
      'ancien_prix',
      'ancienPrix',
      'prix_barre',
      'prixBarre',
      'prix_initial',
      'regular_price',
      'before_price',
    ])
  );

  const promoPrice = parseApiPrice(
    getRecordField(record, [
      'promo_price',
      'promoPrice',
      'sale_price',
      'salePrice',
      'prix_promo',
      'prixPromo',
      'discount_price',
      'discountPrice',
      'special_price',
    ])
  );

  const rawPromoEndDate = normalizeCatalogLabel(
    getRecordField(record, [
      'promoEndDate',
      'promo_end_date',
      'promoEnd',
      'promo_end',
      'end_date',
      'date_fin_promo',
    ])
  );
  const promoEndDate = rawPromoEndDate || undefined;
  const dateActive = isPromoDateActive(promoEndDate);

  const explicitDiscount = parseDiscountPercent(
    getRecordField(record, [
      'discount',
      'discount_percent',
      'discountPercent',
      'remise',
      'reduction',
      'promo_percent',
      'pourcentage',
      'off',
    ])
  );

  const rawPromoFlag = getRecordField(record, [
    'isPromo',
    'is_promo',
    'promo',
    'promotion',
    'en_promo',
    'on_sale',
    'solde',
    'offre',
  ]);
  const hasExplicitPromoField = rawPromoFlag !== undefined;
  const promoFlag = parsePromoFlag(rawPromoFlag);
  const discountPct = explicitDiscount > 0 ? explicitDiscount : promoFlag.discountPct;

  const explicitlyDisabledBySheet =
    hasExplicitPromoField && !promoFlag.isPromo && explicitDiscount === 0;

  let resolvedOriginalPrice: number | undefined;
  let isPromo = false;

  if (dateActive && !explicitlyDisabledBySheet) {
    if (promoPrice > 0) {
      if (price > 0 && promoPrice < price) {
        originalPrice = Math.max(originalPrice, price);
        price = promoPrice;
      } else if (price === 0) {
        price = promoPrice;
      }
    }

    if (discountPct > 0 && discountPct < 100 && originalPrice <= price && price > 0) {
      originalPrice = Math.round(price / (1 - discountPct / 100));
    }

    resolvedOriginalPrice = originalPrice > price ? originalPrice : undefined;
    isPromo = Boolean(
      promoFlag.isPromo || resolvedOriginalPrice || discountPct > 0
    );
  }

  const stock = parseApiStock(
    getRecordField(record, ['stock', 'qty', 'quantity', 'quantite'])
  );

  const galleryImages = extractImageUrls([
    getRecordField(record, [
      'image_url',
      'image',
      'imageUrl',
      'images',
      'gallery',
      'img',
      'photo_url',
      'photo',
    ]),
    getRecordField(record, ['image_2', 'image2', 'image_url_2']),
    getRecordField(record, ['image_3', 'image3', 'image_url_3']),
    getRecordField(record, ['image_4', 'image4', 'image_url_4']),
  ]);
  const image = galleryImages[0];

  const rawDescription = getRecordField(record, ['description', 'desc']);
  const description =
    typeof rawDescription === 'string' && rawDescription.trim().length > 0
      ? rawDescription.trim()
      : rawName;

  const divisions = inferDivisionsFromCategory(category);
  const division = divisions[0] ?? 'men';
  const skuSuffix = id.replace(/[^a-zA-Z0-9-]/g, '').padStart(3, '0');

  return {
    id,
    sku: `MG-${skuSuffix}`,
    division,
    divisions,
    databaseSource: getDatabaseSourceForDivision(division),
    name: rawName,
    category,
    subCategory,
    price,
    originalPrice: resolvedOriginalPrice,
    isPromo: isPromo || undefined,
    promoEndDate: isPromo ? promoEndDate : undefined,
    material: category,
    finish: 'Atelier Edition',
    stock,
    editionLabel: 'Single Piece',
    dimensions: 'Standard Fit',
    description,
    imageUrl: image,
    galleryImages: galleryImages.length > 0 ? galleryImages : undefined,
  };
}

export function mapApiCatalog(payload: unknown): AccessoryItem[] {
  let rows: unknown[];

  if (Array.isArray(payload)) {
    rows = payload;
  } else if (
    payload &&
    typeof payload === 'object' &&
    Array.isArray((payload as { data?: unknown }).data)
  ) {
    rows = (payload as { data: unknown[] }).data;
  } else if (
    payload &&
    typeof payload === 'object' &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    rows = (payload as { items: unknown[] }).items;
  } else {
    throw new Error('Unexpected catalog payload format.');
  }

  const items: AccessoryItem[] = [];
  for (let i = 0; i < rows.length; i += 1) {
    const normalized = normalizeApiProduct(rows[i], i);
    if (normalized) {
      items.push(normalized);
    }
  }
  return items;
}

function collectDistinctCaseInsensitive(values: Array<string | undefined>): string[] {
  const seen = new Map<string, string>();
  for (const val of values) {
    const trimmed = normalizeCatalogLabel(val);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, trimmed);
    }
  }
  return Array.from(seen.values());
}

function collectDivisionCategories(
  items: AccessoryItem[],
  targetDivision: StoreCollection
): string[] {
  const tokens: Array<string | undefined> = [];
  for (const item of items) {
    const itemTokens = parseCategoryTokens(item.category);
    const matching = itemTokens.filter(
      (tok) => inferSingleTokenDivision(tok) === targetDivision
    );
    tokens.push(...(matching.length > 0 ? matching : itemTokens));
  }
  return collectDistinctCaseInsensitive(tokens);
}

export function buildStoreOverview(items: AccessoryItem[]): StoreOverview {
  const menItems = items.filter((item) => itemBelongsToDivision(item, 'men'));
  const womenItems = items.filter((item) => itemBelongsToDivision(item, 'women'));
  const pochetteItems = items.filter((item) => itemBelongsToDivision(item, 'pochettes'));
  const packItems = items.filter((item) => itemBelongsToDivision(item, 'packs'));

  return {
    men: {
      databaseName: 'men_accessories_single',
      itemCount: menItems.length,
      categories: collectDivisionCategories(menItems, 'men'),
      heroImage: 'https://raw.githubusercontent.com/MAGICOOSTORE/FINAL-website/main/public/ad/1.png',
    },
    women: {
      databaseName: 'women_articles_single',
      itemCount: womenItems.length,
      categories: collectDivisionCategories(womenItems, 'women'),
      heroImage: 'https://raw.githubusercontent.com/MAGICOOSTORE/FINAL-website/main/public/ad/2.png',
    },
    pochettes: {
      databaseName: 'pochettes_single',
      itemCount: pochetteItems.length,
      categories: collectDivisionCategories(pochetteItems, 'pochettes'),
      heroImage: 'https://raw.githubusercontent.com/MAGICOOSTORE/FINAL-website/main/public/ad/4.png',
    },
    packs: {
      databaseName: 'packs_single',
      itemCount: packItems.length,
      categories: collectDivisionCategories(packItems, 'packs'),
      heroImage: 'https://raw.githubusercontent.com/MAGICOOSTORE/FINAL-website/main/public/ad/3.png',
    },
    promoItems: getPromotionalItems(items),
  };
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseCsvCatalog(csvText: string): AccessoryItem[] {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return [];
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCsvLine(lines[i]);
    const row: Record<string, string> = {};
    for (let col = 0; col < headers.length; col += 1) {
      const header = headers[col];
      if (header) {
        row[header] = (values[col] ?? '').trim();
      }
    }
    rows.push(row);
  }
  return mapApiCatalog(rows);
}

export async function fetchCatalogFromApi(
  signal?: AbortSignal
): Promise<AccessoryItem[]> {
  const response = await fetch(GOOGLE_SHEETS_API_URL, {
    method: 'GET',
    redirect: 'follow',
    cache: 'no-store',
    signal,
  });

  if (!response.ok) {
    throw new Error(`Catalog request failed (HTTP ${response.status}).`);
  }

  const text = await response.text();
  try {
    const payload: unknown = JSON.parse(text);
    return mapApiCatalog(payload);
  } catch {
    const trimmed = text.trim();
    if (trimmed.includes(',') && trimmed.includes('\n')) {
      return parseCsvCatalog(trimmed);
    }
    throw new Error('Unexpected catalog payload format.');
  }
}

export interface PackSettings {
  packPrice: number;
  packQty: number;
}

export function parsePackPriceResponse(
  payload: unknown,
  fallback: number = CUSTOM_PACK_PRICE
): number {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return fallback;
  }

  const raw = (payload as Record<string, unknown>).pack_price;
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? raw : fallback;
  }

  if (typeof raw === 'string') {
    const withoutUnit = raw
      .trim()
      .replace(/\s*(?:dhs?|mad)\s*$/i, '')
      .trim();
    if (!withoutUnit) {
      return fallback;
    }

    let normalized = withoutUnit;
    if (/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(withoutUnit)) {
      normalized = withoutUnit.replace(/,/g, '');
    } else if (/^\d+,\d{1,2}$/.test(withoutUnit)) {
      normalized = withoutUnit.replace(',', '.');
    }

    if (!/^\d+(?:\.\d+)?$/.test(normalized)) {
      return fallback;
    }

    const parsed = Number(normalized);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  }

  return fallback;
}

function parsePackQtyValue(
  raw: unknown,
  fallback: number = CUSTOM_PACK_SIZE
): number {
  if (typeof raw === 'number') {
    return normalizeCustomPackQty(raw, fallback);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) {
      return fallback;
    }
    return normalizeCustomPackQty(Number(trimmed), fallback);
  }
  return fallback;
}

export function parsePackSettingsResponse(
  payload: unknown,
  fallback: PackSettings = {
    packPrice: CUSTOM_PACK_PRICE,
    packQty: CUSTOM_PACK_SIZE,
  }
): PackSettings {
  const defaultPrice = fallback.packPrice;
  const defaultQty = normalizeCustomPackQty(fallback.packQty, CUSTOM_PACK_SIZE);

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { packPrice: defaultPrice, packQty: defaultQty };
  }

  const record = payload as Record<string, unknown>;
  return {
    packPrice: parsePackPriceResponse(record, defaultPrice),
    packQty: parsePackQtyValue(record.pack_qty, defaultQty),
  };
}

export async function fetchPackSettingsFromApi(
  signal?: AbortSignal,
  fallback: PackSettings = {
    packPrice: CUSTOM_PACK_PRICE,
    packQty: CUSTOM_PACK_SIZE,
  }
): Promise<PackSettings> {
  try {
    const url = new URL(GOOGLE_SHEETS_API_URL);
    url.searchParams.set('action', 'get_pack_settings');

    const response = await fetch(url.toString(), {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
      signal,
    });

    if (!response.ok) {
      return fallback;
    }

    const payload: unknown = await response.json();
    return parsePackSettingsResponse(payload, fallback);
  } catch {
    return fallback;
  }
}
