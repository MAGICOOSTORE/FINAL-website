import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  LANGUAGE_OPTIONS,
  getTranslations,
  type Language,
} from '../utils/i18n';

interface LanguageSwitcherProps {
  lang: Language;
  variant?: 'light' | 'crimson' | 'forest' | 'slate' | 'bronze';
  onChange: (lang: Language) => void;
}

export function LanguageSwitcher({
  lang,
  variant = 'light',
  onChange,
}: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const t = getTranslations(lang);
  const isCrimson = variant === 'crimson';
  const isForest = variant === 'forest';
  const isSlate = variant === 'slate';
  const isBronze = variant === 'bronze';

  const currentOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === lang) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`${t.languageGroupLabel}: ${currentOption.nativeLabel}`}
        className={`min-h-[40px] px-3 py-1.5 border text-xs font-medium inline-flex items-center gap-2 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
          isCrimson
            ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/20 text-[#261114] hover:bg-[#EFEAD8] hover:border-[#4A1C21]/40'
            : isForest
              ? 'rounded-xl bg-[#FAF8F4] border-[#183630]/20 text-[#112622] hover:bg-[#E3DAC9]/70 hover:border-[#183630]/40'
              : isSlate
                ? 'rounded-xl bg-[#FAF7F0] border-[#263B4A]/20 text-[#1B2B36] hover:bg-[#EAE1D0]/70 hover:border-[#985527]/45'
                : isBronze
                  ? 'rounded-xl bg-[#FAF6EE] border-[#2F2219]/20 text-[#241B15] hover:bg-[#EAE0D0]/75 hover:border-[#9E7B42]/50'
                  : 'rounded-xl bg-[#FAF6EE] border-[#2F2219]/20 text-[#241B15] hover:bg-[#EAE0D0]/75 hover:border-[#9E7B42]/50'
        }`}
      >
        <Globe
          className={`w-3.5 h-3.5 shrink-0 ${
            isCrimson
              ? 'text-[#4A1C21]'
              : isForest
                ? 'text-[#183630]'
                : isSlate
                  ? 'text-[#263B4A]'
                  : isBronze
                    ? 'text-[#2F2219]'
                    : 'text-[#2F2219]'
          }`}
          aria-hidden="true"
        />
        <span>
          {currentOption.code === 'ar'
            ? currentOption.nativeLabel
            : currentOption.shortLabel}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-150 ${
            isCrimson
              ? 'text-[#4A1C21]'
              : isForest
                ? 'text-[#183630]'
                : isSlate
                  ? 'text-[#263B4A]'
                  : isBronze
                    ? 'text-[#2F2219]'
                    : 'text-[#2F2219]'
          } ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={t.languageGroupLabel}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute end-0 mt-1.5 z-40 min-w-[156px] p-1.5 border shadow-lg flex flex-col gap-0.5 ${
              isCrimson
                ? 'rounded-xl bg-[#FBF9F3] border-[#4A1C21]/20 shadow-[#4A1C21]/10'
                : isForest
                  ? 'rounded-2xl bg-[#FAF8F4] border-[#183630]/20 shadow-[#183630]/10'
                  : isSlate
                    ? 'rounded-2xl bg-[#FAF7F0] border-[#263B4A]/20 shadow-[#263B4A]/10'
                    : isBronze
                      ? 'rounded-2xl bg-[#FAF6EE] border-[#2F2219]/20 shadow-[#2F2219]/10'
                      : 'rounded-2xl bg-[#FAF6EE] border-[#2F2219]/20 shadow-[#2F2219]/10'
            }`}
          >
            {LANGUAGE_OPTIONS.map((option) => {
              const active = option.code === lang;
              return (
                <button
                  key={option.code}
                  type="button"
                  role="option"
                  lang={option.code}
                  aria-selected={active}
                  onClick={() => {
                    onChange(option.code);
                    setOpen(false);
                  }}
                  className={`min-h-[40px] w-full px-3 py-2 text-xs flex items-center justify-between gap-3 transition-colors whitespace-nowrap cursor-pointer ${
                    isCrimson ? 'rounded-lg' : 'rounded-xl'
                  } ${
                    active
                      ? isCrimson
                        ? 'bg-[#4A1C21] text-[#F7F3E9] font-medium'
                        : isForest
                          ? 'bg-[#183630] text-[#F2EDE3] font-medium'
                          : isSlate
                            ? 'bg-[#263B4A] text-[#F4EFE4] font-medium'
                            : isBronze
                              ? 'bg-[#2F2219] text-[#F5EFE6] font-medium'
                              : 'bg-[#2F2219] text-[#F5EFE6] font-medium'
                      : isCrimson
                        ? 'text-[#5E4948] hover:bg-[#EFEAD8] hover:text-[#4A1C21]'
                        : isForest
                          ? 'text-[#3B524C] hover:bg-[#E3DAC9]/70 hover:text-[#183630]'
                          : isSlate
                            ? 'text-[#3B5160] hover:bg-[#EAE1D0]/70 hover:text-[#263B4A]'
                            : isBronze
                              ? 'text-[#59483B] hover:bg-[#EAE0D0]/75 hover:text-[#2F2219]'
                              : 'text-[#59483B] hover:bg-[#EAE0D0]/75 hover:text-[#2F2219]'
                  }`}
                >
                  <span>{option.nativeLabel}</span>
                  {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
