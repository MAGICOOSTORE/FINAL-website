import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import type { AccessoryItem, StoreCollection } from '../types/store';
import {
  getDivisionLabel,
  getTranslations,
  localizeItem,
  type Language,
} from '../utils/i18n';
import {
  isImgbbPageUrl,
  PRODUCT_IMAGE_PLACEHOLDER,
  warnImageLoadFailure,
} from '../utils/catalogApi';
import {
  computeDiscountPercent,
  formatCurrency,
  formatSubCategoryLabel,
  isPromotionalItem,
  itemBelongsToDivision,
  nextCardIndex,
} from '../utils/storeLogic';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProductVisual } from './ProductVisual';

interface ProductDetailSheetProps {
  item: AccessoryItem;
  activeDivision?: StoreCollection;
  lang: Language;
  cartCount?: number;
  onChangeLanguage: (lang: Language) => void;
  onClose: () => void;
  onAddToBag: (item: AccessoryItem) => void;
  onOpenBag?: () => void;
}

export function ProductDetailSheet({
  item,
  activeDivision,
  lang,
  cartCount = 0,
  onChangeLanguage,
  onClose,
  onAddToBag,
  onOpenBag,
}: ProductDetailSheetProps) {
  const t = getTranslations(lang);
  const localized = localizeItem(item, lang);
  const effectiveDivision =
    activeDivision && itemBelongsToDivision(item, activeDivision)
      ? activeDivision
      : item.division;
  const isCrimson = effectiveDivision === 'women';
  const isForest = effectiveDivision === 'men';
  const isSlate = effectiveDivision === 'pochettes';
  const isBronze = effectiveDivision === 'packs';
  const themeVariant = isCrimson
    ? 'crimson'
    : isForest
      ? 'forest'
      : isSlate
        ? 'slate'
        : isBronze
          ? 'bronze'
          : 'light';
  const divisionTitle = getDivisionLabel(effectiveDivision, lang);

  const gallery =
    item.galleryImages && item.galleryImages.length > 0
      ? item.galleryImages
      : item.imageUrl
        ? [item.imageUrl]
        : [];
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [clickPulse, setClickPulse] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setActiveImgIdx(0);
    setSlideDirection(1);
    setClickPulse(0);
    setJustAdded(false);
  }, [item.id]);

  useEffect(() => {
    if (clickPulse === 0) return;
    setJustAdded(true);
    const timer = window.setTimeout(() => {
      setJustAdded(false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [clickPulse]);

  const handlePrimaryAdd = () => {
    if (item.stock <= 0) return;
    setClickPulse((n) => n + 1);
    onAddToBag(item);
  };

  const activeImage = gallery[activeImgIdx] ?? item.imageUrl;
  const visualItem =
    activeImage && activeImage !== localized.imageUrl
      ? { ...localized, imageUrl: activeImage }
      : localized;
  const hasGallery = gallery.length > 1;

  const stepSlide = (direction: 'prev' | 'next') => {
    if (!hasGallery) return;
    setSlideDirection(direction === 'next' ? 1 : -1);
    setActiveImgIdx((prev) => nextCardIndex(prev, gallery.length, direction));
  };

  const selectSlide = (idx: number) => {
    if (idx === activeImgIdx) return;
    setSlideDirection(idx > activeImgIdx ? 1 : -1);
    setActiveImgIdx(idx);
  };

  return (
    <section
      aria-labelledby="pdp-title"
      className="max-w-6xl mx-auto px-4 md:px-8 pt-3 pb-24 md:py-7"
    >
      {/* Top Page Utility Bar (hidden on sub-pages) */}
      <div
        aria-hidden="true"
        className={`hidden items-center justify-between gap-3 pb-3 mb-4 md:pb-4 md:mb-6 border-b ${
          isCrimson
            ? 'border-[#4A1C21]/15'
            : isForest
              ? 'border-[#183630]/15'
              : isSlate
                ? 'border-[#263B4A]/15'
                : 'border-zinc-200/80'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.pdp.backToStore(divisionTitle)}
          title={t.pdp.backToStore(divisionTitle)}
          className={`hidden w-10 h-10 border items-center justify-center transition-colors cursor-pointer ${
            isCrimson
              ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/20 text-[#4A1C21] hover:bg-[#EFEAD8]'
              : isForest
                ? 'rounded-xl bg-[#FAF8F4] border-[#183630]/20 text-[#183630] hover:bg-[#E3DAC9]'
                : isSlate
                  ? 'rounded-xl bg-[#FAF7F0] border-[#263B4A]/20 text-[#263B4A] hover:bg-[#EAE1D0]'
                  : 'rounded-xl bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        </button>

        <LanguageSwitcher
          lang={lang}
          variant={themeVariant}
          onChange={onChangeLanguage}
        />
      </div>

      {/* Main Two-Column Luxury Editorial Product Page */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-14 items-start">
        <div className="lg:col-span-6 space-y-3.5">
          <div
            role={hasGallery ? 'region' : undefined}
            aria-roledescription={hasGallery ? 'carousel' : undefined}
            aria-label={hasGallery ? t.card.photoGalleryAria : undefined}
            tabIndex={hasGallery ? 0 : undefined}
            onKeyDown={(e) => {
              if (!hasGallery) return;
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                stepSlide('next');
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                stepSlide('prev');
              }
            }}
            className={`relative group w-full overflow-hidden border select-none focus-visible:outline-2 focus-visible:outline-offset-2 transition-shadow duration-500 ${
              hasGallery || item.division === 'pochettes' || item.category === 'Eyewear'
                ? 'aspect-square'
                : 'aspect-[4/3] max-h-[340px] sm:max-h-none'
            } ${
              isCrimson
                ? 'rounded-sm bg-[#F5F0E5] border-[#4A1C21]/15 shadow-[0_24px_60px_-28px_rgba(38,17,20,0.22)] focus-visible:outline-[#4A1C21]'
                : isForest
                  ? 'rounded-xl bg-[#EFE9DC] border-[#183630]/15 shadow-[0_24px_60px_-28px_rgba(17,38,34,0.2)] focus-visible:outline-[#183630]'
                  : isSlate
                    ? 'rounded-xl bg-[#EFE8DA] border-[#263B4A]/15 shadow-[0_24px_60px_-28px_rgba(27,43,54,0.2)] focus-visible:outline-[#263B4A]'
                    : isBronze
                      ? 'rounded-xl bg-[#ECE3D5] border-[#2F2219]/15 shadow-[0_24px_60px_-28px_rgba(36,27,21,0.22)] focus-visible:outline-[#2F2219]'
                      : 'rounded-xl bg-stone-50 border-stone-200/80 shadow-[0_24px_60px_-28px_rgba(9,9,11,0.14)] focus-visible:outline-zinc-900'
            }`}
          >
            <AnimatePresence initial={false} mode="wait" custom={slideDirection}>
              <motion.div
                key={`pdp-slide-${activeImgIdx}-${activeImage ?? 'placeholder'}`}
                custom={slideDirection}
                initial={hasGallery ? { opacity: 0.45, x: slideDirection * 36 } : false}
                animate={{ opacity: 1, x: 0 }}
                exit={hasGallery ? { opacity: 0.35, x: -slideDirection * 36 } : undefined}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                drag={hasGallery ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_e, info) => {
                  if (!hasGallery) return;
                  if (info.offset.x < -40 || info.velocity.x < -300) {
                    stepSlide('next');
                  } else if (info.offset.x > 40 || info.velocity.x > 300) {
                    stepSlide('prev');
                  }
                }}
                className={`w-full h-full ${hasGallery ? 'cursor-grab active:cursor-grabbing' : ''}`}
              >
                <ProductVisual
                  item={visualItem}
                  fallbackLabel={t.card.specimenFallback}
                  fit="contain"
                  priority
                />
              </motion.div>
            </AnimatePresence>

            {hasGallery && (
              <>
                <button
                  type="button"
                  onClick={() => stepSlide('prev')}
                  aria-label={t.card.prevAria}
                  className={`absolute start-3.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full shadow-sm border backdrop-blur-sm flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                    isCrimson
                      ? 'bg-[#FBF9F3]/90 text-[#4A1C21] border-[#4A1C21]/18 hover:bg-[#4A1C21] hover:text-[#F7F3E9]'
                      : isForest
                        ? 'bg-[#FAF8F4]/90 text-[#183630] border-[#183630]/18 hover:bg-[#183630] hover:text-[#F2EDE3]'
                        : isSlate
                          ? 'bg-[#FAF7F0]/90 text-[#263B4A] border-[#263B4A]/18 hover:bg-[#263B4A] hover:text-[#F4EFE4]'
                          : 'bg-white/90 text-zinc-900 border-zinc-200/80 hover:bg-zinc-950 hover:text-white'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => stepSlide('next')}
                  aria-label={t.card.nextAria}
                  className={`absolute end-3.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full shadow-sm border backdrop-blur-sm flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                    isCrimson
                      ? 'bg-[#FBF9F3]/90 text-[#4A1C21] border-[#4A1C21]/18 hover:bg-[#4A1C21] hover:text-[#F7F3E9]'
                      : isForest
                        ? 'bg-[#FAF8F4]/90 text-[#183630] border-[#183630]/18 hover:bg-[#183630] hover:text-[#F2EDE3]'
                        : isSlate
                          ? 'bg-[#FAF7F0]/90 text-[#263B4A] border-[#263B4A]/18 hover:bg-[#263B4A] hover:text-[#F4EFE4]'
                          : 'bg-white/90 text-zinc-900 border-zinc-200/80 hover:bg-zinc-950 hover:text-white'
                  }`}
                >
                  <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </button>

                <span
                  dir="ltr"
                  className={`pointer-events-none absolute top-3.5 end-3.5 z-10 px-2.5 py-1 rounded-full text-[10px] font-medium tracking-[0.16em] tabular-nums backdrop-blur-sm ${
                    isCrimson
                      ? 'bg-[#261114]/70 text-[#FBF9F3]'
                      : isForest
                        ? 'bg-[#112622]/70 text-[#FAF8F4]'
                        : isSlate
                          ? 'bg-[#1B2B36]/75 text-[#FAF7F0]'
                          : 'bg-zinc-950/70 text-white'
                  }`}
                >
                  {activeImgIdx + 1} / {gallery.length}
                </span>

                <div className="absolute bottom-3.5 inset-x-0 z-10 flex items-center justify-center gap-1.5 pointer-events-none">
                  <div
                    className={`pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full backdrop-blur-sm border ${
                      isCrimson
                        ? 'bg-[#FBF9F3]/85 border-[#4A1C21]/12'
                        : isForest
                          ? 'bg-[#FAF8F4]/85 border-[#183630]/12'
                          : isSlate
                            ? 'bg-[#FAF7F0]/85 border-[#263B4A]/12'
                            : 'bg-white/85 border-zinc-200/75'
                    }`}
                  >
                    {gallery.map((src, idx) => {
                      const active = idx === activeImgIdx;
                      return (
                        <button
                          key={`dot-${src}`}
                          type="button"
                          onClick={() => selectSlide(idx)}
                          aria-label={t.card.selectPhotoAria(idx + 1, gallery.length)}
                          aria-pressed={active}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            active
                              ? isCrimson
                                ? 'w-5 bg-[#4A1C21]'
                                : isForest
                                  ? 'w-5 bg-[#183630]'
                                  : isSlate
                                    ? 'w-5 bg-[#263B4A]'
                                    : 'w-5 bg-zinc-950'
                              : isCrimson
                                ? 'w-1.5 bg-[#4A1C21]/28 hover:bg-[#4A1C21]/55'
                                : isForest
                                  ? 'w-1.5 bg-[#183630]/28 hover:bg-[#183630]/55'
                                  : isSlate
                                    ? 'w-1.5 bg-[#263B4A]/28 hover:bg-[#263B4A]/55'
                                    : 'w-1.5 bg-zinc-400/60 hover:bg-zinc-600'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {hasGallery && (
            <div
              role="group"
              aria-label={t.card.photoGalleryAria}
              className={`grid gap-2.5 ${
                gallery.length <= 4 ? 'grid-cols-4' : 'grid-cols-6'
              }`}
            >
              {gallery.map((src, idx) => {
                const active = idx === activeImgIdx;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => selectSlide(idx)}
                    aria-pressed={active}
                    aria-label={t.card.selectPhotoAria(idx + 1, gallery.length)}
                    className={`aspect-square overflow-hidden border transition-all duration-200 cursor-pointer ${
                      isCrimson
                        ? 'rounded-sm bg-[#F5F0E5]'
                        : isForest
                          ? 'rounded-lg bg-[#EFE9DC]'
                          : isSlate
                            ? 'rounded-lg bg-[#EFE8DA]'
                            : 'rounded-lg bg-stone-50'
                    } ${
                      active
                        ? isCrimson
                          ? 'border-[#4A1C21] ring-1 ring-[#4A1C21]'
                          : isForest
                            ? 'border-[#183630] ring-1 ring-[#183630]'
                            : isSlate
                              ? 'border-[#263B4A] ring-1 ring-[#263B4A]'
                              : 'border-zinc-950 ring-1 ring-zinc-950'
                        : isCrimson
                          ? 'border-[#4A1C21]/15 opacity-55 hover:opacity-100'
                          : isForest
                            ? 'border-[#183630]/15 opacity-55 hover:opacity-100'
                            : isSlate
                              ? 'border-[#263B4A]/15 opacity-55 hover:opacity-100 hover:border-[#985527]/55'
                              : 'border-zinc-200 opacity-55 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={
                        isImgbbPageUrl(src)
                          ? (warnImageLoadFailure(src, 'ibb.co page URL is not a direct image URL'),
                            PRODUCT_IMAGE_PLACEHOLDER)
                          : src.trim()
                      }
                      alt={`${localized.name} ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.triedFallback) {
                          warnImageLoadFailure(src);
                          target.dataset.triedFallback = 'true';
                          target.src = PRODUCT_IMAGE_PLACEHOLDER;
                        }
                      }}
                      className="w-full h-full object-contain object-center"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 lg:sticky lg:top-28 flex flex-col justify-center gap-6 py-2 lg:py-8">
          <div className="space-y-4">
            {(item.subCategory || localized.category) && (
              <p
                className={`text-[10px] font-medium uppercase tracking-[0.26em] ${
                  isCrimson
                    ? 'text-[#7A5E5B]'
                    : isForest
                      ? 'text-[#425B54]'
                      : isSlate
                        ? 'text-[#4D606E]'
                        : isBronze
                          ? 'text-[#6A5542]'
                          : 'text-zinc-500'
                }`}
              >
                {item.subCategory
                  ? formatSubCategoryLabel(item.subCategory)
                  : localized.category}
              </p>
            )}

            <h1
              id="pdp-title"
              className={`font-women-display text-3xl sm:text-4xl lg:text-[40px] font-semibold leading-[1.12] ltr:uppercase ltr:tracking-[0.08em] text-balance ${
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
              {localized.name}
            </h1>

            <div
              aria-hidden="true"
              className={`w-12 h-px ${
                isCrimson
                  ? 'bg-[#4A1C21]/30'
                  : isForest
                    ? 'bg-[#183630]/30'
                    : isSlate
                      ? 'bg-[#985527]/45'
                      : isBronze
                        ? 'bg-[#C7A167]/60'
                        : 'bg-zinc-900/20'
              }`}
            />

            <div dir="ltr" className="flex flex-wrap items-baseline gap-3.5 pt-0.5">
              <span
                className={`text-2xl sm:text-[28px] font-medium tracking-[0.04em] tabular-nums ${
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
                {formatCurrency(item.price)}
              </span>
              {isPromotionalItem(item) &&
                typeof item.originalPrice === 'number' &&
                item.originalPrice > item.price && (
                  <>
                    <span
                      className={`text-sm line-through tabular-nums ${
                        isCrimson
                          ? 'text-[#8A7976]'
                          : isForest
                            ? 'text-[#6B7F79]'
                            : isSlate
                              ? 'text-[#6B7E8C]'
                              : isBronze
                                ? 'text-[#7A6857]'
                                : 'text-zinc-400'
                      }`}
                    >
                      {formatCurrency(item.originalPrice)}
                    </span>
                    <span
                      className={`text-[11px] font-semibold tracking-[0.12em] uppercase tabular-nums ${
                        isCrimson
                          ? 'text-[#4A1C21]'
                          : isForest
                            ? 'text-[#183630] bg-[#E5C690]/55 px-2 py-0.5 rounded'
                            : isSlate
                              ? 'text-[#7D3F18] bg-[#C78A54]/28 px-2 py-0.5 rounded'
                              : isBronze
                                ? 'text-[#2F2219] bg-[#E5C690]/60 px-2 py-0.5 rounded'
                                : 'text-amber-800'
                      }`}
                    >
                      {t.promo.discountLabel(
                        computeDiscountPercent(item.price, item.originalPrice)
                      )}
                    </span>
                  </>
                )}
            </div>
          </div>

          {localized.description &&
            localized.description.trim().toLowerCase() !==
              localized.name.trim().toLowerCase() && (
              <p
                className={`text-sm leading-relaxed max-w-md ${
                  isCrimson
                    ? 'text-[#5E4948]/90'
                    : isForest
                      ? 'text-[#324943]/90'
                      : isSlate
                        ? 'text-[#3B5160]/90'
                        : isBronze
                          ? 'text-[#524133]/90'
                          : 'text-zinc-600'
                }`}
              >
                {localized.description}
              </p>
            )}

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <motion.button
              type="button"
              disabled={item.stock <= 0}
              onClick={handlePrimaryAdd}
              whileHover={item.stock > 0 ? { y: -1 } : undefined}
              whileTap={item.stock > 0 ? { scale: 0.965 } : undefined}
              animate={
                justAdded
                  ? { scale: [1, 0.965, 1.018, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className={`group relative overflow-hidden flex-1 h-[54px] px-7 text-xs font-semibold ltr:tracking-[0.16em] ltr:uppercase flex items-center justify-center gap-3 border select-none transition-all duration-300 cursor-pointer disabled:cursor-not-allowed ${
                isCrimson
                  ? `rounded-sm bg-gradient-to-b from-[#582329] to-[#4A1C21] border-[#6B2B32]/70 text-[#F7F3E9] shadow-[0_14px_30px_-10px_rgba(74,28,33,0.48)] hover:from-[#4A1C21] hover:to-[#361216] hover:shadow-[0_18px_36px_-10px_rgba(74,28,33,0.62)] disabled:from-[#E4DDD0] disabled:to-[#E4DDD0] disabled:border-[#D5CCB9] disabled:text-[#8E7F7B] disabled:shadow-none ${
                      justAdded ? 'ring-2 ring-[#4A1C21]/45 ring-offset-2 ring-offset-[#F4EFE2]' : ''
                    }`
                  : isForest
                    ? `rounded-xl bg-gradient-to-b from-[#1F443C] to-[#183630] border-[#E5C690]/45 text-[#F2EDE3] shadow-[0_14px_30px_-10px_rgba(24,54,48,0.42)] hover:from-[#183630] hover:to-[#102621] hover:shadow-[0_18px_36px_-10px_rgba(24,54,48,0.58)] disabled:from-[#DDD5C6] disabled:to-[#DDD5C6] disabled:border-[#CFC6B4] disabled:text-[#6B7F79] disabled:shadow-none ${
                        justAdded ? 'ring-2 ring-[#183630]/40 ring-offset-2 ring-offset-[#F2EDE3]' : ''
                      }`
                    : isSlate
                      ? `rounded-xl bg-gradient-to-b from-[#2F4758] to-[#263B4A] border-[#C78A54]/55 text-[#FAF7F0] shadow-[0_14px_30px_-10px_rgba(38,59,74,0.42)] hover:from-[#263B4A] hover:to-[#1D2F3C] hover:shadow-[0_18px_36px_-10px_rgba(38,59,74,0.58)] disabled:from-[#DDD4C2] disabled:to-[#DDD4C2] disabled:border-[#CFC4B0] disabled:text-[#6B7E8C] disabled:shadow-none ${
                          justAdded ? 'ring-2 ring-[#985527]/50 ring-offset-2 ring-offset-[#F4EFE4]' : ''
                        }`
                      : isBronze
                        ? `rounded-xl bg-gradient-to-b from-[#3E2D21] to-[#2F2219] border-[#E5C690]/45 text-[#FAF6EE] shadow-[0_14px_30px_-10px_rgba(47,34,25,0.45)] hover:from-[#2F2219] hover:to-[#1E1510] hover:shadow-[0_18px_36px_-10px_rgba(47,34,25,0.62)] disabled:from-[#DDD3C4] disabled:to-[#DDD3C4] disabled:border-[#CFC2B0] disabled:text-[#7A6857] disabled:shadow-none ${
                            justAdded ? 'ring-2 ring-[#C7A167]/55 ring-offset-2 ring-offset-[#F4EEE4]' : ''
                          }`
                        : `rounded-xl bg-gradient-to-b from-zinc-900 to-zinc-950 border-zinc-800 text-white shadow-[0_14px_30px_-10px_rgba(9,9,11,0.38)] hover:from-zinc-800 hover:to-zinc-950 hover:shadow-[0_18px_36px_-10px_rgba(9,9,11,0.52)] disabled:from-zinc-200 disabled:to-zinc-200 disabled:border-zinc-200 disabled:text-zinc-500 disabled:shadow-none ${
                            justAdded ? 'ring-2 ring-zinc-900/35 ring-offset-2 ring-offset-zinc-50' : ''
                          }`
              }`}
            >
              {clickPulse > 0 && (
                <>
                  <motion.span
                    key={`ripple-${clickPulse}`}
                    aria-hidden="true"
                    initial={{ scale: 0.25, opacity: 0.55 }}
                    animate={{ scale: 2.6, opacity: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`pointer-events-none absolute inset-0 m-auto h-24 w-24 rounded-full ${
                      isCrimson
                        ? 'bg-[#F7F3E9]/35'
                        : isForest
                          ? 'bg-[#E5C690]/40'
                          : isSlate
                            ? 'bg-[#C78A54]/42'
                            : isBronze
                              ? 'bg-[#E5C690]/40'
                              : 'bg-white/25'
                    }`}
                  />
                  <motion.span
                    key={`sheen-${clickPulse}`}
                    aria-hidden="true"
                    initial={{ x: '-120%', opacity: 0.9 }}
                    animate={{ x: '220%', opacity: 0 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  />
                </>
              )}

              <span
                aria-hidden="true"
                className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-200 ${
                  justAdded
                    ? isCrimson
                      ? 'bg-[#F7F3E9] text-[#4A1C21] shadow-[0_0_0_3px_rgba(247,243,233,0.28)]'
                      : isForest
                        ? 'bg-[#E5C690] text-[#183630] shadow-[0_0_0_3px_rgba(229,198,144,0.35)]'
                        : isSlate
                          ? 'bg-[#985527] text-[#FAF7F0] shadow-[0_0_0_3px_rgba(199,138,84,0.38)]'
                          : isBronze
                            ? 'bg-[#E5C690] text-[#2F2219] shadow-[0_0_0_3px_rgba(229,198,144,0.35)]'
                            : 'bg-white text-zinc-950 shadow-[0_0_0_3px_rgba(255,255,255,0.28)]'
                    : isCrimson
                      ? 'bg-[#F7F3E9]/14 text-[#F7F3E9] group-hover:bg-[#F7F3E9]/22'
                      : isForest
                        ? 'bg-[#E5C690]/18 text-[#E5C690] group-hover:bg-[#E5C690]/28'
                        : isSlate
                          ? 'bg-[#C78A54]/22 text-[#E8BE8F] group-hover:bg-[#C78A54]/34'
                          : isBronze
                            ? 'bg-[#E5C690]/20 text-[#E5C690] group-hover:bg-[#E5C690]/30'
                            : 'bg-white/14 text-white group-hover:bg-white/22'
                }`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {justAdded ? (
                    <motion.span
                      key="check"
                      initial={{ scale: 0.4, rotate: -25, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 560, damping: 24 }}
                      className="flex items-center justify-center"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.6]" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="bag"
                      initial={{ scale: 0.65, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="flex items-center justify-center"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>

              <motion.span
                key={`label-${clickPulse}`}
                initial={clickPulse > 0 ? { y: 3, opacity: 0.7 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10"
              >
                {item.stock > 0 ? t.card.addToBag : t.card.soldOut}
              </motion.span>
            </motion.button>

            {onOpenBag && cartCount > 0 && (
              <button
                type="button"
                onClick={onOpenBag}
                className={`h-[52px] px-5 border text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isCrimson
                    ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/25 text-[#4A1C21] hover:bg-[#EFEAD8]'
                    : isForest
                      ? 'rounded-xl bg-[#FAF8F4] border-[#183630]/25 text-[#183630] hover:bg-[#E3DAC9]/70'
                      : isSlate
                        ? 'rounded-xl bg-[#FAF7F0] border-[#263B4A]/25 text-[#263B4A] hover:bg-[#EAE1D0]/70 hover:border-[#985527]'
                        : isBronze
                          ? 'rounded-xl bg-[#FAF6EF] border-[#2F2219]/25 text-[#2F2219] hover:bg-[#E8DFD1]/70'
                          : 'rounded-xl bg-white border-zinc-200 text-zinc-900 hover:bg-zinc-50'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{t.nav.bag}</span>
                <span dir="ltr" className="tabular-nums">
                  ({cartCount})
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
