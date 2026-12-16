import { useEffect, useState } from 'react';
import { Gem, Watch } from 'lucide-react';
import type {
  AccessoryItem,
  StoreCollection,
  SvgProductVariant,
} from '../types/store';
import {
  isImgbbPageUrl,
  PRODUCT_IMAGE_PLACEHOLDER,
  warnImageLoadFailure,
} from '../utils/catalogApi';

interface ProductVisualProps {
  item: AccessoryItem;
  className?: string;
  priority?: boolean;
  fit?: 'cover' | 'contain';
}

function ArchitecturalProductSvg({
  variant,
  division,
}: {
  variant?: SvgProductVariant;
  division: StoreCollection;
}) {
  const bgTone =
    division === 'men'
      ? 'bg-gradient-to-br from-[#F2EDE3] via-[#EBE3D4] to-[#E3DAC9]'
      : division === 'pochettes'
        ? 'bg-gradient-to-br from-[#F4EFE4] via-[#EFE7D8] to-[#EAE1D0]'
        : division === 'packs'
          ? 'bg-gradient-to-br from-[#F4EEE4] via-[#EDE3D4] to-[#E6D9C5]'
          : 'bg-gradient-to-br from-[#F4EFE2] via-[#EFEAD8] to-[#E5DBC6]';

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden ${bgTone}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-8 bottom-3 h-3 rounded-full bg-zinc-900/8 blur-md"
      />
      {variant === 'cuff' && (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="titaniumGrad" x1="40" y1="40" x2="200" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#52525B" />
              <stop offset="45%" stopColor="#D4D4D8" />
              <stop offset="100%" stopColor="#27272A" />
            </linearGradient>
          </defs>
          <path
            d="M56 112 C40 82, 62 46, 118 44 C174 42, 200 76, 186 108 C178 124, 160 130, 148 126"
            stroke="url(#titaniumGrad)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M64 110 C50 84, 70 54, 118 52 C164 50, 188 78, 178 104"
            stroke="#F4F4F5"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}

      {variant === 'cardholder' && (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="46" y="42" width="148" height="96" rx="10" fill="#18181B" />
          <rect x="52" y="48" width="136" height="84" rx="7" stroke="#3F3F46" strokeWidth="1.2" strokeDasharray="3 3" />
          <path d="M46 72 H194" stroke="#27272A" strokeWidth="2.5" />
          <path d="M46 94 H194" stroke="#27272A" strokeWidth="2.5" />
          <path d="M46 116 H194" stroke="#27272A" strokeWidth="2.5" />
          <rect x="64" y="34" width="112" height="12" rx="3" fill="#52525B" />
          <text x="120" y="128" textAnchor="middle" fill="#71717A" fontSize="8" letterSpacing="3">
            MAGICOO
          </text>
        </svg>
      )}

      {variant === 'signet-ring' && (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="silverRing" x1="70" y1="30" x2="170" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E4E4E7" />
              <stop offset="50%" stopColor="#71717A" />
              <stop offset="100%" stopColor="#D4D4D8" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="96" rx="46" ry="42" stroke="url(#silverRing)" strokeWidth="18" />
          <polygon points="94,48 146,48 154,72 86,72" fill="#E4E4E7" stroke="#52525B" strokeWidth="1.5" />
          <polygon points="100,53 140,53 145,67 95,67" fill="#A1A1AA" />
        </svg>
      )}

      {variant === 'paracord' && (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="92" rx="64" ry="42" stroke="#27272A" strokeWidth="14" />
          <ellipse cx="120" cy="92" rx="64" ry="42" stroke="#52525B" strokeWidth="4" strokeDasharray="8 6" />
          <rect x="102" y="124" width="36" height="18" rx="4" fill="#A1A1AA" stroke="#3F3F46" strokeWidth="1.5" />
          <circle cx="111" cy="133" r="2.5" fill="#18181B" />
          <circle cx="129" cy="133" r="2.5" fill="#18181B" />
        </svg>
      )}

      {variant === 'silk-scarf' && (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="silkGrad" x1="40" y1="30" x2="200" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5F0E6" />
              <stop offset="55%" stopColor="#E6D7C3" />
              <stop offset="100%" stopColor="#D6C3AA" />
            </linearGradient>
          </defs>
          <path
            d="M48 44 C92 34, 152 38, 192 52 L176 138 C132 128, 86 144, 54 128 Z"
            fill="url(#silkGrad)"
            stroke="#B69E82"
            strokeWidth="1.5"
          />
          <path
            d="M64 56 C102 48, 144 52, 178 62 L166 124 C130 116, 94 128, 66 116 Z"
            stroke="#78716C"
            strokeWidth="1"
            strokeOpacity="0.4"
          />
          <path d="M88 76 C115 72, 138 92, 154 88" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}

      {variant === 'cat-eye' && (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <path
            d="M36 72 C52 66, 88 68, 108 82 C114 86, 126 86, 132 82 C152 68, 188 66, 204 72 L196 106 C188 122, 152 122, 140 104 C132 92, 108 92, 100 104 C88 122, 52 122, 44 106 Z"
            fill="#451A03"
            fillOpacity="0.88"
            stroke="#78350F"
            strokeWidth="4"
          />
          <path d="M52 78 C68 74, 86 76, 98 86 C100 104, 72 114, 54 102 Z" fill="#1C1917" fillOpacity="0.72" />
          <path d="M188 78 C172 74, 154 76, 142 86 C140 104, 168 114, 186 102 Z" fill="#1C1917" fillOpacity="0.72" />
          <path d="M110 85 H130" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}

      {variant === 'hairpin' && (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="brassPin" x1="50" y1="40" x2="190" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#CA8A04" />
              <stop offset="100%" stopColor="#854D0E" />
            </linearGradient>
          </defs>
          <path
            d="M74 134 L126 56 C134 44, 150 48, 146 64 L106 140"
            stroke="url(#brassPin)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="144" cy="52" r="14" stroke="url(#brassPin)" strokeWidth="5" />
        </svg>
      )}

      {variant === 'chain-bracelet' && (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="goldHerringbone" x1="40" y1="50" x2="200" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="50%" stopColor="#CA8A04" />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="92" rx="66" ry="38" stroke="url(#goldHerringbone)" strokeWidth="10" />
          <ellipse cx="120" cy="92" rx="66" ry="38" stroke="#713F12" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="3 4" />
          <rect x="176" y="84" width="16" height="16" rx="3" fill="#EAB308" stroke="#854D0E" strokeWidth="1.5" />
        </svg>
      )}

      {!variant && (
        <div className="flex flex-col items-center gap-2 text-zinc-400">
          {division === 'men' ? <Watch className="w-10 h-10 stroke-[1.5]" /> : <Gem className="w-10 h-10 stroke-[1.5]" />}
          <span className="text-xs font-medium tracking-wide text-zinc-500">
            Studio Specimen
          </span>
        </div>
      )}
    </div>
  );
}

export function ProductVisual({
  item,
  className = '',
  priority = false,
  fit,
  fallbackLabel = 'Studio Specimen',
}: ProductVisualProps & { fallbackLabel?: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const [placeholderFailed, setPlaceholderFailed] = useState(false);

  const trimmedImageUrl = item.imageUrl?.trim();
  const isViewerPage = trimmedImageUrl ? isImgbbPageUrl(trimmedImageUrl) : false;

  useEffect(() => {
    setImgFailed(false);
    setPlaceholderFailed(false);
    if (trimmedImageUrl && isViewerPage) {
      warnImageLoadFailure(
        trimmedImageUrl,
        'ibb.co page URL is not a direct image URL, falling back to MAGICOO placeholder'
      );
    }
  }, [trimmedImageUrl, isViewerPage]);

  const resolvedFit =
    fit ??
    (item.division === 'pochettes' ||
    item.category === 'Eyewear' ||
    (item.galleryImages && item.galleryImages.length > 0)
      ? 'contain'
      : 'cover');

  const imgWellBg =
    item.division === 'women'
      ? 'bg-[#EFEAD8]'
      : item.division === 'men'
        ? 'bg-[#EAE2D3]'
        : item.division === 'pochettes'
          ? 'bg-[#EAE1D0]'
          : item.division === 'packs'
            ? 'bg-[#ECE3D5]'
            : 'bg-zinc-50';

  if (trimmedImageUrl && !isViewerPage && !imgFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${imgWellBg} ${className}`}>
        <img
          src={trimmedImageUrl}
          alt={item.name}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => {
            warnImageLoadFailure(trimmedImageUrl);
            setImgFailed(true);
          }}
          className={`w-full h-full ${
            resolvedFit === 'contain'
              ? 'object-contain object-center'
              : 'object-cover object-center'
          }`}
        />
      </div>
    );
  }

  if (!item.svgVariant && !placeholderFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${imgWellBg} ${className}`}>
        <img
          src={PRODUCT_IMAGE_PLACEHOLDER}
          alt={item.name || fallbackLabel}
          onError={() => setPlaceholderFailed(true)}
          className="w-full h-full object-contain object-center"
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <ArchitecturalProductSvg variant={item.svgVariant} division={item.division} />
      {!item.svgVariant && (
        <span className="sr-only">{fallbackLabel}</span>
      )}
    </div>
  );
}
