import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCheck,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
} from 'lucide-react';
import type { AccessoryItem, StoreDivision } from '../types/store';
import { getTranslations, localizeItem, type Language } from '../utils/i18n';
import {
  isImgbbPageUrl,
  PRODUCT_IMAGE_PLACEHOLDER,
  warnImageLoadFailure,
} from '../utils/catalogApi';
import { formatCurrency } from '../utils/storeLogic';

interface NotificationEntry {
  id: string;
  tag: string;
  time: string;
  title: string;
  description: string;
  icon: 'privilege' | 'release' | 'delivery';
  featuredItemId?: string;
  division?: StoreDivision;
}

interface NotificationsPageProps {
  lang: Language;
  theme?: 'neutral' | 'men' | 'women' | 'pochettes' | 'packs';
  isWomenTheme?: boolean;
  unreadCount: number;
  backLabel: string;
  allItems: AccessoryItem[];
  onMarkAllRead: () => void;
  onClose: () => void;
  onInspectItem: (item: AccessoryItem) => void;
  onNavigateDivision: (division: StoreDivision) => void;
}

const COPY: Record<
  Language,
  {
    kicker: string;
    heading: string;
    subtitle: string;
    markRead: string;
    allCaughtUp: string;
    unreadBadge: (n: number) => string;
    explorePiece: string;
    browseMen: string;
    browseWomen: string;
    entries: NotificationEntry[];
  }
> = {
  en: {
    kicker: 'Atelier Dispatches & Offers',
    heading: 'Atelier Privileges',
    subtitle:
      'Seasonal privilege pricing, single-piece releases, and complimentary delivery notices curated for your visit.',
    markRead: 'Mark all as read',
    allCaughtUp: 'All caught up',
    unreadBadge: (n) => `${n} unread`,
    explorePiece: 'Inspect Piece',
    browseMen: 'Explore Men Accessories',
    browseWomen: 'Explore Women Articles',
    entries: [
      {
        id: 'seasonal-privilege',
        tag: 'Seasonal Privilege',
        time: 'Now',
        title: 'Curated Atelier Eyewear Now Live',
        description:
          'Single-piece polarized eyewear editions are ready to explore with direct atelier checkout.',
        icon: 'privilege',
        division: 'men',
      },
      {
        id: 'new-release',
        tag: 'New Atelier Release',
        time: 'Today',
        title: 'Kuro Minimalist Aviator & Eyewear Collection Live',
        description:
          'Curated single-piece editions are available now in the Men Accessories isolated catalog.',
        icon: 'release',
        featuredItemId: 'men-eyewear-01',
      },
      {
        id: 'complimentary-delivery',
        tag: 'Atelier Policy',
        time: 'Active',
        title: 'Complimentary Insured Courier Delivery',
        description:
          'All orders qualify for complimentary insured delivery across Morocco with Cash on Delivery.',
        icon: 'delivery',
        division: 'men',
      },
    ],
  },
  fr: {
    kicker: 'Communiqués de l’Atelier',
    heading: 'Privilèges Atelier',
    subtitle:
      'Tarifs privilèges saisonniers, éditions limitées en pièce unique et avis de livraison offerte.',
    markRead: 'Tout marquer comme lu',
    allCaughtUp: 'Tout est lu',
    unreadBadge: (n) => `${n} non lu${n > 1 ? 's' : ''}`,
    explorePiece: 'Voir la pièce',
    browseMen: 'Accessoires Homme',
    browseWomen: 'Articles Femme',
    entries: [
      {
        id: 'seasonal-privilege',
        tag: 'Privilège Saison',
        time: 'Maintenant',
        title: 'Sélection Lunettes Atelier Disponible',
        description:
          'Les éditions solaires polarisées en pièce unique sont prêtes à être découvertes dans le catalogue.',
        icon: 'privilege',
        division: 'men',
      },
      {
        id: 'new-release',
        tag: 'Nouvelle Édition',
        time: 'Aujourd’hui',
        title: 'Aviateur Minimaliste Kuro & Collection Lunettes',
        description:
          'Des éditions pièce unique sélectionnées sont disponibles dès maintenant dans le catalogue Homme.',
        icon: 'release',
        featuredItemId: 'men-eyewear-01',
      },
      {
        id: 'complimentary-delivery',
        tag: 'Service Atelier',
        time: 'Actif',
        title: 'Livraison assurée offerte sur toute commande',
        description:
          'Profitez de la livraison gratuite partout au Maroc sur toutes vos commandes avec paiement à la réception.',
        icon: 'delivery',
        division: 'men',
      },
    ],
  },
  ar: {
    kicker: 'إشعارات وامتيازات الأتيليه',
    heading: 'امتيازات الأتيليه',
    subtitle:
      'عروض الأسعار الموسمية، الإصدارات الجديدة من القطع الفردية، وتحديثات التوصيل المجاني.',
    markRead: 'تحديد الكل كمقروء',
    allCaughtUp: 'تمت قراءة الكل',
    unreadBadge: (n) => `${n} غير مقروء`,
    explorePiece: 'معاينة القطعة',
    browseMen: 'إكسسوارات الرجال',
    browseWomen: 'مقتنيات النساء',
    entries: [
      {
        id: 'seasonal-privilege',
        tag: 'امتياز موسمي',
        time: 'الآن',
        title: 'تشكيلة نظارات الأتيليه متاحة الآن',
        description:
          'إصدارات النظارات الشمسية المستقطبة بقطعة فردية جاهزة للاستكشاف والطلب المباشر.',
        icon: 'privilege',
        division: 'men',
      },
      {
        id: 'new-release',
        tag: 'إصدار جديد',
        time: 'اليوم',
        title: 'تشكيلة نظارات أفياتور كورو المينيمالية',
        description:
          'قطع فردية منتقاة متاحة الآن في كتالوج إكسسوارات الرجال.',
        icon: 'release',
        featuredItemId: 'men-eyewear-01',
      },
      {
        id: 'complimentary-delivery',
        tag: 'سياسة التوصيل',
        time: 'مفعل',
        title: 'توصيل مؤمّن مجاني على جميع الطلبات',
        description:
          'استمتع بالتوصيل المجاني لجميع المدن المغربية على كافة الطلبات مع خدمة الدفع عند الاستلام.',
        icon: 'delivery',
        division: 'men',
      },
    ],
  },
};

export function NotificationsPage({
  lang,
  theme,
  isWomenTheme = false,
  unreadCount,
  backLabel,
  allItems,
  onMarkAllRead,
  onClose,
  onInspectItem,
  onNavigateDivision,
}: NotificationsPageProps) {
  const isWomen = theme === 'women' || (!theme && isWomenTheme);
  const isMen = theme === 'men';
  const isPochettes = theme === 'pochettes';
  const isPacks = theme === 'packs';
  const copy = COPY[lang] ?? COPY.fr;
  const t = getTranslations(lang);

  const renderIcon = (type: NotificationEntry['icon']) => {
    if (type === 'privilege') {
      return <Tag className="w-5 h-5" />;
    }
    if (type === 'release') {
      return <Sparkles className="w-5 h-5" />;
    }
    return <Truck className="w-5 h-5" />;
  };

  return (
    <section
      aria-labelledby="privileges-heading"
      className="max-w-4xl mx-auto px-4 md:px-8 pt-6 pb-24 md:py-10"
    >
      {/* Top Bar Back & Mark Read Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 md:mb-8">
        <button
          type="button"
          onClick={onClose}
          className={`inline-flex items-center gap-2 text-xs font-medium min-h-[40px] cursor-pointer transition-colors ${
            isWomen
              ? 'text-[#6E5A58] hover:text-[#4A1C21]'
              : isMen
              ? 'text-[#425B54] hover:text-[#183630]'
              : isPochettes
              ? 'text-[#4D606E] hover:text-[#263B4A]'
              : isPacks
              ? 'text-[#6A5748] hover:text-[#2F2219]'
              : 'text-[#6A5748] hover:text-[#2F2219]'
          }`}
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{backLabel}</span>
        </button>

        {unreadCount > 0 ? (
          <button
            type="button"
            onClick={onMarkAllRead}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              isWomen
                ? 'bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                : isMen
                ? 'bg-[#183630] text-[#F2EDE3] hover:bg-[#102621]'
                : isPochettes
                ? 'bg-[#263B4A] text-[#F4EFE4] hover:bg-[#1D2F3C]'
                : isPacks
                ? 'bg-[#2F2219] text-[#F5EFE6] hover:bg-[#231912]'
                : 'bg-[#2F2219] text-[#F5EFE6] hover:bg-[#231912]'
            }`}
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>{copy.markRead}</span>
          </button>
        ) : (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
              isWomen
                ? 'bg-[#FBF9F3] text-[#6E5A58] border border-[#4A1C21]/18'
                : isMen
                ? 'bg-[#FAF8F4] text-[#425B54] border border-[#183630]/18'
                : isPochettes
                ? 'bg-[#FAF7F0] text-[#4D606E] border border-[#263B4A]/18'
                : isPacks
                ? 'bg-[#FAF6EE] text-[#6A5748] border border-[#2F2219]/18'
                : 'bg-[#FAF6EE] text-[#6A5748] border border-[#2F2219]/18'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{copy.allCaughtUp}</span>
          </span>
        )}
      </div>

      {/* Page Heading */}
      <div
        className={`pb-6 mb-6 border-b ${
          isWomen
            ? 'border-[#4A1C21]/15'
            : isMen
            ? 'border-[#183630]/15'
            : isPochettes
            ? 'border-[#263B4A]/15'
            : 'border-[#2F2219]/15'
        }`}
      >
        <div className="flex items-center gap-2.5 mb-2">
          <Bell
            className={`w-4 h-4 ${
              isWomen
                ? 'text-[#4A1C21]'
                : isMen
                ? 'text-[#183630]'
                : isPochettes
                ? 'text-[#985527]'
                : 'text-[#9E7B42]'
            }`}
          />
          <p
            className={`text-xs font-semibold uppercase tracking-[0.14em] ${
              isWomen
                ? 'text-[#6E5A58]'
                : isMen
                ? 'text-[#425B54]'
                : isPochettes
                ? 'text-[#4D606E]'
                : 'text-[#6A5748]'
            }`}
          >
            {copy.kicker}
          </p>
          {unreadCount > 0 && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                isWomen
                  ? 'bg-[#4A1C21] text-[#F7F3E9]'
                  : isMen
                  ? 'bg-[#183630] text-[#E5C690]'
                  : isPochettes
                  ? 'bg-[#263B4A] text-[#E8BE8F]'
                  : 'bg-[#2F2219] text-[#E5C690]'
              }`}
            >
              {copy.unreadBadge(unreadCount)}
            </span>
          )}
        </div>

        <h1
          id="privileges-heading"
          className={`text-3xl md:text-4xl font-semibold ${
            isWomen
              ? 'font-women-display text-[#261114] ltr:tracking-[0.06em] ltr:uppercase'
              : isMen
              ? 'font-display text-[#112622] tracking-tight'
              : isPochettes
              ? 'font-display text-[#1B2B36] tracking-tight'
              : 'font-women-display text-[#241B15] ltr:tracking-[0.06em] ltr:uppercase'
          }`}
        >
          {copy.heading}
        </h1>
        <p
          className={`mt-2 text-sm leading-relaxed max-w-2xl ${
            isWomen
              ? 'text-[#5E4948]'
              : isMen
              ? 'text-[#324943]'
              : isPochettes
              ? 'text-[#3B5160]'
              : 'text-[#4B3A2E]'
          }`}
        >
          {copy.subtitle}
        </p>
      </div>

      {/* Full-page Notification Feed */}
      <div className="space-y-4">
        {copy.entries.map((entry) => {
          const featuredItem = entry.featuredItemId
            ? allItems.find((item) => item.id === entry.featuredItemId) ?? allItems[0]
            : undefined;
          const localizedFeatured = featuredItem
            ? localizeItem(featuredItem, lang)
            : null;

          return (
            <article
              key={entry.id}
              className={`rounded-3xl border p-5 md:p-6 transition-all ${
                isWomen
                  ? 'bg-[#FBF9F3] border-[#4A1C21]/18 text-[#261114]'
                  : isMen
                  ? 'bg-[#FAF8F4] border-[#183630]/18 text-[#112622]'
                  : isPochettes
                  ? 'bg-[#FAF7F0] border-[#263B4A]/18 text-[#1B2B36]'
                  : isPacks
                  ? 'bg-[#FAF6EE] border-[#2F2219]/18 text-[#241B15]'
                  : 'bg-[#FAF6EE] border-[#2F2219]/18 text-[#241B15]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div
                  className={`w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center ${
                    isWomen
                      ? 'bg-[#F4EFE2] text-[#4A1C21] border border-[#4A1C21]/18'
                      : isMen
                      ? 'bg-[#E3DAC9]/70 text-[#183630] border border-[#183630]/18'
                      : isPochettes
                      ? 'bg-[#EAE1D0]/75 text-[#263B4A] border border-[#985527]/25'
                      : isPacks
                      ? 'bg-[#EAE0D0]/75 text-[#2F2219] border border-[#9E7B42]/30'
                      : 'bg-[#EAE0D0]/75 text-[#2F2219] border border-[#9E7B42]/30'
                  }`}
                >
                  {renderIcon(entry.icon)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isWomen
                          ? 'text-[#4A1C21]'
                          : isMen
                          ? 'text-[#183630]'
                          : isPochettes
                          ? 'text-[#985527]'
                          : isPacks
                          ? 'text-[#9E7B42]'
                          : 'text-[#9E7B42]'
                      }`}
                    >
                      {entry.tag}
                    </span>
                    <span
                      className={`text-xs ${
                        isWomen
                          ? 'text-[#6E5A58]'
                          : isMen
                          ? 'text-[#425B54]'
                          : isPochettes
                          ? 'text-[#4D606E]'
                          : isPacks
                          ? 'text-[#6A5748]'
                          : 'text-[#6A5748]'
                      }`}
                    >
                      {entry.time}
                    </span>
                  </div>

                  <h2 className="text-base md:text-lg font-semibold leading-snug mb-1.5">
                    {entry.title}
                  </h2>
                  <p
                    className={`text-sm leading-relaxed ${
                      isWomen
                        ? 'text-[#5E4948]'
                        : isMen
                        ? 'text-[#324943]'
                        : isPochettes
                        ? 'text-[#3B5160]'
                        : isPacks
                        ? 'text-[#4B3A2E]'
                        : 'text-[#4B3A2E]'
                    }`}
                  >
                    {entry.description}
                  </p>

                  {featuredItem && localizedFeatured && (
                    <div
                      className={`mt-4 pt-4 border-t flex flex-wrap items-center justify-between gap-4 ${
                        isWomen
                          ? 'border-[#4A1C21]/12'
                          : isMen
                          ? 'border-[#183630]/12'
                          : isPochettes
                          ? 'border-[#263B4A]/12'
                          : isPacks
                          ? 'border-[#2F2219]/12'
                          : 'border-[#2F2219]/12'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={(() => {
                            const trimmed = featuredItem.imageUrl?.trim();
                            if (!trimmed) return PRODUCT_IMAGE_PLACEHOLDER;
                            if (isImgbbPageUrl(trimmed)) {
                              warnImageLoadFailure(
                                trimmed,
                                'ibb.co page URL is not a direct image URL'
                              );
                              return PRODUCT_IMAGE_PLACEHOLDER;
                            }
                            return trimmed;
                          })()}
                          alt={localizedFeatured.name}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const target = e.currentTarget;
                            if (!target.dataset.triedFallback) {
                              if (featuredItem.imageUrl) {
                                warnImageLoadFailure(featuredItem.imageUrl);
                              }
                              target.dataset.triedFallback = 'true';
                              target.src = PRODUCT_IMAGE_PLACEHOLDER;
                            }
                          }}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 bg-zinc-200"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">
                            {localizedFeatured.name}
                          </p>
                          <p
                            className={`text-xs ${
                              isWomen
                                ? 'text-[#4A1C21]'
                                : isMen
                                ? 'text-[#183630]'
                                : isPochettes
                                ? 'text-[#263B4A]'
                                : isPacks
                                ? 'text-[#2F2219]'
                                : 'text-[#2F2219]'
                            }`}
                          >
                            {formatCurrency(featuredItem.price)}
                            {featuredItem.originalPrice && (
                              <span className="ms-2 line-through opacity-50">
                                {formatCurrency(featuredItem.originalPrice)}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onInspectItem(featuredItem)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                          isWomen
                            ? 'bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                            : isMen
                            ? 'bg-[#183630] text-[#F2EDE3] hover:bg-[#102621]'
                            : isPochettes
                            ? 'bg-[#263B4A] text-[#F4EFE4] hover:bg-[#1D2F3C]'
                            : isPacks
                            ? 'bg-[#2F2219] text-[#F5EFE6] hover:bg-[#231912]'
                            : 'bg-[#2F2219] text-[#F5EFE6] hover:bg-[#231912]'
                        }`}
                      >
                        <span>{copy.explorePiece}</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </button>
                    </div>
                  )}

                  {entry.division && (
                    <div className="mt-4 pt-4 border-t border-inherit/20 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigateDivision('men')}
                        className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                          isMen
                            ? 'bg-[#183630] text-[#E5C690] hover:bg-[#102621]'
                            : isWomen
                            ? 'border border-[#4A1C21]/25 text-[#4A1C21] hover:bg-[#EFEAD8]'
                            : isPochettes
                            ? 'border border-[#263B4A]/25 text-[#263B4A] hover:bg-[#EAE1D0]'
                            : isPacks
                            ? 'border border-[#2F2219]/25 text-[#2F2219] hover:bg-[#EAE0D0]'
                            : 'bg-[#183630] text-[#E5C690] hover:bg-[#102621]'
                        }`}
                      >
                        {copy.browseMen}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateDivision('women')}
                        className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]"
                      >
                        {copy.browseWomen}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom Back CTA */}
      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={onClose}
          className={`px-6 py-3 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
            isWomen
              ? 'border-[#4A1C21]/25 text-[#5E4948] hover:text-[#4A1C21] hover:bg-[#EFEAD8]'
              : isMen
              ? 'border-[#183630]/25 text-[#324943] hover:text-[#183630] hover:bg-[#E3DAC9]'
              : isPochettes
              ? 'border-[#263B4A]/25 text-[#3B5160] hover:text-[#263B4A] hover:bg-[#EAE1D0]'
              : isPacks
              ? 'border-[#2F2219]/25 text-[#4B3A2E] hover:text-[#2F2219] hover:bg-[#EAE0D0]'
              : 'border-[#2F2219]/25 text-[#4B3A2E] hover:text-[#2F2219] hover:bg-[#EAE0D0]'
          }`}
        >
          {t.bag.continueBrowsing}
        </button>
      </div>
    </section>
  );
}
