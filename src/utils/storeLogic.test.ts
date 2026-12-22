import test from 'node:test';
import assert from 'node:assert/strict';
import type { AccessoryItem, CartEntry } from '../types/store';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  categoryMatchesFilter,
  computeCartSummary,
  computeDiscountPercent,
  createCustomPackCartEntry,
  createLocalOrderRecord,
  CUSTOM_PACK_PRICE,
  CUSTOM_PACK_SIZE,
  normalizeCustomPackPrice,
  normalizeCustomPackQty,
  normalizeOrderAddonIds,
  ORDER_ADDON_PRICE,
  ORDER_ADDONS,
  resolveSelectedOrderAddons,
  syncCartCustomPackPrices,
  toggleOrderAddon,
  filterStoreItems,
  formatCurrency,
  formatCustomPackTitle,
  formatSubCategoryLabel,
  getCategoriesForItems,
  getIndividualStoreItems,
  getMobilePochettes,
  getPromotionalItems,
  getSubCategoriesForItems,
  isCustomPackEntry,
  isPromoDateActive,
  isPromotionalItem,
  itemBelongsToDivision,
  nextCardIndex,
  parseCategoryTokens,
  parseStoreFromSearch,
  sortStoreItems,
  togglePackSelection,
  validateOrderInput,
} from './storeLogic';

const sampleMenItems: AccessoryItem[] = [
  {
    id: 'men-1',
    sku: 'MN-001',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Obsidian Chronograph 40mm',
    category: 'Timepieces',
    price: 2950,
    originalPrice: 3600,
    material: '316L Stainless Steel',
    finish: 'Matte Black PVD',
    stock: 1,
    editionLabel: 'Single Piece',
    dimensions: '40mm case · 9.5mm thin',
    description: 'Minimalist obsidian dial chronograph.',
  },
  {
    id: 'men-2',
    sku: 'MN-002',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Architectural Titanium Frames',
    category: 'Eyewear',
    price: 2100,
    material: 'Japanese Titanium & Acetate',
    finish: 'Brushed Gunmetal',
    stock: 1,
    editionLabel: 'Single Piece',
    dimensions: '51-20-145mm',
    description: 'Polarized charcoal lenses in titanium rims.',
  },
];

test('getCategoriesForItems returns All followed by case-insensitive unique categories', () => {
  assert.deepEqual(getCategoriesForItems(sampleMenItems), [
    'All',
    'Timepieces',
    'Eyewear',
  ]);
  const withDupes: AccessoryItem[] = [
    { ...sampleMenItems[0], category: 'FEMMES ' },
    { ...sampleMenItems[1], category: 'femmes' },
  ];
  assert.deepEqual(getCategoriesForItems(withDupes), ['All', 'FEMMES']);
});

test('getSubCategoriesForItems and formatSubCategoryLabel deduplicate case-insensitively', () => {
  const womenItems: AccessoryItem[] = [
    { ...sampleMenItems[0], id: 'w-1', division: 'women', category: 'FEMMES ', subCategory: 'glasses' },
    { ...sampleMenItems[0], id: 'w-2', division: 'women', category: 'FEMMES', subCategory: ' RINGS ' },
    { ...sampleMenItems[0], id: 'w-3', division: 'women', category: 'femmes', subCategory: 'rings' },
    { ...sampleMenItems[0], id: 'w-4', division: 'women', category: 'FEMMES', subCategory: 'chains' },
    { ...sampleMenItems[0], id: 'w-5', division: 'women', category: 'Silk', subCategory: 'scarves' },
  ];

  assert.deepEqual(getSubCategoriesForItems(womenItems, 'FEMMES'), [
    'All',
    'glasses',
    'RINGS',
    'chains',
  ]);
  assert.deepEqual(getSubCategoriesForItems(womenItems, 'Silk'), [
    'All',
    'scarves',
  ]);
  assert.equal(formatSubCategoryLabel('glasses'), 'Glasses');
  assert.equal(formatSubCategoryLabel('RINGS'), 'Rings');
  assert.equal(formatSubCategoryLabel('all'), 'All');
});

test('filterStoreItems filters by category, sub-category (case-insensitive), and search query', () => {
  assert.equal(filterStoreItems(sampleMenItems, 'All', '').length, 2);
  assert.equal(filterStoreItems(sampleMenItems, 'Eyewear', '').length, 1);
  assert.equal(filterStoreItems(sampleMenItems, 'All', 'chronograph')[0].id, 'men-1');
  assert.equal(filterStoreItems(sampleMenItems, 'Eyewear', 'chronograph').length, 0);

  const subItems: AccessoryItem[] = [
    { ...sampleMenItems[0], id: 'f-1', category: 'FEMMES ', subCategory: 'glasses' },
    { ...sampleMenItems[1], id: 'f-2', category: 'FEMMES', subCategory: 'rings' },
  ];
  assert.deepEqual(
    filterStoreItems(subItems, ' femmes ', '', ' GLASSES ').map((i) => i.id),
    ['f-1']
  );
  assert.deepEqual(
    filterStoreItems(subItems, 'FEMMES', 'rings', 'All').map((i) => i.id),
    ['f-2']
  );
});

test('comma-separated categories match all listed sections without duplicating in All', () => {
  const unisexItem: AccessoryItem = {
    ...sampleMenItems[0],
    id: 'unisex-1',
    division: 'men',
    divisions: ['men', 'women'],
    category: 'HOMMES, FEMMES',
    subCategory: 'watches',
  };

  assert.deepEqual(parseCategoryTokens(' hommes , FEMMES , hommes '), ['hommes', 'FEMMES']);
  assert.equal(categoryMatchesFilter('HOMMES, FEMMES', 'HOMMES'), true);
  assert.equal(categoryMatchesFilter('HOMMES, FEMMES', ' femmes '), true);
  assert.equal(categoryMatchesFilter('HOMMES, FEMMES', 'PACKS'), false);
  assert.equal(categoryMatchesFilter('HOMMES, FEMMES', 'All'), true);

  assert.equal(itemBelongsToDivision(unisexItem, 'men'), true);
  assert.equal(itemBelongsToDivision(unisexItem, 'women'), true);
  assert.equal(itemBelongsToDivision(unisexItem, 'packs'), false);

  assert.deepEqual(getCategoriesForItems([unisexItem]), ['All', 'HOMMES', 'FEMMES']);
  assert.deepEqual(getSubCategoriesForItems([unisexItem], 'HOMMES'), ['All', 'watches']);
  assert.deepEqual(getSubCategoriesForItems([unisexItem], 'FEMMES'), ['All', 'watches']);

  assert.equal(filterStoreItems([unisexItem], 'All', '').length, 1);
  assert.equal(filterStoreItems([unisexItem], 'HOMMES', '').length, 1);
  assert.equal(filterStoreItems([unisexItem], 'FEMMES', '').length, 1);
  assert.equal(filterStoreItems([unisexItem], 'PACKS', '').length, 0);
});

test('promotional helpers detect discounted articles, explicit isPromo items, promoEndDate, and calculate percentage', () => {
  const fixedNow = new Date('2026-12-15T12:00:00Z');
  assert.equal(isPromotionalItem(sampleMenItems[0], fixedNow), true);
  assert.equal(isPromotionalItem(sampleMenItems[1], fixedNow), false);
  assert.equal(isPromotionalItem({ ...sampleMenItems[1], isPromo: true }, fixedNow), true);
  assert.equal(
    isPromotionalItem(
      { ...sampleMenItems[1], isPromo: true, promoEndDate: '2026-12-20T00:00:00Z' },
      fixedNow
    ),
    true
  );
  assert.equal(
    isPromotionalItem(
      { ...sampleMenItems[1], isPromo: true, promoEndDate: '2026-12-14T23:59:59Z' },
      fixedNow
    ),
    false
  );
  assert.equal(isPromoDateActive('20/12/2026', fixedNow), true);
  assert.equal(isPromoDateActive('10/12/2026', fixedNow), false);
  assert.equal(isPromoDateActive('', fixedNow), true);
  assert.deepEqual(
    getPromotionalItems(sampleMenItems, fixedNow).map((item) => item.id),
    ['men-1']
  );
  assert.equal(computeDiscountPercent(1850, 2300), 20);
  assert.equal(computeDiscountPercent(1850, 1850), 0);
  assert.equal(computeDiscountPercent(1850, undefined), 0);
});

test('nextCardIndex wraps cleanly in both directions', () => {
  assert.equal(nextCardIndex(0, 6, 'next'), 1);
  assert.equal(nextCardIndex(5, 6, 'next'), 0);
  assert.equal(nextCardIndex(0, 6, 'prev'), 5);
  assert.equal(nextCardIndex(0, 0, 'next'), 0);
});

test('formatCurrency formats prices in MAD dirham', () => {
  assert.equal(formatCurrency(35), '35 MAD');
  assert.equal(formatCurrency(1850), '1,850 MAD');
  assert.equal(formatCurrency(780), '780 MAD');
});

test('computeCartSummary calculates totals for 35 MAD pochette item with free delivery', () => {
  const pochetteOrder: CartEntry[] = [
    {
      item: {
        ...sampleMenItems[0],
        id: 'pochette-iphone17-silicone-01',
        division: 'pochettes',
        databaseSource: 'pochettes_single',
        price: 35,
      },
      quantity: 2,
    },
  ];
  const summary = computeCartSummary(pochetteOrder);
  assert.equal(summary.subtotal, 70);
  assert.equal(summary.shippingFee, 0);
  assert.equal(summary.total, 70);
  assert.equal(summary.amountUntilFreeShipping, 0);
});

test('computeCartSummary provides free delivery regardless of order total in MAD', () => {
  const smallOrder: CartEntry[] = [
    { item: { ...sampleMenItems[0], price: 160 }, quantity: 1 },
  ];
  const small = computeCartSummary(smallOrder);
  assert.equal(small.subtotal, 160);
  assert.equal(small.shippingFee, 0);
  assert.equal(small.total, 160);
  assert.equal(small.amountUntilFreeShipping, 0);

  const largeOrder: CartEntry[] = [
    { item: { ...sampleMenItems[0], price: 2950 }, quantity: 1 },
  ];
  const large = computeCartSummary(largeOrder);
  assert.equal(large.subtotal, 2950);
  assert.equal(large.shippingFee, 0);
  assert.equal(large.total, 2950);
  assert.equal(large.amountUntilFreeShipping, 0);
});

test('validateOrderInput rejects empty or incomplete customer forms', () => {
  const bad = validateOrderInput({
    fullName: 'A',
    phone: '123',
    address: 'St',
    city: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.fullName);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.address);
  assert.ok(bad.errors.city);

  const good = validateOrderInput({
    fullName: 'Karim Benali',
    phone: '+212 612 345 678',
    address: '42 Avenue Hassan II',
    city: 'Casablanca',
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test('parseStoreFromSearch detects store query parameter and autostart', () => {
  assert.equal(parseStoreFromSearch('?store=men'), 'men');
  assert.equal(parseStoreFromSearch('?store=women'), 'women');
  assert.equal(parseStoreFromSearch('?store=pochettes'), 'pochettes');
  assert.equal(parseStoreFromSearch('?store=packs'), 'packs');
  assert.equal(parseStoreFromSearch('?autostart=1'), 'men');
  assert.equal(parseStoreFromSearch(''), null);
});

test('getMobilePochettes extracts phone pouches and filters by division', () => {
  const mixed: AccessoryItem[] = [
    ...sampleMenItems,
    {
      ...sampleMenItems[0],
      id: 'men-pouch-test',
      division: 'men',
      category: 'Phone Pouches',
      name: 'Matte Calfskin Phone Pouch',
    },
    {
      ...sampleMenItems[0],
      id: 'women-pouch-test',
      division: 'women',
      databaseSource: 'women_articles_single',
      category: 'Phone Pouches',
      name: 'Ivory Calfskin Phone Pouch',
    },
  ];
  assert.deepEqual(
    getMobilePochettes(mixed, 'all').map((item) => item.id),
    ['men-pouch-test', 'women-pouch-test']
  );
  assert.deepEqual(
    getMobilePochettes(mixed, 'men').map((item) => item.id),
    ['men-pouch-test']
  );
  assert.deepEqual(
    getMobilePochettes(mixed, 'women').map((item) => item.id),
    ['women-pouch-test']
  );
});

test('createLocalOrderRecord and WhatsApp URL builder format order details cleanly', () => {
  const order = createLocalOrderRecord(
    {
      fullName: 'Yassine Bennani',
      phone: '+212 661 987654',
      address: '18 Rue Al Fourat',
      city: 'Casablanca',
    },
    [{ item: sampleMenItems[1], quantity: 2 }],
    'MG-2026'
  );
  assert.equal(order.orderNumber, 'MG-2026');
  assert.equal(order.total, 4200);
  const message = buildWhatsAppOrderMessage(order);
  assert.ok(message.includes('MG-2026'));
  assert.ok(message.includes('Architectural Titanium Frames'));
  assert.ok(message.includes('Yassine Bennani'));
  assert.ok(message.includes('4,200 MAD'));
  const defaultUrl = buildWhatsAppOrderUrl(message);
  assert.ok(defaultUrl.startsWith('https://wa.me/212660972451?text='));
  const url = buildWhatsAppOrderUrl(message, '+212 600 112233');
  assert.ok(url.startsWith('https://wa.me/212600112233?text='));
  assert.ok(decodeURIComponent(url).includes('MG-2026'));
});

test('sortStoreItems orders products from most expensive to cheapest and vice versa without mutating input', () => {
  const mixed = [
    { ...sampleMenItems[0], id: 'p-mid', price: 220 },
    { ...sampleMenItems[1], id: 'p-high', price: 1450 },
    { ...sampleMenItems[0], id: 'p-low', price: 85 },
  ];

  assert.deepEqual(
    sortStoreItems(mixed, 'default').map((i) => i.id),
    ['p-mid', 'p-high', 'p-low']
  );
  assert.deepEqual(
    sortStoreItems(mixed, 'price-desc').map((i) => i.id),
    ['p-high', 'p-mid', 'p-low']
  );
  assert.deepEqual(
    sortStoreItems(mixed, 'price-asc').map((i) => i.id),
    ['p-low', 'p-mid', 'p-high']
  );
  // Original array order untouched
  assert.deepEqual(
    mixed.map((i) => i.id),
    ['p-mid', 'p-high', 'p-low']
  );
});

test('custom pack helpers return all available individual items, toggle up to 3, price pack at 250 DHS, and detail WhatsApp', () => {
  assert.equal(CUSTOM_PACK_SIZE, 3);
  assert.equal(CUSTOM_PACK_PRICE, 250);

  const p1: AccessoryItem = { ...sampleMenItems[0], id: 'ind-1', sku: 'MG-101', name: 'Bracelet Cuir', division: 'men', divisions: ['men'], price: 120, stock: 5 };
  const p2: AccessoryItem = { ...sampleMenItems[0], id: 'ind-2', sku: 'MG-102', name: 'Bague Dorée', division: 'women', divisions: ['women'], price: 140, stock: 3 };
  const p3: AccessoryItem = { ...sampleMenItems[0], id: 'ind-3', sku: 'MG-103', name: 'Pochette Sable', division: 'pochettes', divisions: ['pochettes'], price: 110, stock: 4 };
  const p4: AccessoryItem = { ...sampleMenItems[0], id: 'ind-4', sku: 'MG-104', name: 'Collier Acier', division: 'men', divisions: ['men', 'packs'], price: 95, stock: 2 };
  const outOfStock: AccessoryItem = { ...sampleMenItems[1], id: 'oos-1', name: 'Montre Épuisée', division: 'men', divisions: ['men'], price: 200, stock: 0 };
  const readyPack: AccessoryItem = { ...sampleMenItems[1], id: 'pack-1', name: 'Pack Duo Prêt', division: 'packs', divisions: ['packs'], databaseSource: 'packs_single', category: 'PACKS', price: 299, stock: 5 };

  assert.deepEqual(
    getIndividualStoreItems([p1, readyPack, p2, outOfStock, p3, p4]).map((i) => i.id),
    ['ind-1', 'ind-2', 'ind-3', 'ind-4']
  );

  let selected: string[] = [];
  selected = togglePackSelection(selected, 'ind-1');
  selected = togglePackSelection(selected, 'ind-2');
  selected = togglePackSelection(selected, 'ind-1');
  assert.deepEqual(selected, ['ind-2']);
  selected = togglePackSelection(selected, 'ind-1');
  selected = togglePackSelection(selected, 'ind-3');
  assert.deepEqual(selected, ['ind-2', 'ind-1', 'ind-3']);
  assert.deepEqual(togglePackSelection(selected, 'ind-4'), ['ind-2', 'ind-1', 'ind-3']);

  assert.equal(
    formatCustomPackTitle(['A', 'B', 'C']),
    'Pack Personnalisé (A, B, C)'
  );
  assert.throws(() => createCustomPackCartEntry([p1, p2]));
  assert.throws(() => createCustomPackCartEntry([p1, p2, p3, p4]));

  const packEntry = createCustomPackCartEntry([p1, p2, p3]);
  assert.equal(isCustomPackEntry(packEntry), true);
  assert.equal(packEntry.type, 'pack');
  assert.equal(packEntry.item.price, 250);
  assert.equal(packEntry.item.originalPrice, 370);
  assert.equal(packEntry.item.stock, 3);
  assert.equal(
    packEntry.item.name,
    'Pack Personnalisé (Bracelet Cuir, Bague Dorée, Pochette Sable)'
  );
  assert.equal(createCustomPackCartEntry([p3, p1, p2]).item.id, packEntry.item.id);

  assert.equal(computeCartSummary([packEntry]).total, 250);
  assert.equal(computeCartSummary([packEntry, { item: readyPack, quantity: 1 }]).total, 549);

  const order = createLocalOrderRecord(
    {
      fullName: 'Salma Idrissi',
      phone: '0660112233',
      address: '12 Boulevard Zerktouni',
      city: 'Casablanca',
    },
    [packEntry],
    'MG-4000'
  );
  const whatsapp = buildWhatsAppOrderMessage(order);
  assert.ok(whatsapp.includes('Pack Personnalisé (Bracelet Cuir, Bague Dorée, Pochette Sable)'));
  assert.ok(whatsapp.includes('Bracelet Cuir'));
  assert.ok(whatsapp.includes('Bague Dorée'));
  assert.ok(whatsapp.includes('Pochette Sable'));
  assert.ok(whatsapp.includes('250 MAD'));
});

test('dynamic custom pack pricing updates cart entries, totals, WhatsApp output, and syncs existing cart packs', () => {
  assert.equal(normalizeCustomPackPrice(220), 220);
  assert.equal(normalizeCustomPackPrice(0), 250);
  assert.equal(normalizeCustomPackPrice(-10), 250);
  assert.equal(normalizeCustomPackPrice(Number.NaN), 250);
  assert.equal(normalizeCustomPackPrice(undefined), 250);

  const p1: AccessoryItem = { ...sampleMenItems[0], id: 'dp-1', name: 'Item A', price: 100, stock: 5 };
  const p2: AccessoryItem = { ...sampleMenItems[0], id: 'dp-2', name: 'Item B', price: 120, stock: 5 };
  const p3: AccessoryItem = { ...sampleMenItems[0], id: 'dp-3', name: 'Item C', price: 150, stock: 5 };
  const regularEntry: CartEntry = { item: p1, quantity: 2 };

  const pack220 = createCustomPackCartEntry([p1, p2, p3], { packPrice: 220 });
  assert.equal(pack220.item.price, 220);
  assert.equal(pack220.item.originalPrice, 370);
  assert.equal(computeCartSummary([pack220, regularEntry]).total, 420);

  // When packPrice >= individual total, originalPrice should be omitted
  const pack400 = createCustomPackCartEntry([p1, p2, p3], { packPrice: 400 });
  assert.equal(pack400.item.price, 400);
  assert.equal(pack400.item.originalPrice, undefined);

  // Invalid packPrice falls back to 250
  const packInvalid = createCustomPackCartEntry([p1, p2, p3], { packPrice: -5 });
  assert.equal(packInvalid.item.price, 250);

  // syncCartCustomPackPrices preserves array reference when already matching
  const cart: CartEntry[] = [pack220, regularEntry];
  assert.equal(syncCartCustomPackPrices(cart, 220), cart);

  // syncCartCustomPackPrices updates only pack entries and recalculates originalPrice
  const syncedUp = syncCartCustomPackPrices(cart, 390);
  assert.notEqual(syncedUp, cart);
  assert.equal(syncedUp[0].item.price, 390);
  assert.equal(syncedUp[0].item.originalPrice, undefined);
  assert.equal(syncedUp[1], regularEntry);
  assert.equal(computeCartSummary(syncedUp).total, 590);

  const syncedDown = syncCartCustomPackPrices(syncedUp, 199);
  assert.equal(syncedDown[0].item.price, 199);
  assert.equal(syncedDown[0].item.originalPrice, 370);

  const order = createLocalOrderRecord(
    {
      fullName: 'Omar Tazi',
      phone: '0660972451',
      address: '5 Avenue Hassan II',
      city: 'Rabat',
    },
    [pack220],
    'MG-5001'
  );
  assert.ok(buildWhatsAppOrderMessage(order).includes('220 MAD'));

  // Dynamic packQty validation and metadata
  assert.equal(normalizeCustomPackQty(4), 4);
  assert.equal(normalizeCustomPackQty(0), 3);
  assert.equal(normalizeCustomPackQty(-1), 3);
  assert.equal(normalizeCustomPackQty(2.5), 3);
  assert.equal(normalizeCustomPackQty(undefined), 3);

  assert.throws(() => createCustomPackCartEntry([p1, p2], { packQty: 4 }));
  const p4: AccessoryItem = { ...sampleMenItems[0], id: 'dp-4', name: 'Item D', price: 80, stock: 5 };
  const pack4 = createCustomPackCartEntry([p1, p2, p3, p4], { packPrice: 320, packQty: 4 });
  assert.equal(pack4.item.sku, 'MG-PACK-4');
  assert.equal(pack4.item.price, 320);
  assert.equal(pack4.item.originalPrice, 450);
  assert.equal(pack4.item.packItems?.length, 4);
  assert.equal(pack4.item.dimensions, '4 articles inclus');

  // syncCartCustomPackPrices only updates packs matching target packQty when specified
  const mixedCart: CartEntry[] = [pack220, pack4, regularEntry];
  const syncedQty4 = syncCartCustomPackPrices(mixedCart, 300, 4);
  assert.equal(syncedQty4[0].item.price, 220); // 3-item pack untouched
  assert.equal(syncedQty4[1].item.price, 300); // 4-item pack updated
  assert.equal(syncedQty4[2], regularEntry);
});

test('optional Pack Nettoyage bundle adds +20 DHS total including cloth, liquid, and box', () => {
  assert.equal(ORDER_ADDON_PRICE, 20);
  assert.deepEqual(
    ORDER_ADDONS.map((a) => a.id),
    ['cleaning_pack']
  );
  assert.deepEqual(ORDER_ADDONS[0].includedItems, [
    'Chiffon de nettoyage',
    'Liquide de nettoyage',
    'Boîte',
  ]);

  // Normalization filters invalid/legacy entries and preserves canonical pack id
  assert.deepEqual(
    normalizeOrderAddonIds(['cleaning_pack', 'invalid', 'cleaning_pack', 123]),
    ['cleaning_pack']
  );
  assert.deepEqual(normalizeOrderAddonIds(null), []);

  // Toggle turns Pack Nettoyage on/off
  let selected = toggleOrderAddon([], 'cleaning_pack');
  assert.deepEqual(selected, ['cleaning_pack']);
  assert.equal(resolveSelectedOrderAddons(selected).length, 1);

  const entry: CartEntry = { item: sampleMenItems[0], quantity: 1 };
  const baseSummary = computeCartSummary([entry]);
  assert.equal(baseSummary.addonsTotal, 0);
  assert.equal(baseSummary.total, baseSummary.subtotal);

  // Add-on does not charge on an empty cart
  const emptySummary = computeCartSummary([], 0, ['cleaning_pack']);
  assert.equal(emptySummary.addonsTotal, 0);
  assert.equal(emptySummary.total, 0);

  // Pack Nettoyage selected = single +20 DHS charge covering all 3 items
  const withPack = computeCartSummary([entry], 0, selected);
  assert.equal(withPack.addonsTotal, 20);
  assert.equal(withPack.total, baseSummary.subtotal + 20);

  // Toggling off resets to base subtotal
  selected = toggleOrderAddon(selected, 'cleaning_pack');
  assert.deepEqual(selected, []);
  const withoutPack = computeCartSummary([entry], 0, selected);
  assert.equal(withoutPack.addonsTotal, 0);
  assert.equal(withoutPack.total, baseSummary.subtotal);

  const order = createLocalOrderRecord(
    {
      fullName: 'Salma Idrissi',
      phone: '0660972451',
      address: '12 Boulevard Zerktouni',
      city: 'Casablanca',
    },
    [entry],
    'MG-7001',
    ['cleaning_pack']
  );
  assert.equal(order.addonsTotal, 20);
  assert.equal(order.total, baseSummary.subtotal + 20);
  assert.deepEqual(
    order.addons?.map((a) => a.label),
    ['Pack Nettoyage']
  );

  const whatsapp = buildWhatsAppOrderMessage(order);
  assert.ok(whatsapp.includes('Options:'));
  assert.ok(whatsapp.includes('Pack Nettoyage (+20 MAD)'));
  assert.ok(whatsapp.includes('Chiffon de nettoyage'));
  assert.ok(whatsapp.includes('Liquide de nettoyage'));
  assert.ok(whatsapp.includes('Boîte'));
  assert.ok(whatsapp.includes(`Total: ${formatCurrency(order.total)}`));
});


