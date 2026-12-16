import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { AccessoryItem } from '../types/store';
import { getTranslations, localizeItem, type Language } from '../utils/i18n';
import {
  computeDiscountPercent,
  formatCurrency,
  nextCardIndex,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface PromoZoneProps {
  items: AccessoryItem[];
  lang: Language;
  variant?: 'light' | 'crimson' | 'forest' | 'slate' | 'bronze';
  onInspectItem: (item: AccessoryItem) => void;
  onAddToBag: (item: AccessoryItem) => void;
  onOrderItem?: (item: AccessoryItem) => void;
}

const FLOW_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface PromoPalette {
  surface: string;
  imageMat: string;
  imageRing: string;
  hairline: string;
  eyebrow: string;
  discountBadge: string;
  discountText: string;
  title: string;
  price: string;
  strikePrice: string;
  primaryBtn: string;
  secondaryBtn: string;
  navBtn: string;
  dotActive: string;
  dotIdle: string;
}

function getPromoPalette(variant: PromoZoneProps['variant']): PromoPalette {
  switch (variant) {
    case 'crimson':
      return {
        surface:
          'rounded-[18px] bg-[#FBF9F3] border border-[#4A1C21]/18 shadow-[0_6px_26px_-14px_rgba(74,28,33,0.22)]',
        imageMat: 'bg-[#EFEAD8]',
        imageRing: 'ring-1 ring-inset ring-[#4A1C21]/12',
        hairline: 'border-[#4A1C21]/12',
        eyebrow: 'text-[#6E5A58]',
        discountBadge: 'bg-[#4A1C21] text-[#F7F3E9]',
        discountText: 'text-[#6B2B32]',
        title: 'text-[#261114]',
        price: 'text-[#261114]',
        strikePrice: 'text-[#8A7976]',
        primaryBtn: 'bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]',
        secondaryBtn:
          'border border-[#4A1C21]/25 bg-[#FBF9F3] text-[#4A1C21] hover:bg-[#4A1C21]/8',
        navBtn:
          'border border-[#4A1C21]/20 bg-[#FBF9F3] text-[#4A1C21] hover:bg-[#4A1C21] hover:text-[#F7F3E9]',
        dotActive: 'bg-[#4A1C21]',
        dotIdle: 'bg-[#4A1C21]/22 hover:bg-[#4A1C21]/45',
      };
    case 'forest':
      return {
        surface:
          'rounded-[22px] bg-[#FAF8F4] border border-[#183630]/18 shadow-[0_6px_26px_-14px_rgba(24,54,48,0.22)]',
        imageMat: 'bg-[#EAE2D3]',
        imageRing: 'ring-1 ring-inset ring-[#183630]/12',
        hairline: 'border-[#183630]/12',
        eyebrow: 'text-[#425B54]',
        discountBadge: 'bg-[#183630] text-[#E5C690] border border-[#E5C690]/35',
        discountText: 'text-[#7C5A24]',
        title: 'text-[#112622]',
        price: 'text-[#112622]',
        strikePrice: 'text-[#6B7F79]',
        primaryBtn:
          'bg-[#183630] text-[#F2EDE3] border border-[#E5C690]/35 hover:bg-[#102621]',
        secondaryBtn:
          'border border-[#183630]/25 bg-[#FAF8F4] text-[#183630] hover:bg-[#183630]/8',
        navBtn:
          'border border-[#183630]/20 bg-[#FAF8F4] text-[#183630] hover:bg-[#183630] hover:text-[#F2EDE3]',
        dotActive: 'bg-[#183630]',
        dotIdle: 'bg-[#183630]/22 hover:bg-[#183630]/45',
      };
    case 'slate':
      return {
        surface:
          'rounded-[22px] bg-[#FAF7F0] border border-[#263B4A]/18 shadow-[0_6px_26px_-14px_rgba(38,59,74,0.22)]',
        imageMat: 'bg-[#EAE1D0]',
        imageRing: 'ring-1 ring-inset ring-[#263B4A]/12',
        hairline: 'border-[#263B4A]/12',
        eyebrow: 'text-[#4D606E]',
        discountBadge: 'bg-[#263B4A] text-[#E8BE8F] border border-[#C78A54]/45',
        discountText: 'text-[#985527]',
        title: 'text-[#1B2B36]',
        price: 'text-[#1B2B36]',
        strikePrice: 'text-[#6B7E8C]',
        primaryBtn:
          'bg-[#263B4A] text-[#F4EFE4] border border-[#C78A54]/45 hover:bg-[#1D2F3C]',
        secondaryBtn:
          'border border-[#263B4A]/25 bg-[#FAF7F0] text-[#263B4A] hover:bg-[#263B4A]/8',
        navBtn:
          'border border-[#263B4A]/20 bg-[#FAF7F0] text-[#263B4A] hover:bg-[#263B4A] hover:text-[#F4EFE4]',
        dotActive: 'bg-[#263B4A]',
        dotIdle: 'bg-[#263B4A]/22 hover:bg-[#263B4A]/45',
      };
    case 'bronze':
      return {
        surface:
          'rounded-[22px] bg-[#FAF6EF] border border-[#2F2219]/18 shadow-[0_6px_26px_-14px_rgba(47,34,25,0.22)]',
        imageMat: 'bg-[#ECE3D5]',
        imageRing: 'ring-1 ring-inset ring-[#2F2219]/12',
        hairline: 'border-[#2F2219]/12',
        eyebrow: 'text-[#6A5542]',
        discountBadge: 'bg-[#2F2219] text-[#E5C690] border border-[#E5C690]/35',
        discountText: 'text-[#8C5B23]',
        title: 'text-[#241B15]',
        price: 'text-[#241B15]',
        strikePrice: 'text-[#7A6857]',
        primaryBtn:
          'bg-[#2F2219] text-[#F5EFE6] border border-[#E5C690]/35 hover:bg-[#1E1510]',
        secondaryBtn:
          'border border-[#2F2219]/25 bg-[#FAF6EF] text-[#2F2219] hover:bg-[#2F2219]/8',
        navBtn:
          'border border-[#2F2219]/20 bg-[#FAF6EF] text-[#2F2219] hover:bg-[#2F2219] hover:text-[#F5EFE6]',
        dotActive: 'bg-[#2F2219]',
        dotIdle: 'bg-[#2F2219]/22 hover:bg-[#2F2219]/45',
      };
    default:
      return {
        surface:
          'rounded-[22px] bg-[#FAF7F2] border border-[#2F2219]/16 shadow-[0_6px_26px_-14px_rgba(47,34,25,0.18)]',
        imageMat: 'bg-[#ECE3D5]',
        imageRing: 'ring-1 ring-inset ring-[#2F2219]/10',
        hairline: 'border-[#2F2219]/12',
        eyebrow: 'text-[#6A5542]',
        discountBadge: 'bg-[#2F2219] text-[#FAF7F2]',
        discountText: 'text-[#8C5B23]',
        title: 'text-[#241B15]',
        price: 'text-[#241B15]',
        strikePrice: 'text-[#7A6857]',
        primaryBtn: 'bg-[#2F2219] text-[#FAF7F2] hover:bg-[#1E1510]',
        secondaryBtn:
          'border border-[#2F2219]/25 bg-[#FAF7F2] text-[#2F2219] hover:bg-[#2F2219]/8',
        navBtn:
          'border border-[#2F2219]/20 bg-[#FAF7F2] text-[#2F2219] hover:bg-[#2F2219] hover:text-[#FAF7F2]',
        dotActive: 'bg-[#2F2219]',
        dotIdle: 'bg-[#2F2219]/22 hover:bg-[#2F2219]/45',
      };
  }
}

export function PromoZone({
  items,
  lang,
  variant = 'light',
  onInspectItem,
  onAddToBag,
  onOrderItem,
}: PromoZoneProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const t = getTranslations(lang);
  const palette = getPromoPalette(variant);

  useEffect(() => {
    if (activeIndex >= items.length) {
      setActiveIndex(0);
    }
  }, [items.length, activeIndex]);

  if (items.length === 0) {
    return null;
  }

  const safeIndex = activeIndex < items.length ? activeIndex : 0;
  const spotlightItem = items[safeIndex];
  const localizedSpotlight = localizeItem(spotlightItem, lang);
  const discountPct = computeDiscountPercent(
    spotlightItem.price,
    spotlightItem.originalPrice
  );
  const hasOriginalPrice =
    typeof spotlightItem.originalPrice === 'number' &&
    spotlightItem.originalPrice > spotlightItem.price;
  const hasMultiple = items.length > 1;

  const handleOrderClick = () => {
    if (onOrderItem) {
      onOrderItem(spotlightItem);
    } else {
      onAddToBag(spotlightItem);
    }
  };

  return (
    <motion.section
      aria-label={t.promo.zoneAria}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: FLOW_EASE }}
      className="mb-5 md:mb-7"
    >
      <div className={`relative overflow-hidden p-3 sm:p-4 md:p-5 ${palette.surface}`}>
        {/* Top Quiet Header Row */}
        <div
          className={`flex items-center justify-between gap-2 pb-2.5 sm:pb-3 mb-3 sm:mb-3.5 border-b ${palette.hairline}`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`px-2 py-0.5 rounded-[6px] text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] shrink-0 ${palette.discountBadge}`}
            >
              {t.promo.promoBadge}
            </span>
            <span
              className={`text-[9.5px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] sm:tracking-[0.18em] truncate ${palette.discountText}`}
            >
              {t.promo.heading}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {discountPct > 0 && (
              <span
                dir="ltr"
                className={`px-2 py-0.5 rounded-[6px] text-[10px] sm:text-[11px] font-bold tabular-nums tracking-[0.06em] ${palette.discountBadge}`}
              >
                {t.promo.discountLabel(discountPct)}
              </span>
            )}
            {hasMultiple && (
              <>
                <span
                  className={`text-[10px] font-medium tabular-nums tracking-[0.12em] ms-1 ${palette.eyebrow}`}
                >
                  {safeIndex + 1} / {items.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => nextCardIndex(prev, items.length, 'prev'))
                  }
                  aria-label={t.card.prevAria}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${palette.navBtn}`}
                >
                  <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => nextCardIndex(prev, items.length, 'next'))
                  }
                  aria-label={t.card.nextAria}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${palette.navBtn}`}
                >
                  <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Minimalist Luxury Spotlight Content */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`promo-spotlight-${spotlightItem.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: FLOW_EASE }}
            className="flex items-start sm:items-center gap-3 sm:gap-5 md:gap-6"
          >
            <button
              type="button"
              onClick={() => onInspectItem(spotlightItem)}
              aria-label={t.card.inspectAria(localizedSpotlight.name)}
              className={`relative shrink-0 w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-[12px] overflow-hidden cursor-pointer group ${palette.imageMat} ${palette.imageRing}`}
            >
              <ProductVisual
                item={localizedSpotlight}
                fit="cover"
                priority
                className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                fallbackLabel={t.card.specimenFallback}
              />
            </button>

            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
              <button
                type="button"
                onClick={() => onInspectItem(spotlightItem)}
                aria-label={t.card.inspectAria(localizedSpotlight.name)}
                className="text-start cursor-pointer group"
              >
                <p
                  className={`text-[10px] font-medium uppercase tracking-[0.2em] truncate ${palette.eyebrow}`}
                >
                  {localizedSpotlight.category}
                </p>
                <h2
                  className={`mt-0.5 font-display text-lg sm:text-2xl md:text-[26px] font-semibold leading-[1.18] tracking-[0.005em] line-clamp-2 group-hover:underline underline-offset-4 ${palette.title}`}
                >
                  {localizedSpotlight.name}
                </h2>
              </button>

              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 min-w-0">
                <div dir="ltr" className="flex flex-wrap items-baseline gap-2 min-w-0">
                  <span
                    className={`text-base sm:text-xl font-semibold tabular-nums whitespace-nowrap ${palette.price}`}
                  >
                    {formatCurrency(spotlightItem.price)}
                  </span>
                  {hasOriginalPrice && (
                    <span
                      className={`text-xs sm:text-sm line-through tabular-nums whitespace-nowrap ${palette.strikePrice}`}
                    >
                      {formatCurrency(spotlightItem.originalPrice!)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0 max-w-full">
                  <button
                    type="button"
                    disabled={spotlightItem.stock <= 0}
                    onClick={handleOrderClick}
                    aria-label={t.card.addAria(localizedSpotlight.name)}
                    className={`h-8 sm:h-9 px-3 sm:px-4 rounded-full text-[9.5px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] sm:tracking-[0.14em] inline-flex items-center gap-1.5 whitespace-nowrap transition-all active:scale-[0.97] disabled:opacity-45 cursor-pointer ${palette.primaryBtn}`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {spotlightItem.stock > 0 ? t.promo.orderNow : t.card.outShort}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onInspectItem(spotlightItem)}
                    className={`h-8 sm:h-9 px-3 sm:px-4 rounded-full text-[9.5px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] sm:tracking-[0.14em] inline-flex items-center gap-1.5 whitespace-nowrap transition-all active:scale-[0.97] cursor-pointer ${palette.secondaryBtn}`}
                  >
                    <span>{t.promo.viewOffer}</span>
                    <ArrowRight className="w-3 h-3 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {hasMultiple && (
          <div
            className="mt-3 flex items-center justify-center gap-1.5"
            role="tablist"
            aria-label={t.promo.railAria}
          >
            {items.map((promoItem, idx) => (
              <button
                key={promoItem.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                aria-label={t.card.showPieceAria(
                  idx + 1,
                  localizeItem(promoItem, lang).name
                )}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex ? `w-5 ${palette.dotActive}` : `w-1.5 ${palette.dotIdle}`
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}
