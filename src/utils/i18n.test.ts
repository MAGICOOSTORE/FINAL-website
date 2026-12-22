import test from 'node:test';
import assert from 'node:assert/strict';
import type { AccessoryItem } from '../types/store';
import {
  DEFAULT_LANGUAGE,
  getDirection,
  getDivisionLabel,
  getTranslations,
  isValidLanguage,
  localizeItem,
  parseLanguageFromSearch,
  resolveInitialLanguage,
  translateCategory,
} from './i18n';

const sampleItem: AccessoryItem = {
  id: 'men-chrono-01',
  sku: 'SRA-MN-101',
  division: 'men',
  databaseSource: 'men_accessories_single',
  name: 'Obsidian Chronograph 40mm',
  category: 'Timepieces',
  price: 340,
  material: 'Bead-blasted 316L Stainless Steel',
  finish: 'Matte Obsidian PVD',
  stock: 4,
  editionLabel: 'Single Piece',
  dimensions: '40mm diameter',
  description: 'Architectural matte black dial.',
};

test('getDirection returns rtl for Arabic and ltr for English and French', () => {
  assert.equal(getDirection('ar'), 'rtl');
  assert.equal(getDirection('fr'), 'ltr');
  assert.equal(getDirection('en'), 'ltr');
});

test('isValidLanguage, parseLanguageFromSearch, and resolveInitialLanguage default to French', () => {
  assert.equal(DEFAULT_LANGUAGE, 'fr');
  assert.equal(isValidLanguage('ar'), true);
  assert.equal(isValidLanguage('fr'), true);
  assert.equal(isValidLanguage('en'), true);
  assert.equal(isValidLanguage('es'), false);
  assert.equal(parseLanguageFromSearch('?store=men&lang=ar'), 'ar');
  assert.equal(parseLanguageFromSearch('?lang=fr'), 'fr');
  assert.equal(parseLanguageFromSearch('?lang=xx'), null);
  assert.equal(resolveInitialLanguage('', null), 'fr');
  assert.equal(resolveInitialLanguage('?store=men', undefined), 'fr');
  assert.equal(resolveInitialLanguage('?lang=invalid', 'invalid'), 'fr');
  assert.equal(resolveInitialLanguage('', 'en'), 'en');
  assert.equal(resolveInitialLanguage('', 'ar'), 'ar');
  assert.equal(resolveInitialLanguage('?lang=ar', 'en'), 'ar');
});

test('translateCategory translates canonical categories across en, fr, ar', () => {
  assert.equal(translateCategory('All', 'fr'), 'Tout');
  assert.equal(translateCategory('All', 'ar'), 'الكل');
  assert.equal(translateCategory('Timepieces', 'fr'), 'Horlogerie');
  assert.equal(translateCategory('Timepieces', 'ar'), 'الساعات');
  assert.equal(translateCategory('Jewelry', 'fr'), 'Joaillerie');
  assert.equal(translateCategory('Jewelry', 'ar'), 'المجوهرات');
  assert.equal(translateCategory('Phone Pouches', 'en'), 'Phone Pouches');
  assert.equal(translateCategory('Phone Pouches', 'fr'), 'Pochette Téléphone');
  assert.equal(translateCategory('Phone Pouches', 'ar'), 'حافظات الهاتف');
});

test('localizeItem translates catalog items completely without mutating original', () => {
  const frItem = localizeItem(sampleItem, 'fr');
  assert.equal(frItem.name, 'Chronographe Obsidienne 40 mm');
  assert.equal(frItem.category, 'Horlogerie');
  assert.equal(sampleItem.name, 'Obsidian Chronograph 40mm');

  const arItem = localizeItem(sampleItem, 'ar');
  assert.equal(arItem.name, 'ساعة كرونوغراف أوبسيديان 40 ملم');
  assert.equal(arItem.category, 'الساعات');

  const pouchItem: AccessoryItem = {
    ...sampleItem,
    id: 'men-pouch-07',
    name: 'Matte Calfskin Phone Pouch',
    category: 'Phone Pouches',
  };
  assert.equal(localizeItem(pouchItem, 'fr').category, 'Pochette Téléphone');
  assert.equal(localizeItem(pouchItem, 'ar').category, 'حافظات الهاتف');

  const cognacPouch: AccessoryItem = {
    ...sampleItem,
    id: 'men-pouch-08',
    name: 'Cognac Saddle Phone Pochette',
    category: 'Phone Pouches',
  };
  assert.equal(localizeItem(cognacPouch, 'fr').name, 'Pochette Téléphone Cuir Cognac');
  assert.equal(localizeItem(cognacPouch, 'ar').name, 'حافظة هاتف جلد كونياك فاخر');
  const siliconeCase: AccessoryItem = {
    ...sampleItem,
    id: 'pochette-iphone17-silicone-01',
    division: 'pochettes',
    databaseSource: 'pochettes_single',
    name: 'iPhone 17 Pro & Pro Max Silicone Case',
    category: 'Phone Pouches',
    price: 35,
  };
  assert.equal(localizeItem(siliconeCase, 'fr').name, 'Coque Silicone iPhone 17 Pro & Pro Max');
  assert.equal(localizeItem(siliconeCase, 'ar').name, 'حافظة سيليكون iPhone 17 Pro و Pro Max');
});

test('all language bundles expose complete UI strings and validation errors', () => {
  for (const lang of ['en', 'fr', 'ar'] as const) {
    const t = getTranslations(lang);
    assert.ok(t.gateway.heading.length > 0);
    assert.ok(t.gateway.pochettesTitle.length > 0);
    assert.ok(t.gateway.pochettesSubtitle.length > 0);
    assert.ok(t.gateway.pochettesCountLabel(1).length > 0);
    assert.ok(t.gateway.pochettesCountLabel(4).length > 0);
    assert.ok(t.gateway.packsTitle.length > 0);
    assert.ok(t.gateway.packsSubtitle.length > 0);
    assert.ok(t.gateway.packsCountLabel(1).length > 0);
    assert.ok(t.gateway.packsCountLabel(4).length > 0);
    assert.ok(t.nav.mobilePochettes.length > 0);
    assert.ok(t.nav.pochettesShort.length > 0);
    assert.ok(t.nav.packsCollection.length > 0);
    assert.ok(t.nav.packsShort.length > 0);
    assert.equal(getDivisionLabel('pochettes', lang), t.pochettes.heading);
    assert.equal(getDivisionLabel('packs', lang), t.store.packsTitle);
    assert.ok(t.pochettes.heading.length > 0);
    assert.ok(t.pochettes.kicker.length > 0);
    assert.ok(t.pochettes.subtitle.length > 0);
    assert.ok(t.pochettes.unisex.length > 0);
    assert.ok(t.pochettes.piecesCount(1).length > 0);
    assert.ok(t.card.photoGalleryAria.length > 0);
    assert.ok(t.card.selectPhotoAria(1, 6).length > 0);
    assert.ok(t.store.menTitle.length > 0);
    assert.ok(t.store.womenTitle.length > 0);
    assert.ok(t.store.packsTitle.length > 0);
    assert.ok(t.store.packsSubtitle.length > 0);
    assert.ok(t.footer.packs.length > 0);
    assert.ok(t.store.womenBannerKicker.length > 0);
    assert.ok(t.store.womenBannerTitle.length > 0);
    assert.ok(t.store.catalogEmptyTitle.length > 0);
    assert.ok(t.store.catalogEmptySubtitle.length > 0);
    assert.ok(t.promo.heading.length > 0);
    assert.ok(t.promo.kicker.length > 0);
    assert.ok(t.promo.heroLead.length > 0);
    assert.ok(t.promo.heroAccent.length > 0);
    assert.ok(t.promo.shopPieceCta.length > 0);
    assert.ok(t.promo.discountLabel(20).length > 0);
    assert.ok(t.promo.articlesCount(3).length > 0);
    assert.ok(t.pdp.backToStore(t.store.womenTitle).length > 0);
    assert.ok(t.documentTitle.includes('MAGICOO'));
    assert.ok(t.footer.brand.includes('MAGICOO'));
    assert.ok(!/s[eé]ra|سيرا/i.test(t.documentTitle));
    assert.ok(!/s[eé]ra|سيرا/i.test(t.footer.brand));
    assert.ok(t.bag.validationErrors.fullName.length > 0);
    assert.ok(t.bag.validationErrors.phone.length > 0);
    assert.ok(t.bag.validationErrors.address.length > 0);
    assert.ok(t.bag.validationErrors.city.length > 0);
    assert.ok(t.packTabs.readyTab.length > 0);
    assert.ok(t.packTabs.customTab(250, 3).includes('250'));
    assert.ok(t.packTabs.customTab(320, 4).includes('4'));
    assert.ok(t.packTabs.customHeading(220, 4).includes('220'));
    assert.ok(t.packTabs.customHeading(220, 4).includes('4'));
    assert.ok(t.packTabs.customSubtitle(220, 4).includes('220'));
    assert.ok(t.packTabs.customSubtitle(220, 4).includes('4'));
    assert.ok(t.packTabs.progressLabel(1, 4).includes('1/4'));
    assert.ok(t.packTabs.progressComplete(220, 4).includes('4/4'));
    assert.ok(t.packTabs.packBadgeLabel(4).includes('4'));
    assert.ok(t.packTabs.addPackCta(220).includes('220'));
    assert.ok(t.notices.packAddedToBag(220).includes('220'));
  }
  const fr = getTranslations('fr');
  assert.equal(fr.packTabs.readyTab, 'Packs Prêts');
  assert.equal(fr.packTabs.customTab(250, 3), 'Composer mon Pack (3 = 250 DHS)');
  assert.equal(fr.packTabs.customTab(320, 4), 'Composer mon Pack (4 = 320 DHS)');
  assert.equal(fr.packTabs.customHeading(250, 3), 'Composer mon Pack (3 pièces = 250 DHS)');
  assert.equal(fr.packTabs.customHeading(100, 1), 'Composer mon Pack (1 pièce = 100 DHS)');
  assert.equal(fr.packTabs.progressLabel(1, 4), '1/4 produits choisis');
  assert.equal(fr.packTabs.progressComplete(320, 4), '4/4 : Pack complet à 320 DHS !');
  assert.equal(fr.packTabs.packBadgeLabel(4), 'Pack · 4 produits');
  assert.equal(fr.packTabs.addPackCta(250), 'Ajouter le Pack au Panier (250 DHS)');

  for (const lang of ['en', 'fr', 'ar'] as const) {
    const t = getTranslations(lang);
    assert.ok(t.bag.addons.heading.length > 0);
    assert.ok(t.bag.addons.optionalNote.length > 0);
    assert.ok(t.bag.addons.summaryLabel.length > 0);
    assert.ok(t.bag.addons.packTitle.length > 0);
    assert.equal(t.bag.addons.includedItems.length, 3);
    assert.ok(t.bag.addons.items.cleaning_pack.length > 0);
  }
  assert.equal(fr.bag.addons.items.cleaning_pack, 'Pack Nettoyage');
  assert.deepEqual(fr.bag.addons.includedItems, [
    'Chiffon de nettoyage',
    'Liquide de nettoyage',
    'Boîte',
  ]);
});
