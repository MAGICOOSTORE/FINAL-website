import { motion } from 'motion/react';
import type { StoreCollection } from '../types/store';
import { getTranslations, type Language } from '../utils/i18n';

interface MobileBottomDockProps {
  activeView: 'gateway' | StoreCollection | 'bag';
  cartCount: number;
  lang: Language;
  theme?: 'neutral' | 'men' | 'women' | 'pochettes' | 'packs';
  isWomenTheme?: boolean;
  onNavigate: (view: 'gateway' | StoreCollection) => void;
  onOpenBag: () => void;
}

interface AtelierIconProps {
  active: boolean;
}

const SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 26,
  mass: 0.85,
};

function AtelierPortalIcon({ active }: AtelierIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[21px] h-[21px] transition-transform duration-300"
    >
      <path
        d="M5.25 19.75V10.5C5.25 6.77 8.27 3.75 12 3.75C15.73 3.75 18.75 6.77 18.75 10.5V19.75"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M3.5 19.75H20.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M12 7.5L14.55 12L12 16.5L9.45 12L12 7.5Z"
        fill="currentColor"
        fillOpacity={active ? 0.24 : 0}
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M7.2 12H9.3M14.7 12H16.8"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

function HorologyOctagonIcon({ active }: AtelierIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[21px] h-[21px] transition-transform duration-300"
    >
      <path
        d="M8.5 4.75H15.5L19.25 8.5V15.5L15.5 19.25H8.5L4.75 15.5V8.5L8.5 4.75Z"
        fill="currentColor"
        fillOpacity={active ? 0.16 : 0}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 2.4H14.8M9.2 21.6H14.8"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M19.25 10.8H20.75V13.2H19.25"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.6 9.8L12 12L15.1 9.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1.05" fill="currentColor" />
    </svg>
  );
}

function BaroquePearlIcon({ active }: AtelierIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[21px] h-[21px] transition-transform duration-300"
    >
      <circle
        cx="12"
        cy="4.2"
        r="1.35"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M12 5.6V7.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M7.2 8.2C5.2 10.6 5.3 14.8 7.8 17.4C9.9 19.6 14.1 19.6 16.2 17.4C18.7 14.8 18.8 10.6 16.8 8.2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <path
        d="M12 7.5C13.65 9.95 14.9 11.75 14.9 13.65C14.9 15.35 13.6 16.65 12 16.65C10.4 16.65 9.1 15.35 9.1 13.65C9.1 11.75 10.35 9.95 12 7.5Z"
        fill="currentColor"
        fillOpacity={active ? 0.28 : 0}
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle
        cx="11.1"
        cy="12.7"
        r="0.7"
        fill="currentColor"
        fillOpacity={active ? 0.9 : 0.55}
      />
    </svg>
  );
}

function AtelierPochetteIcon({ active }: AtelierIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[21px] h-[21px] transition-transform duration-300"
    >
      <path
        d="M8.8 8.5V6.65C8.8 4.85 10.23 3.5 12 3.5C13.77 3.5 15.2 4.85 15.2 6.65V8.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M5.25 8.5H18.75L19.9 19.65C19.98 20.38 19.4 21 18.67 21H5.33C4.6 21 4.02 20.38 4.1 19.65L5.25 8.5Z"
        fill="currentColor"
        fillOpacity={active ? 0.14 : 0}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M5.6 9.3L12 13.55L18.4 9.3"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.82"
      />
      <path
        d="M12 12L13.45 13.55L12 15.1L10.55 13.55L12 12Z"
        fill="currentColor"
        fillOpacity={active ? 0.95 : 0.2}
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhonePochetteNavIcon({ active }: AtelierIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[21px] h-[21px] transition-transform duration-300"
    >
      <path
        d="M9 5.5V4.4C9 3.55 9.7 3 10.6 3H13.4C14.3 3 15 3.55 15 4.4V5.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <rect
        x="7"
        y="5.5"
        width="10"
        height="15.5"
        rx="2"
        fill="currentColor"
        fillOpacity={active ? 0.16 : 0}
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M7 10.25H17"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <rect
        x="10.8"
        y="9.3"
        width="2.4"
        height="2.4"
        rx="0.6"
        fill="currentColor"
        fillOpacity={active ? 0.9 : 0.35}
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

function GiftCoffretNavIcon({ active }: AtelierIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[20px] h-[20px] transition-transform duration-300"
    >
      <rect
        x="4"
        y="9"
        width="16"
        height="11"
        rx="2"
        fill="currentColor"
        fillOpacity={active ? 0.16 : 0}
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M3.2 9H20.8V6.8C20.8 6.14 20.26 5.6 19.6 5.6H4.4C3.74 5.6 3.2 6.14 3.2 6.8V9Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M12 5.6V20"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M12 5.6C10.5 3.6 8.2 3.2 7.5 4.4C7 5.2 8.2 5.6 12 5.6ZM12 5.6C13.5 3.6 15.8 3.2 16.5 4.4C17 5.2 15.8 5.6 12 5.6Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MobileBottomDock({
  activeView,
  cartCount,
  lang,
  theme,
  isWomenTheme = false,
  onNavigate,
  onOpenBag,
}: MobileBottomDockProps) {
  const t = getTranslations(lang);
  const isWomen = theme === 'women' || (!theme && isWomenTheme);
  const isMen = theme === 'men';
  const isPochettes = theme === 'pochettes';
  const isPacks = theme === 'packs';

  const inactiveColor = isWomen
    ? 'text-[#7A6866] hover:text-[#4A1C21]'
    : isMen
    ? 'text-[#5A706A] hover:text-[#183630]'
    : isPochettes
    ? 'text-[#5A6D7A] hover:text-[#263B4A]'
    : isPacks
    ? 'text-[#756252] hover:text-[#2F2219]'
    : 'text-[#756252] hover:text-[#2F2219]';
  const activeColor = isWomen
    ? 'text-[#4A1C21] font-semibold'
    : isMen
    ? 'text-[#183630] font-semibold'
    : isPochettes
    ? 'text-[#263B4A] font-semibold'
    : isPacks
    ? 'text-[#2F2219] font-semibold'
    : 'text-[#2F2219] font-semibold';
  const activeBarColor = isWomen
    ? 'bg-[#4A1C21]'
    : isMen
    ? 'bg-[#183630]'
    : isPochettes
    ? 'bg-[#985527]'
    : isPacks
    ? 'bg-[#2F2219]'
    : 'bg-[#2F2219]';
  const activeFrameClass = isWomen
    ? 'bg-[#4A1C21]/10 ring-1 ring-[#4A1C21]/20 rounded-lg'
    : isMen
    ? 'bg-[#E3DAC9] ring-1 ring-[#183630]/20 rounded-lg'
    : isPochettes
    ? 'bg-[#EAE1D0] ring-1 ring-[#985527]/35 rounded-lg'
    : isPacks
    ? 'bg-[#E8DFD1] ring-1 ring-[#2F2219]/25 rounded-lg'
    : 'bg-[#E8DFD1] ring-1 ring-[#2F2219]/25 rounded-lg';

  return (
    <nav
      aria-label={t.nav.mobileAria}
      className={`md:hidden fixed bottom-0 left-0 right-0 z-40 h-[62px] backdrop-blur-md border-t transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isWomen
          ? 'bg-[#F8F4EA]/95 border-[#4A1C21]/15'
          : isMen
          ? 'bg-[#F6F2EA]/95 border-[#183630]/15'
          : isPochettes
          ? 'bg-[#F8F4EB]/95 border-[#263B4A]/15'
          : isPacks
          ? 'bg-[#F7F1E7]/95 border-[#2F2219]/15'
          : 'bg-[#F7F1E7]/95 border-[#2F2219]/15'
      }`}
    >
      <div className="grid grid-cols-6 h-full max-w-lg mx-auto px-1">
        <motion.button
          type="button"
          onClick={() => onNavigate('gateway')}
          whileTap={{ scale: 0.92 }}
          aria-current={activeView === 'gateway' ? 'page' : undefined}
          className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors duration-300 cursor-pointer ${
            activeView === 'gateway' ? activeColor : inactiveColor
          }`}
        >
          {activeView === 'gateway' && (
            <motion.span
              layoutId="dock-active-bar"
              transition={SPRING_TRANSITION}
              className={`absolute top-0 inset-x-4 h-[2px] rounded-b-full ${activeBarColor}`}
            />
          )}
          <motion.span
            animate={{
              y: activeView === 'gateway' ? -1 : 0,
              scale: activeView === 'gateway' ? 1.05 : 1,
            }}
            transition={SPRING_TRANSITION}
            className="relative w-8 h-7 flex items-center justify-center"
          >
            {activeView === 'gateway' && (
              <motion.span
                layoutId="dock-active-capsule"
                transition={SPRING_TRANSITION}
                className={`absolute inset-0 ${activeFrameClass}`}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <AtelierPortalIcon active={activeView === 'gateway'} />
            </span>
          </motion.span>
          <span className="text-[10.5px] ltr:tracking-[0.02em] leading-none">
            {t.nav.explore}
          </span>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onNavigate('men')}
          whileTap={{ scale: 0.92 }}
          aria-current={activeView === 'men' ? 'page' : undefined}
          className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors duration-300 cursor-pointer ${
            activeView === 'men' ? activeColor : inactiveColor
          }`}
        >
          {activeView === 'men' && (
            <motion.span
              layoutId="dock-active-bar"
              transition={SPRING_TRANSITION}
              className={`absolute top-0 inset-x-4 h-[2px] rounded-b-full ${activeBarColor}`}
            />
          )}
          <motion.span
            animate={{
              y: activeView === 'men' ? -1 : 0,
              scale: activeView === 'men' ? 1.05 : 1,
            }}
            transition={SPRING_TRANSITION}
            className="relative w-8 h-7 flex items-center justify-center"
          >
            {activeView === 'men' && (
              <motion.span
                layoutId="dock-active-capsule"
                transition={SPRING_TRANSITION}
                className={`absolute inset-0 ${activeFrameClass}`}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <HorologyOctagonIcon active={activeView === 'men'} />
            </span>
          </motion.span>
          <span className="text-[10.5px] ltr:tracking-[0.02em] leading-none">
            {t.nav.menShort}
          </span>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onNavigate('women')}
          whileTap={{ scale: 0.92 }}
          aria-current={activeView === 'women' ? 'page' : undefined}
          className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors duration-300 cursor-pointer ${
            activeView === 'women' ? activeColor : inactiveColor
          }`}
        >
          {activeView === 'women' && (
            <motion.span
              layoutId="dock-active-bar"
              transition={SPRING_TRANSITION}
              className={`absolute top-0 inset-x-3 h-[2px] rounded-b-full ${activeBarColor}`}
            />
          )}
          <motion.span
            animate={{
              y: activeView === 'women' ? -1 : 0,
              scale: activeView === 'women' ? 1.05 : 1,
            }}
            transition={SPRING_TRANSITION}
            className="relative w-8 h-7 flex items-center justify-center"
          >
            {activeView === 'women' && (
              <motion.span
                layoutId="dock-active-capsule"
                transition={SPRING_TRANSITION}
                className={`absolute inset-0 ${activeFrameClass}`}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <BaroquePearlIcon active={activeView === 'women'} />
            </span>
          </motion.span>
          <span className="text-[10px] ltr:tracking-[0.02em] leading-none">
            {t.nav.womenShort}
          </span>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onNavigate('pochettes')}
          whileTap={{ scale: 0.92 }}
          aria-current={activeView === 'pochettes' ? 'page' : undefined}
          className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors duration-300 cursor-pointer ${
            activeView === 'pochettes' ? activeColor : inactiveColor
          }`}
        >
          {activeView === 'pochettes' && (
            <motion.span
              layoutId="dock-active-bar"
              transition={SPRING_TRANSITION}
              className={`absolute top-0 inset-x-3 h-[2px] rounded-b-full ${activeBarColor}`}
            />
          )}
          <motion.span
            animate={{
              y: activeView === 'pochettes' ? -1 : 0,
              scale: activeView === 'pochettes' ? 1.05 : 1,
            }}
            transition={SPRING_TRANSITION}
            className="relative w-8 h-7 flex items-center justify-center"
          >
            {activeView === 'pochettes' && (
              <motion.span
                layoutId="dock-active-capsule"
                transition={SPRING_TRANSITION}
                className={`absolute inset-0 ${activeFrameClass}`}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <PhonePochetteNavIcon active={activeView === 'pochettes'} />
            </span>
          </motion.span>
          <span className="text-[9.5px] sm:text-[10px] ltr:tracking-[0.01em] leading-none truncate max-w-full px-0.5">
            {t.nav.pochettesShort}
          </span>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onNavigate('packs')}
          whileTap={{ scale: 0.92 }}
          aria-current={activeView === 'packs' ? 'page' : undefined}
          className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors duration-300 cursor-pointer ${
            activeView === 'packs' ? activeColor : inactiveColor
          }`}
        >
          {activeView === 'packs' && (
            <motion.span
              layoutId="dock-active-bar"
              transition={SPRING_TRANSITION}
              className={`absolute top-0 inset-x-2 h-[2px] rounded-b-full ${activeBarColor}`}
            />
          )}
          <motion.span
            animate={{
              y: activeView === 'packs' ? -1 : 0,
              scale: activeView === 'packs' ? 1.05 : 1,
            }}
            transition={SPRING_TRANSITION}
            className="relative w-8 h-7 flex items-center justify-center"
          >
            {activeView === 'packs' && (
              <motion.span
                layoutId="dock-active-capsule"
                transition={SPRING_TRANSITION}
                className={`absolute inset-0 ${activeFrameClass}`}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <GiftCoffretNavIcon active={activeView === 'packs'} />
            </span>
          </motion.span>
          <span className="text-[9.5px] sm:text-[10px] ltr:tracking-[0.01em] leading-none truncate max-w-full px-0.5">
            {t.nav.packsShort}
          </span>
        </motion.button>

        <motion.button
          type="button"
          onClick={onOpenBag}
          whileTap={{ scale: 0.92 }}
          aria-current={activeView === 'bag' ? 'page' : undefined}
          aria-label={t.nav.openBagAria(cartCount)}
          className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors duration-300 cursor-pointer ${
            activeView === 'bag' ? activeColor : inactiveColor
          }`}
        >
          {activeView === 'bag' && (
            <motion.span
              layoutId="dock-active-bar"
              transition={SPRING_TRANSITION}
              className={`absolute top-0 inset-x-3 h-[2px] rounded-b-full ${activeBarColor}`}
            />
          )}
          <motion.span
            animate={{
              y: activeView === 'bag' ? -1 : 0,
              scale: activeView === 'bag' ? 1.05 : 1,
            }}
            transition={SPRING_TRANSITION}
            className="relative w-8 h-7 flex items-center justify-center"
          >
            {activeView === 'bag' && (
              <motion.span
                layoutId="dock-active-capsule"
                transition={SPRING_TRANSITION}
                className={`absolute inset-0 ${activeFrameClass}`}
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <AtelierPochetteIcon active={activeView === 'bag'} />
            </span>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.65, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                dir="ltr"
                className={`absolute -top-1 -end-1.5 z-20 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-mono tabular-nums flex items-center justify-center shadow-sm ${
                  isWomen
                    ? 'bg-[#4A1C21] text-[#F7F3E9]'
                    : isMen
                    ? 'bg-[#183630] text-[#E5C690]'
                    : isPochettes
                    ? 'bg-[#263B4A] text-[#E8BE8F]'
                    : isPacks
                    ? 'bg-[#2F2219] text-[#E5C690]'
                    : 'bg-[#2F2219] text-[#E5C690]'
                }`}
              >
                {cartCount}
              </motion.span>
            )}
          </motion.span>
          <span className="text-[9.5px] sm:text-[10px] ltr:tracking-[0.01em] leading-none truncate max-w-full px-0.5">
            {t.nav.bag}
          </span>
        </motion.button>
      </div>
    </nav>
  );
}
