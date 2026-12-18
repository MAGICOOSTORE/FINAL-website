import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStoreOverview,
  extractDirectImageUrl,
  extractImageUrls,
  fetchPackSettingsFromApi,
  GOOGLE_SHEETS_API_URL,
  inferDivisionFromCategory,
  inferDivisionsFromCategory,
  isImgbbPageUrl,
  mapApiCatalog,
  normalizeApiProduct,
  parseApiPrice,
  parseCsvCatalog,
  parsePackPriceResponse,
  parsePackSettingsResponse,
} from './catalogApi';

test('parseApiPrice parses numbers and numeric strings cleanly', () => {
  assert.equal(parseApiPrice(120), 120);
  assert.equal(parseApiPrice('120'), 120);
  assert.equal(parseApiPrice('160 MAD'), 160);
  assert.equal(parseApiPrice('1,250.50'), 1250.5);
  assert.equal(parseApiPrice('99,50'), 99.5);
  assert.equal(parseApiPrice(-20), 0);
  assert.equal(parseApiPrice('invalid'), 0);
  assert.equal(parseApiPrice(null), 0);
});

test('inferDivisionFromCategory maps FEMMES, POCHETTES, and HOMMES/Eyewear correctly', () => {
  assert.equal(inferDivisionFromCategory('FEMMES '), 'women');
  assert.equal(inferDivisionFromCategory('Women Jewelry'), 'women');
  assert.equal(inferDivisionFromCategory('Mobile Pochettes'), 'pochettes');
  assert.equal(inferDivisionFromCategory('Phone Pouches'), 'pochettes');
  assert.equal(inferDivisionFromCategory('Eyewear'), 'men');
  assert.equal(inferDivisionFromCategory('HOMMES'), 'men');
  assert.equal(inferDivisionFromCategory('PACKS'), 'packs');
  assert.equal(inferDivisionFromCategory('Pack Homme'), 'packs');
  assert.equal(inferDivisionFromCategory('Coffret Luxe'), 'packs');
  assert.deepEqual(inferDivisionsFromCategory('HOMMES, FEMMES'), ['men', 'women']);
  assert.deepEqual(inferDivisionsFromCategory(' FEMMES , HOMMES '), ['women', 'men']);
  assert.deepEqual(
    inferDivisionsFromCategory('HOMMES, PACKS, POCHETTE TELEPHONE'),
    ['men', 'packs', 'pochettes']
  );
});

test('isImgbbPageUrl distinguishes ibb.co HTML viewer pages from direct i.ibb.co images', () => {
  assert.equal(isImgbbPageUrl('https://ibb.co/nM3DQYRD'), true);
  assert.equal(isImgbbPageUrl(' http://www.ibb.co/nM3DQYRD/ '), true);
  assert.equal(isImgbbPageUrl('https://i.ibb.co/nM3DQYRD/glasses.jpg'), false);
  assert.equal(isImgbbPageUrl('https://example.com/photo.png'), false);
  assert.equal(isImgbbPageUrl(''), false);
});

test('normalizeApiProduct maps exact Google Sheets schema fields including sub_category and trims strings', () => {
  const mapped = normalizeApiProduct(
    {
      id: 1,
      name: '  GLASSES TEST  ',
      price: '120',
      category: 'FEMMES ',
      sub_category: '  glasses  ',
      image: '  https://ibb.co/nM3DQYRD  ',
      description: 'SUN GLASSES TEST',
    },
    0
  );

  assert.ok(mapped);
  assert.equal(mapped.id, '1');
  assert.equal(mapped.name, 'GLASSES TEST');
  assert.equal(mapped.price, 120);
  assert.equal(typeof mapped.price, 'number');
  assert.equal(mapped.category, 'FEMMES');
  assert.equal(mapped.subCategory, 'glasses');
  assert.equal(mapped.division, 'women');
  assert.equal(mapped.imageUrl, 'https://ibb.co/nM3DQYRD');
  assert.equal(mapped.description, 'SUN GLASSES TEST');
  assert.ok(mapped.stock > 0);
});

test('mapApiCatalog parses array payloads and filters invalid entries', () => {
  const catalog = mapApiCatalog([
    {
      id: 1,
      name: 'GLASSES TEST',
      price: 120,
      category: 'FEMMES ',
      sub_category: 'glasses',
      image: 'https://ibb.co/nM3DQYRD',
      description: 'SUN GLASSES TEST',
    },
    {
      id: 2,
      name: '',
      price: 100,
      category: 'Eyewear',
    },
    {
      id: 3,
      name: 'Titanium Aviator',
      price: '180 MAD',
      category: 'Eyewear',
      sub_category: '',
      image: '',
      description: 'Polarized lenses',
    },
  ]);

  assert.equal(catalog.length, 2);
  assert.equal(catalog[0].id, '1');
  assert.equal(catalog[0].subCategory, 'glasses');
  assert.equal(catalog[1].id, '3');
  assert.equal(catalog[1].price, 180);
  assert.equal(catalog[1].subCategory, undefined);
  assert.equal(catalog[1].imageUrl, undefined);
  assert.equal(catalog[1].division, 'men');

  assert.throws(() => mapApiCatalog({ unexpected: true }));
});

test('buildStoreOverview calculates per-division counts and case-insensitive unique categories dynamically', () => {
  const catalog = mapApiCatalog([
    {
      id: 1,
      name: 'GLASSES TEST',
      price: 120,
      category: 'FEMMES ',
      sub_category: 'glasses',
      image: 'https://ibb.co/nM3DQYRD',
      description: 'SUN GLASSES TEST',
    },
    {
      id: 2,
      name: 'RING TEST',
      price: 90,
      category: ' femmes',
      sub_category: 'rings',
      image: 'https://example.com/ring.jpg',
      description: 'Gold ring',
    },
    {
      id: 3,
      name: 'Chrono Eyewear',
      price: 160,
      category: 'Eyewear',
      image: 'https://example.com/eyewear.jpg',
      description: 'Polarized',
    },
    {
      id: 4,
      name: 'Atelier Gift Pack',
      price: 390,
      category: 'PACKS',
      image: 'https://example.com/pack.jpg',
      description: 'Curated set',
    },
  ]);

  const overview = buildStoreOverview(catalog);
  assert.equal(overview.women.itemCount, 2);
  assert.deepEqual(overview.women.categories, ['FEMMES']);
  assert.equal(overview.men.itemCount, 1);
  assert.deepEqual(overview.men.categories, ['Eyewear']);
  assert.equal(overview.pochettes?.itemCount, 0);
  assert.equal(overview.packs?.itemCount, 1);
  assert.deepEqual(overview.packs?.categories, ['PACKS']);
  assert.equal(overview.packs?.databaseName, 'packs_single');
  assert.equal(catalog[3].databaseSource, 'packs_single');
});

test('normalizeApiProduct supports image_url column, whitespace trimming, HTML img embed extraction, and CSV parsing', () => {
  const fromImageUrl = normalizeApiProduct(
    {
      id: 2,
      name: 'GLASSES TEST 2',
      price: 190,
      sub_category: 'glasses',
      category: 'FEMMES ',
      ' image_url ': '  https://i.postimg.cc/15Z9xXYG/Whats-App-Image-2026-12-09-at-14-18-12.jpg  ',
      description: 'suntest',
    },
    0
  );
  assert.ok(fromImageUrl);
  assert.equal(
    fromImageUrl.imageUrl,
    'https://i.postimg.cc/15Z9xXYG/Whats-App-Image-2026-12-09-at-14-18-12.jpg'
  );

  assert.equal(
    extractDirectImageUrl(
      "<a href='https://postimg.cc/0MnYWH5Y' target='_blank'><img src=' https://i.postimg.cc/Bb9mvddV/photo.jpg ' border='0'></a>"
    ),
    'https://i.postimg.cc/Bb9mvddV/photo.jpg'
  );

  const csvItems = parseCsvCatalog(
    [
      'id, name , price , category , sub_category , image_url , description ',
      '10, "Luxury Shades" , 250 , FEMMES , glasses , "  https://i.postimg.cc/abc/photo.jpg  " , "Acetate frame"',
    ].join('\n')
  );
  assert.equal(csvItems.length, 1);
  assert.equal(csvItems[0].name, 'Luxury Shades');
  assert.equal(csvItems[0].imageUrl, 'https://i.postimg.cc/abc/photo.jpg');

  const multiUrlItem = normalizeApiProduct(
    {
      id: 1,
      name: 'GLASSES TEST',
      price: 120,
      sub_category: 'glasses',
      category: 'FEMMES ',
      image_url:
        'https://i.postimg.cc/15Z9xXYG/Whats-App-Image-2026-12-09-at-14-18-12.jpg, https://i.postimg.cc/prVyHdsx/Nike-METAL-GEAR-X-eye-jacket-Instagram.jpg',
      description: 'SUN GLASSES TEST',
    },
    0
  );
  assert.ok(multiUrlItem);
  assert.equal(
    multiUrlItem.imageUrl,
    'https://i.postimg.cc/15Z9xXYG/Whats-App-Image-2026-12-09-at-14-18-12.jpg'
  );
  assert.deepEqual(multiUrlItem.galleryImages, [
    'https://i.postimg.cc/15Z9xXYG/Whats-App-Image-2026-12-09-at-14-18-12.jpg',
    'https://i.postimg.cc/prVyHdsx/Nike-METAL-GEAR-X-eye-jacket-Instagram.jpg',
  ]);

  assert.deepEqual(
    extractImageUrls(' https://a.com/1.jpg \n https://a.com/2.jpg | https://a.com/1.jpg '),
    ['https://a.com/1.jpg', 'https://a.com/2.jpg']
  );
});

test('comma-separated unisex category HOMMES, FEMMES registers in both men and women without duplicating', () => {
  const catalog = mapApiCatalog([
    {
      id: 1,
      name: 'MAGANA TST',
      price: 56,
      sub_category: 'watches',
      category: 'HOMMES, FEMMES',
      image_url: 'https://example.com/1.jpg',
      description: 'Unisex timepiece',
    },
  ]);

  assert.equal(catalog.length, 1);
  assert.deepEqual(catalog[0].divisions, ['men', 'women']);

  const overview = buildStoreOverview(catalog);
  assert.equal(overview.men.itemCount, 1);
  assert.deepEqual(overview.men.categories, ['HOMMES']);
  assert.equal(overview.women.itemCount, 1);
  assert.deepEqual(overview.women.categories, ['FEMMES']);
  assert.equal(overview.pochettes?.itemCount, 0);
  assert.equal(overview.packs?.itemCount, 0);
});

test('normalizeApiProduct parses original_price, promo_price, discount %, and promo flag cleanly', () => {
  const withOriginalPrice = normalizeApiProduct(
    {
      id: 10,
      name: 'Montre Promo',
      price: 220,
      original_price: 290,
      category: 'HOMMES',
    },
    0
  );
  assert.ok(withOriginalPrice);
  assert.equal(withOriginalPrice.price, 220);
  assert.equal(withOriginalPrice.originalPrice, 290);
  assert.equal(withOriginalPrice.isPromo, true);

  const withPromoPrice = normalizeApiProduct(
    {
      id: 11,
      name: 'Pochette Cuir Promo',
      price: 120,
      promo_price: 85,
      category: 'POCHETTES',
    },
    1
  );
  assert.ok(withPromoPrice);
  assert.equal(withPromoPrice.price, 85);
  assert.equal(withPromoPrice.originalPrice, 120);
  assert.equal(withPromoPrice.isPromo, true);

  const withDiscount = normalizeApiProduct(
    {
      id: 12,
      name: 'Pack Lunettes',
      price: 200,
      discount: '20%',
      category: 'PACKS',
    },
    2
  );
  assert.ok(withDiscount);
  assert.equal(withDiscount.price, 200);
  assert.equal(withDiscount.originalPrice, 250);
  assert.equal(withDiscount.isPromo, true);

  const withFlagOnly = normalizeApiProduct(
    {
      id: 13,
      name: 'Bracelet Femme',
      price: 150,
      promo: 'OUI',
      category: 'FEMMES',
    },
    3
  );
  assert.ok(withFlagOnly);
  assert.equal(withFlagOnly.isPromo, true);
  assert.equal(withFlagOnly.originalPrice, undefined);

  const withoutPromo = normalizeApiProduct(
    {
      id: 14,
      name: 'Regular Item',
      price: 150,
      promo: 'NON',
      category: 'FEMMES',
    },
    4
  );
  assert.ok(withoutPromo);
  assert.equal(withoutPromo.isPromo, undefined);
  assert.equal(withoutPromo.originalPrice, undefined);
});

test('handles isPromo boolean/TRUE string, promoEndDate expiration, PROMOTION+FEMMES mapping, and Google Drive links', () => {
  // Active promo with string 'TRUE', future promoEndDate, and Google Drive /view link
  const futurePromo = normalizeApiProduct(
    {
      id: 20,
      name: 'MAGANA TST',
      price: 444,
      isPromo: 'TRUE',
      promoPrice: 304,
      promoEndDate: '2099-12-31T23:59:59Z',
      category: 'HOMMES',
      image_url: 'https://drive.google.com/file/d/1oCtpUhlNp2y0oWBAmqLPysmsNxZQiF1Q/view?usp=sharing',
    },
    0
  );
  assert.ok(futurePromo);
  assert.equal(futurePromo.isPromo, true);
  assert.equal(futurePromo.price, 304);
  assert.equal(futurePromo.originalPrice, 444);
  assert.equal(
    futurePromo.imageUrl,
    'https://lh3.googleusercontent.com/d/1oCtpUhlNp2y0oWBAmqLPysmsNxZQiF1Q'
  );

  // Expired promoEndDate must revert price and deactivate promo
  const expiredPromo = normalizeApiProduct(
    {
      id: 21,
      name: 'Expired Watch',
      price: 444,
      isPromo: true,
      promoPrice: 304,
      promoEndDate: '2020-01-01',
      category: 'HOMMES',
    },
    1
  );
  assert.ok(expiredPromo);
  assert.equal(expiredPromo.isPromo, undefined);
  assert.equal(expiredPromo.price, 444);
  assert.equal(expiredPromo.originalPrice, undefined);

  // Empty isPromo must NOT activate promo even if promoPrice exists
  const disabledPromo = normalizeApiProduct(
    {
      id: 22,
      name: 'Disabled Promo Watch',
      price: 444,
      isPromo: '',
      promoPrice: 304,
      promoEndDate: '',
      category: 'HOMMES',
    },
    2
  );
  assert.ok(disabledPromo);
  assert.equal(disabledPromo.isPromo, undefined);
  assert.equal(disabledPromo.price, 444);

  // PROMOTION, FEMMES must resolve ONLY to women (not men)
  const promoWomen = normalizeApiProduct(
    {
      id: 23,
      name: 'MAGANA FEMME',
      price: 22,
      category: 'PROMOTION, FEMMES',
      isPromo: '',
      promoPrice: '',
      promoEndDate: '',
    },
    3
  );
  assert.ok(promoWomen);
  assert.deepEqual(promoWomen.divisions, ['women']);
  assert.equal(promoWomen.division, 'women');
});

test('parsePackPriceResponse validates data.pack_price and falls back to 250 on invalid payloads', () => {
  assert.equal(parsePackPriceResponse({ pack_price: 220 }), 220);
  assert.equal(parsePackPriceResponse({ pack_price: 199.5 }), 199.5);
  assert.equal(parsePackPriceResponse({ pack_price: '299' }), 299);
  assert.equal(parsePackPriceResponse({ pack_price: ' 215 DHS ' }), 215);
  assert.equal(parsePackPriceResponse({ pack_price: '240 MAD' }), 240);
  assert.equal(parsePackPriceResponse({ pack_price: '199,50' }), 199.5);
  assert.equal(parsePackPriceResponse({ pack_price: '1,200' }), 1200);

  assert.equal(parsePackPriceResponse({ pack_price: 0 }), 250);
  assert.equal(parsePackPriceResponse({ pack_price: -50 }), 250);
  assert.equal(parsePackPriceResponse({ pack_price: Number.NaN }), 250);
  assert.equal(parsePackPriceResponse({ pack_price: Number.POSITIVE_INFINITY }), 250);
  assert.equal(parsePackPriceResponse({ pack_price: '' }), 250);
  assert.equal(parsePackPriceResponse({ pack_price: 'abc' }), 250);
  assert.equal(parsePackPriceResponse({ pack_price: '250abc' }), 250);
  assert.equal(parsePackPriceResponse({ pack_price: null }), 250);
  assert.equal(parsePackPriceResponse({ pack_price: true }), 250);
  assert.equal(parsePackPriceResponse({}), 250);
  assert.equal(parsePackPriceResponse(null), 250);
  assert.equal(parsePackPriceResponse([]), 250);
});

test('parsePackSettingsResponse validates pack_price and pack_qty independently with 250/3 fallbacks', () => {
  assert.deepEqual(
    parsePackSettingsResponse({ pack_price: 220, pack_qty: 4 }),
    { packPrice: 220, packQty: 4 }
  );
  assert.deepEqual(
    parsePackSettingsResponse({ pack_price: '299', pack_qty: ' 5 ' }),
    { packPrice: 299, packQty: 5 }
  );
  assert.deepEqual(
    parsePackSettingsResponse({ pack_price: 300, pack_qty: 0 }),
    { packPrice: 300, packQty: 3 }
  );
  assert.deepEqual(
    parsePackSettingsResponse({ pack_price: 300, pack_qty: -2 }),
    { packPrice: 300, packQty: 3 }
  );
  assert.deepEqual(
    parsePackSettingsResponse({ pack_price: 300, pack_qty: 2.5 }),
    { packPrice: 300, packQty: 3 }
  );
  assert.deepEqual(
    parsePackSettingsResponse({ pack_price: 300, pack_qty: 'abc' }),
    { packPrice: 300, packQty: 3 }
  );
  assert.deepEqual(
    parsePackSettingsResponse({ pack_price: 'bad', pack_qty: 2 }),
    { packPrice: 250, packQty: 2 }
  );
  assert.deepEqual(parsePackSettingsResponse(null), { packPrice: 250, packQty: 3 });
  assert.deepEqual(parsePackSettingsResponse([]), { packPrice: 250, packQty: 3 });
});

test('fetchPackSettingsFromApi calls GET ?action=get_pack_settings and falls back to 250/3 on failure', async () => {
  const originalFetch = globalThis.fetch;
  try {
    let seenUrl = '';
    let seenMethod = '';
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      seenUrl = String(input);
      seenMethod = init?.method ?? 'GET';
      return new Response(JSON.stringify({ pack_price: 320, pack_qty: 4 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    const settings = await fetchPackSettingsFromApi();
    assert.deepEqual(settings, { packPrice: 320, packQty: 4 });
    assert.equal(seenMethod, 'GET');
    assert.equal(seenUrl, `${GOOGLE_SHEETS_API_URL}?action=get_pack_settings`);

    // HTTP error -> fallback 250/3
    globalThis.fetch = (async () => new Response('Server error', { status: 500 })) as typeof fetch;
    assert.deepEqual(await fetchPackSettingsFromApi(), { packPrice: 250, packQty: 3 });

    // Invalid JSON -> fallback 250/3
    globalThis.fetch = (async () => new Response('<html>oops</html>', { status: 200 })) as typeof fetch;
    assert.deepEqual(await fetchPackSettingsFromApi(), { packPrice: 250, packQty: 3 });

    // Partial invalid payload -> independent fallback
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ pack_price: 'invalid', pack_qty: 2 }), { status: 200 })) as typeof fetch;
    assert.deepEqual(await fetchPackSettingsFromApi(), { packPrice: 250, packQty: 2 });

    // Network rejection -> fallback 250/3
    globalThis.fetch = (async () => {
      throw new Error('Network down');
    }) as typeof fetch;
    assert.deepEqual(await fetchPackSettingsFromApi(), { packPrice: 250, packQty: 3 });
  } finally {
    globalThis.fetch = originalFetch;
  }
});




