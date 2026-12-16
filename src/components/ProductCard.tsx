import { Plus } from 'lucide-react';
import type { AccessoryItem } from '../types/store';
import { getTranslations, localizeItem, type Language } from '../utils/i18n';
import {
  computeDiscountPercent,
  formatCurrency,
  formatSubCategoryLabel,
  isPromotionalItem,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  item: AccessoryItem;
  lang: Language;
  variant?: 'default' | 'crimson' | 'forest' | 'slate' | 'bronze';
  galleryOnly?: boolean;
  onInspect: (item: AccessoryItem) => void;
  onAddToBag: (item: AccessoryItem) => void;
}

interface CardPalette {
  surface: string;
  imageMat: string;
  imageRing: string;
  hairline: string;
  eyebrow: string;
  promoBadge: string;
  discount: string;
  title: string;
  price: string;
  strikePrice: string;
  cta: string;
  focusOutline: string;
  radiusOuter: string;
  radiusInner: string;
}

function getCardPalette(variant: ProductCardProps['variant']): CardPalette {
  switch (variant) {
    case 'crimson':
      return {
        surface:
          'bg-[#FBF9F3] border border-[#4A1C21]/14 hover:border-[#4A1C21]/38 shadow-[0_2px_14px_-6px_rgba(74,28,33,0.12)] hover:shadow-[0_14px_30px_-14px_rgba(74,28,33,0.22)]',
        imageMat: 'bg-[#EFEAD8]',
        imageRing: 'ring-1 ring-inset ring-[#4A1C21]/10',
        hairline: 'border-[#4A1C21]/12',
        eyebrow: 'text-[#7A5E5B]',
        promoBadge: 'bg-[#4A1C21] text-[#F7F3E9]',
        discount: 'text-[#6B2B32]',
        title: 'text-[#261114]',
        price: 'text-[#261114]',
        strikePrice: 'text-[#8A7976]',
        cta: 'border border-[#4A1C21]/25 bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216] disabled:bg-[#E4DDD0] disabled:border-transparent disabled:text-[#8E7F7B]',
        focusOutline: 'focus-visible:outline-[#4A1C21]',
        radiusOuter: 'rounded-[16px]',
        radiusInner: 'rounded-[8px]',
      };
    case 'forest':
      return {
        surface:
          'bg-[#FAF8F4] border border-[#183630]/14 hover:border-[#183630]/38 shadow-[0_2px_14px_-6px_rgba(24,54,48,0.12)] hover:shadow-[0_14px_30px_-14px_rgba(24,54,48,0.22)]',
        imageMat: 'bg-[#EAE2D3]',
        imageRing: 'ring-1 ring-inset ring-[#183630]/10',
        hairline: 'border-[#183630]/12',
        eyebrow: 'text-[#425B54]',
        promoBadge: 'bg-[#183630] text-[#E5C690] border border-[#E5C690]/35',
        discount: 'text-[#7C5A24]',
        title: 'text-[#112622]',
        price: 'text-[#112622]',
        strikePrice: 'text-[#6B7F79]',
        cta: 'border border-[#E5C690]/35 bg-[#183630] text-[#F2EDE3] hover:bg-[#102621] disabled:bg-[#DDD5C6] disabled:border-transparent disabled:text-[#6B7F79]',
        focusOutline: 'focus-visible:outline-[#183630]',
        radiusOuter: 'rounded-[20px]',
        radiusInner: 'rounded-[12px]',
      };
    case 'slate':
      return {
        surface:
          'bg-[#FAF7F0] border border-[#263B4A]/14 hover:border-[#985527]/45 shadow-[0_2px_14px_-6px_rgba(38,59,74,0.12)] hover:shadow-[0_14px_30px_-14px_rgba(38,59,74,0.22)]',
        imageMat: 'bg-[#EAE1D0]',
        imageRing: 'ring-1 ring-inset ring-[#263B4A]/10',
        hairline: 'border-[#263B4A]/12',
        eyebrow: 'text-[#4D606E]',
        promoBadge: 'bg-[#263B4A] text-[#E8BE8F] border border-[#C78A54]/45',
        discount: 'text-[#985527]',
        title: 'text-[#1B2B36]',
        price: 'text-[#1B2B36]',
        strikePrice: 'text-[#6B7E8C]',
        cta: 'border border-[#C78A54]/45 bg-[#263B4A] text-[#F4EFE4] hover:bg-[#1D2F3C] disabled:bg-[#DDD4C2] disabled:border-transparent disabled:text-[#6B7E8C]',
        focusOutline: 'focus-visible:outline-[#263B4A]',
        radiusOuter: 'rounded-[20px]',
        radiusInner: 'rounded-[12px]',
      };
    case 'bronze':
      return {
        surface:
          'bg-[#FAF6EF] border border-[#2F2219]/14 hover:border-[#C7A167]/65 shadow-[0_2px_14px_-6px_rgba(47,34,25,0.12)] hover:shadow-[0_14px_30px_-14px_rgba(47,34,25,0.22)]',
        imageMat: 'bg-[#ECE3D5]',
        imageRing: 'ring-1 ring-inset ring-[#2F2219]/10',
        hairline: 'border-[#2F2219]/12',
        eyebrow: 'text-[#6A5542]',
        promoBadge: 'bg-[#2F2219] text-[#E5C690] border border-[#E5C690]/35',
        discount: 'text-[#8C5B23]',
        title: 'text-[#241B15]',
        price: 'text-[#241B15]',
        strikePrice: 'text-[#7A6857]',
        cta: 'border border-[#E5C690]/35 bg-[#2F2219] text-[#F5EFE6] hover:bg-[#1E1510] disabled:bg-[#DDD3C4] disabled:border-transparent disabled:text-[#7A6857]',
        focusOutline: 'focus-visible:outline-[#2F2219]',
        radiusOuter: 'rounded-[20px]',
        radiusInner: 'rounded-[12px]',
      };
    default:
      return {
        surface:
          'bg-[#FAF7F2] border border-[#2F2219]/14 hover:border-[#2F2219]/35 shadow-[0_2px_14px_-6px_rgba(47,34,25,0.10)] hover:shadow-[0_14px_30px_-14px_rgba(47,34,25,0.18)]',
        imageMat: 'bg-[#ECE3D5]',
        imageRing: 'ring-1 ring-inset ring-[#2F2219]/10',
        hairline: 'border-[#2F2219]/12',
        eyebrow: 'text-[#6A5542]',
        promoBadge: 'bg-[#2F2219] text-[#FAF7F2]',
        discount: 'text-[#8C5B23]',
        title: 'text-[#241B15]',
        price: 'text-[#241B15]',
        strikePrice: 'text-[#7A6857]',
        cta: 'border border-[#2F2219]/25 bg-[#2F2219] text-[#FAF7F2] hover:bg-[#1E1510] disabled:bg-[#DDD3C4] disabled:border-transparent disabled:text-[#7A6857]',
        focusOutline: 'focus-visible:outline-[#2F2219]',
        radiusOuter: 'rounded-[20px]',
        radiusInner: 'rounded-[12px]',
      };
  }
}

export function ProductCard({
  item,
  lang,
  variant = 'default',
  galleryOnly = false,
  onInspect,
  onAddToBag,
}: ProductCardProps) {
  const t = getTranslations(lang);
  const localized = localizeItem(item, lang);
  const palette = getCardPalette(variant);
  const isPromoActive = isPromotionalItem(item);
  const discountPct = isPromoActive
    ? computeDiscountPercent(item.price, item.originalPrice)
    : 0;
  const hasOriginalPrice =
    isPromoActive &&
    typeof item.originalPrice === 'number' &&
    item.originalPrice > item.price;

  return (
    <article
      className={`group relative h-full flex flex-col p-2 sm:p-2.5 transition-all duration-300 ease-out hover:-translate-y-0.5 ${palette.radiusOuter} ${palette.surface}`}
    >
      {/* Framed Atelier Media Aperture */}
      <div className="relative">
        <button
          type="button"
          onClick={() => onInspect(item)}
          aria-label={t.card.inspectAria(localized.name)}
          className={`block w-full text-start focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer ${palette.radiusInner} ${palette.focusOutline}`}
        >
          <div
            className={`relative w-full aspect-square overflow-hidden ${palette.radiusInner} ${palette.imageMat} ${palette.imageRing}`}
          >
            <ProductVisual
              item={localized}
              fit="cover"
              className="transition-transform duration-500 ease-out group-hover:scale-[1.035]"
              fallbackLabel={t.card.specimenFallback}
            />
            {isPromoActive && (
              <span
                className={`absolute top-2 start-2 z-10 px-2 py-0.5 rounded-[5px] text-[8.5px] sm:text-[9px] font-semibold uppercase tracking-[0.16em] shadow-xs pointer-events-none ${palette.promoBadge}`}
              >
                {t.promo.promoBadge}
              </span>
            )}
          </div>
        </button>
      </div>

      {(!galleryOnly || isPromoActive) && (
        <>
          {/* Quiet Editorial Title & Metadata */}
          {!galleryOnly && (
            <button
              type="button"
              onClick={() => onInspect(item)}
              aria-label={t.card.inspectAria(localized.name)}
              className={`w-full text-start focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer ${palette.focusOutline}`}
            >
              <div className="px-1 sm:px-2 pt-2.5 sm:pt-3 pb-2 flex flex-col gap-1">
                {(item.subCategory || discountPct > 0) && (
                  <div
                    className={`flex items-center gap-1.5 text-[9.5px] sm:text-[10px] font-medium uppercase tracking-[0.2em] truncate ${palette.eyebrow}`}
                  >
                    {item.subCategory && (
                      <span className="truncate">{formatSubCategoryLabel(item.subCategory)}</span>
                    )}
                    {item.subCategory && discountPct > 0 && (
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                    )}
                    {discountPct > 0 && (
                      <span className={`font-semibold tabular-nums shrink-0 ${palette.discount}`}>
                        {t.promo.discountLabel(discountPct)}
                      </span>
                    )}
                  </div>
                )}

                <h3
                  className={`font-display text-[16px] sm:text-[18.5px] font-semibold leading-[1.2] tracking-[0.005em] line-clamp-2 min-h-[2.4rem] sm:min-h-[2.775rem] ${palette.title}`}
                >
                  {localized.name}
                </h3>
              </div>
            </button>
          )}

          {/* Anchored Price & Action Plaque */}
          <div
            className={`mt-auto mx-1 sm:mx-2 pt-2.5 pb-1 flex items-center justify-between gap-2 ${
              galleryOnly ? '' : `border-t ${palette.hairline}`
            }`}
          >
            <div dir="ltr" className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0 leading-tight">
              <span
                className={`text-[13.5px] sm:text-[15px] font-semibold tracking-[0.02em] tabular-nums whitespace-nowrap ${palette.price}`}
              >
                {formatCurrency(item.price)}
              </span>
              {hasOriginalPrice && (
                <span
                  className={`text-[10px] sm:text-[11px] line-through tabular-nums whitespace-nowrap ${palette.strikePrice}`}
                >
                  {formatCurrency(item.originalPrice!)}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={item.stock <= 0}
              onClick={() => onAddToBag(item)}
              aria-label={t.card.addAria(localized.name)}
              title={item.stock > 0 ? t.card.addShort : t.card.outShort}
              className={`h-8 sm:h-9 rounded-full flex items-center justify-center gap-1.5 active:scale-[0.96] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                item.stock > 0
                  ? 'w-8 sm:w-auto sm:px-3.5'
                  : 'px-2.5 sm:px-3'
              } ${palette.cta}`}
            >
              {item.stock > 0 ? (
                <>
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline text-[10px] font-semibold ltr:uppercase ltr:tracking-[0.16em]">
                    {t.card.addShort}
                  </span>
                </>
              ) : (
                <span className="text-[9.5px] sm:text-[10px] font-semibold ltr:uppercase ltr:tracking-[0.14em]">
                  {t.card.outShort}
                </span>
              )}
            </button>
          </div>
        </>
      )}
    </article>
  );
}
