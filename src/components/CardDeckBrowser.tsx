import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Plus } from 'lucide-react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import type { AccessoryItem } from '../types/store';
import { getTranslations, localizeItem, type Language } from '../utils/i18n';
import { formatCurrency, nextCardIndex } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface CardDeckBrowserProps {
  items: AccessoryItem[];
  lang: Language;
  onInspect: (item: AccessoryItem) => void;
  onAddToBag: (item: AccessoryItem) => void;
}

export function CardDeckBrowser({
  items,
  lang,
  onInspect,
  onAddToBag,
}: CardDeckBrowserProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const t = getTranslations(lang);

  useEffect(() => {
    setActiveIndex(0);
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  const safeIndex = ((activeIndex % items.length) + items.length) % items.length;
  const currentItem = items[safeIndex];
  const localizedCurrent = localizeItem(currentItem, lang);
  const nextItem =
    items.length > 1 ? items[nextCardIndex(safeIndex, items.length, 'next')] : null;

  const stepDeck = (dir: 'next' | 'prev') => {
    setDirection(dir === 'next' ? 1 : -1);
    setActiveIndex((prev) => nextCardIndex(prev, items.length, dir));
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (items.length <= 1) return;
    if (info.offset.x < -55 || info.velocity.x < -300) {
      stepDeck('next');
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      stepDeck('prev');
    }
  };

  return (
    <div className="flex flex-col items-center gap-3.5 md:gap-5 py-1">
      {/* Stacked Card Deck Stage */}
      <div className="relative w-full max-w-md md:max-w-lg">
        {/* Background stacked card hint */}
        {nextItem && (
          <div
            aria-hidden="true"
            className="absolute inset-x-4 top-2.5 -bottom-2 rounded-3xl bg-zinc-200/75 border border-zinc-300/60 scale-[0.96] origin-bottom pointer-events-none"
          />
        )}

        <AnimatePresence mode="wait" custom={direction}>
          <motion.article
            key={currentItem.id}
            custom={direction}
            drag={items.length > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.22}
            onDragEnd={handleDragEnd}
            initial={{ opacity: 0, x: direction * 36, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: direction * -36, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden touch-pan-y select-none"
          >
            {/* Visual Container */}
            <button
              type="button"
              onClick={() => onInspect(currentItem)}
              aria-label={t.card.inspectAria(localizedCurrent.name)}
              className="block w-full aspect-[16/10] sm:aspect-[4/3] bg-zinc-100 overflow-hidden text-start focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-700 cursor-pointer"
            >
              <ProductVisual
                item={localizedCurrent}
                fallbackLabel={t.card.specimenFallback}
                priority
              />
            </button>

            {/* Card Content */}
            <div className="p-4 md:p-6 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
                <div className="flex items-center gap-2 min-w-0 truncate">
                  <span className="font-medium text-zinc-700">
                    {localizedCurrent.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{localizedCurrent.editionLabel}</span>
                </div>
                <span dir="ltr" className="font-mono tabular-nums text-zinc-400 shrink-0">
                  {currentItem.sku}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg md:text-2xl font-semibold text-zinc-950 tracking-tight leading-snug">
                  {localizedCurrent.name}
                </h3>
                <span
                  dir="ltr"
                  className="text-base md:text-lg font-semibold text-zinc-950 tabular-nums shrink-0"
                >
                  {formatCurrency(currentItem.price)}
                </span>
              </div>

              <p className="text-xs md:text-sm text-zinc-600 line-clamp-2 leading-relaxed">
                {localizedCurrent.description}
              </p>

              <div className="pt-1 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onInspect(currentItem)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 text-xs font-medium flex items-center justify-center gap-2 hover:bg-zinc-50 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                >
                  <Eye className="w-4 h-4" />
                  <span>{t.card.details}</span>
                </button>
                <button
                  type="button"
                  disabled={currentItem.stock <= 0}
                  onClick={() => onAddToBag(currentItem)}
                  className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-950 text-white text-xs font-medium flex items-center justify-center gap-2 hover:bg-zinc-800 active:scale-[0.98] disabled:bg-zinc-300 disabled:text-zinc-500 transition-all whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {currentItem.stock > 0 ? t.card.addToBag : t.card.soldOut}
                  </span>
                </button>
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      {/* Deck Navigation Bar */}
      <div className="w-full max-w-md md:max-w-lg flex items-center justify-between gap-3 px-1">
        <button
          type="button"
          onClick={() => stepDeck('prev')}
          disabled={items.length <= 1}
          aria-label={t.card.prevAria}
          className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-zinc-200 bg-white text-zinc-900 flex items-center justify-center gap-1.5 text-xs font-medium hover:bg-zinc-50 active:scale-[0.97] disabled:opacity-40 transition-all whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.card.prev}</span>
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <span
            dir="ltr"
            className="text-xs font-mono tabular-nums text-zinc-600 whitespace-nowrap shrink-0"
          >
            {String(safeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
          <div className="flex items-center gap-1" aria-label={t.card.deckPositionAria}>
            {items.map((entry, idx) => {
              const locName = localizeItem(entry, lang).name;
              return (
                <button
                  key={entry.id}
                  type="button"
                  aria-label={t.card.showPieceAria(idx + 1, locName)}
                  onClick={() => {
                    setDirection(idx >= safeIndex ? 1 : -1);
                    setActiveIndex(idx);
                  }}
                  className="min-h-[28px] min-w-[14px] flex items-center justify-center"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-200 ${
                      idx === safeIndex ? 'w-4 bg-zinc-950' : 'w-1.5 bg-zinc-300'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => stepDeck('next')}
          disabled={items.length <= 1}
          aria-label={t.card.nextAria}
          className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-zinc-200 bg-white text-zinc-900 flex items-center justify-center gap-1.5 text-xs font-medium hover:bg-zinc-50 active:scale-[0.97] disabled:opacity-40 transition-all whitespace-nowrap shrink-0"
        >
          <span>{t.card.next}</span>
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}
