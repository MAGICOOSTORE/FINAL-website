export type StoreDivision = 'men' | 'women';

export type StoreCollection = StoreDivision | 'pochettes' | 'packs';

export type PriceSortOrder = 'default' | 'price-desc' | 'price-asc';

export type DatabaseSource =
  | 'men_accessories_single'
  | 'women_articles_single'
  | 'pochettes_single'
  | 'packs_single';

export type SvgProductVariant =
  | 'cuff'
  | 'cardholder'
  | 'signet-ring'
  | 'paracord'
  | 'silk-scarf'
  | 'cat-eye'
  | 'hairpin'
  | 'chain-bracelet';

export interface AccessoryItem {
  id: string;
  sku: string;
  division: StoreCollection;
  divisions?: StoreCollection[];
  databaseSource: DatabaseSource;
  name: string;
  category: string;
  subCategory?: string;
  price: number;
  material: string;
  finish: string;
  stock: number;
  editionLabel: string;
  dimensions: string;
  description: string;
  originalPrice?: number;
  isPromo?: boolean;
  promoEndDate?: string;
  imageUrl?: string;
  galleryImages?: string[];
  svgVariant?: SvgProductVariant;
  isCustomPack?: boolean;
  packItems?: CustomPackMember[];
}

export interface CustomPackMember {
  id: string;
  sku: string;
  name: string;
  price: number;
  category?: string;
  imageUrl?: string;
}

export interface StoreOverview {
  men: {
    databaseName: 'men_accessories_single';
    itemCount: number;
    categories: string[];
    heroImage: string;
  };
  women: {
    databaseName: 'women_articles_single';
    itemCount: number;
    categories: string[];
    heroImage: string;
  };
  pochettes?: {
    databaseName?: 'pochettes_single';
    itemCount: number;
    categories: string[];
    heroImage: string;
  };
  packs?: {
    databaseName?: 'packs_single';
    itemCount: number;
    categories: string[];
    heroImage: string;
  };
  promoItems?: AccessoryItem[];
}

export interface CartEntry {
  item: AccessoryItem;
  quantity: number;
  type?: 'product' | 'pack';
}

export interface CheckoutCustomer {
  fullName: string;
  phone: string;
  address: string;
  city: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutCustomer, string>>;
}

export type OrderAddonId = 'cleaning_pack';

export interface OrderAddon {
  id: OrderAddonId;
  sku: string;
  label: string;
  price: number;
  includedItems?: string[];
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  customer: CheckoutCustomer;
  items: Array<{
    id: string;
    sku: string;
    name: string;
    division: StoreCollection;
    databaseSource: DatabaseSource;
    unitPrice: number;
    quantity: number;
    isCustomPack?: boolean;
    packItems?: CustomPackMember[];
  }>;
  addons?: OrderAddon[];
  addonsTotal?: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  status: 'Confirmed — Preparing Single-Piece Dispatch';
}
