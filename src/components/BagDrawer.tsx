import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Droplets,
  ExternalLink,
  MessageCircle,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type {
  CartEntry,
  CheckoutCustomer,
  OrderAddonId,
  OrderRecord,
} from '../types/store';
import {
  getDivisionLabel,
  getTranslations,
  localizeItem,
  type Language,
} from '../utils/i18n';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  computeCartSummary,
  createLocalOrderRecord,
  CUSTOM_PACK_SIZE,
  formatCurrency,
  formatCustomPackTitle,
  formatOrderLineForWhatsApp,
  FREE_SHIPPING_THRESHOLD,
  isCustomPackEntry,
  ORDER_ADDONS,
  resolveSelectedOrderAddons,
  validateOrderInput,
  WHATSAPP_ORDER_DISPLAY,
} from '../utils/storeLogic';
import { PRODUCT_IMAGE_PLACEHOLDER } from '../utils/catalogApi';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProductVisual } from './ProductVisual';

interface BagDrawerProps {
  entries: CartEntry[];
  lang: Language;
  theme?: 'neutral' | 'men' | 'women' | 'pochettes' | 'packs';
  isWomenTheme?: boolean;
  backLabel?: string;
  selectedAddonIds?: OrderAddonId[];
  onToggleAddon?: (addonId: OrderAddonId) => void;
  onChangeLanguage: (lang: Language) => void;
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onOrderComplete: (order: OrderRecord) => void;
}

const INITIAL_CUSTOMER: CheckoutCustomer = {
  fullName: '',
  phone: '',
  address: '',
  city: '',
};

function CleaningClothIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 7c2.5-1.5 5.5 1.5 8 0s5.5 1.5 8 0v10c-2.5 1.5-5.5-1.5-8 0s-5.5-1.5-8 0V7Z" />
      <path d="M12 7v10" />
    </svg>
  );
}

export function BagDrawer({
  entries,
  lang,
  theme,
  isWomenTheme = false,
  backLabel,
  selectedAddonIds = [],
  onToggleAddon,
  onChangeLanguage,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onOrderComplete,
}: BagDrawerProps) {
  const isWomen = theme === 'women' || (!theme && isWomenTheme);
  const isMen = theme === 'men';
  const isPochettes = theme === 'pochettes';
  const isPacks = theme === 'packs';
  const [customer, setCustomer] = useState<CheckoutCustomer>(INITIAL_CUSTOMER);
  const [fieldErrorKeys, setFieldErrorKeys] = useState<
    Array<keyof CheckoutCustomer>
  >([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [whatsAppUrl, setWhatsAppUrl] = useState<string>('');
  const [whatsappSent, setWhatsappSent] = useState(false);
  const [draftOrderNumber, setDraftOrderNumber] = useState(
    () => `MG-${Math.floor(1000 + Math.random() * 9000)}`
  );

  const t = getTranslations(lang);
  const summary = computeCartSummary(
    entries,
    FREE_SHIPPING_THRESHOLD,
    selectedAddonIds
  );
  const selectedAddons = resolveSelectedOrderAddons(selectedAddonIds);
  const validationState = validateOrderInput(customer);
  const localizedNamesMap: Record<string, string> = {};
  for (const addon of ORDER_ADDONS) {
    localizedNamesMap[addon.id] = t.bag.addons.items[addon.id];
  }
  for (const entry of entries) {
    if (isCustomPackEntry(entry) && entry.item.packItems?.length) {
      const memberNames = entry.item.packItems.map((member) => {
        const localizedMember = t.items[member.id]?.name ?? member.name;
        localizedNamesMap[member.id] = localizedMember;
        return localizedMember;
      });
      localizedNamesMap[entry.item.id] = formatCustomPackTitle(
        memberNames,
        t.packTabs.customPackPrefix
      );
    } else {
      localizedNamesMap[entry.item.id] = localizeItem(entry.item, lang).name;
    }
  }
  const pendingOrder = createLocalOrderRecord(
    customer,
    entries,
    draftOrderNumber,
    selectedAddonIds
  );
  const pendingWhatsAppUrl = buildWhatsAppOrderUrl(
    buildWhatsAppOrderMessage(pendingOrder, localizedNamesMap)
  );
  const directOrderDraftMessage = [
    'MAGICOO STORE — Order',
    '',
    ...entries.flatMap(({ item, quantity }) =>
      formatOrderLineForWhatsApp(
        {
          id: item.id,
          sku: item.sku,
          name: item.name,
          unitPrice: item.price,
          quantity,
          isCustomPack: item.isCustomPack,
          packItems: item.packItems,
        },
        localizedNamesMap
      )
    ),
    ...(selectedAddons.length > 0
      ? [
          '',
          'Options:',
          ...selectedAddons.flatMap((addon) => [
            `• ${t.bag.addons.items[addon.id]} (+${formatCurrency(addon.price)})`,
            ...t.bag.addons.includedItems.map((itemLabel) => `   - ${itemLabel}`),
          ]),
        ]
      : []),
    '',
    `Total: ${formatCurrency(summary.total)}`,
    ...(customer.fullName.trim() ? [`Name: ${customer.fullName.trim()}`] : []),
    ...(customer.phone.trim() ? [`Phone: ${customer.phone.trim()}`] : []),
    ...(customer.address.trim() || customer.city.trim()
      ? [
          `Address: ${[customer.address.trim(), customer.city.trim()]
            .filter(Boolean)
            .join(', ')}`,
        ]
      : []),
  ].join('\n');
  const directWhatsAppUrl = buildWhatsAppOrderUrl(directOrderDraftMessage);

  useEffect(() => {
    if (entries.length > 0 && confirmedOrder) {
      setConfirmedOrder(null);
      setWhatsAppUrl('');
      setWhatsappSent(false);
    }
  }, [entries.length, confirmedOrder]);

  const finalizeOrder = (markSent: boolean) => {
    setFieldErrorKeys([]);
    setConfirmedOrder(pendingOrder);
    setWhatsAppUrl(pendingWhatsAppUrl);
    setWhatsappSent(markSent);
    setCustomer(INITIAL_CUSTOMER);
    setDraftOrderNumber(`MG-${Math.floor(1000 + Math.random() * 9000)}`);
    onOrderComplete(pendingOrder);
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validationState.valid) {
      setFieldErrorKeys(
        Object.keys(validationState.errors) as Array<keyof CheckoutCustomer>
      );
      return;
    }

    finalizeOrder(false);
  };

  const primaryText = isWomen
    ? 'text-[#261114]'
    : isMen
    ? 'text-[#112622]'
    : isPochettes
    ? 'text-[#1B2B36]'
    : isPacks
    ? 'text-[#241B15]'
    : 'text-[#241B15]';
  const secondaryText = isWomen
    ? 'text-[#6E5A58]'
    : isMen
    ? 'text-[#425B54]'
    : isPochettes
    ? 'text-[#4D606E]'
    : isPacks
    ? 'text-[#6A5748]'
    : 'text-[#6A5748]';
  const bodyText = isWomen
    ? 'text-[#5E4948]'
    : isMen
    ? 'text-[#324943]'
    : isPochettes
    ? 'text-[#3B5160]'
    : isPacks
    ? 'text-[#4B3A2E]'
    : 'text-[#4B3A2E]';
  const borderClass = isWomen
    ? 'border-[#4A1C21]/15'
    : isMen
    ? 'border-[#183630]/15'
    : isPochettes
    ? 'border-[#263B4A]/15'
    : isPacks
    ? 'border-[#2F2219]/15'
    : 'border-[#2F2219]/15';
  const cardSurface = isWomen
    ? 'rounded-lg bg-[#FBF9F3] border border-[#4A1C21]/18'
    : isMen
    ? 'rounded-2xl bg-[#FAF8F4] border border-[#183630]/18'
    : isPochettes
    ? 'rounded-2xl bg-[#FAF7F0] border border-[#263B4A]/18'
    : isPacks
    ? 'rounded-2xl bg-[#FAF6EE] border border-[#2F2219]/18'
    : 'rounded-2xl bg-[#FAF6EE] border border-[#2F2219]/18';
  const inputClass = `w-full h-11 px-3.5 border text-sm focus:outline-none ${
    isWomen
      ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/20 text-[#261114] placeholder:text-[#8A7976] focus:border-[#4A1C21]'
      : isMen
      ? 'rounded-xl bg-[#FAF8F4] border-[#183630]/20 text-[#112622] placeholder:text-[#6B7F79] focus:border-[#183630]'
      : isPochettes
      ? 'rounded-xl bg-[#FAF7F0] border-[#263B4A]/20 text-[#1B2B36] placeholder:text-[#6B7E8C] focus:border-[#985527]'
      : isPacks
      ? 'rounded-xl bg-[#FAF6EE] border-[#2F2219]/20 text-[#241B15] placeholder:text-[#847264] focus:border-[#9E7B42]'
      : 'rounded-xl bg-[#FAF6EE] border-[#2F2219]/20 text-[#241B15] placeholder:text-[#847264] focus:border-[#9E7B42]'
  }`;
  const errorTextClass = isWomen
    ? 'text-xs text-[#991B1B] mt-1'
    : 'text-xs text-red-700 mt-1';

  return (
    <section
      aria-labelledby="bag-heading"
      className="max-w-6xl mx-auto px-4 md:px-8 pt-3.5 pb-24 md:py-10"
    >
      {/* Top Page Utility Bar (hidden on sub-pages) */}
      <div
        aria-hidden="true"
        className={`hidden items-center justify-between gap-3 pb-4 border-b ${borderClass}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={backLabel ?? t.nav.backToCollections}
          title={backLabel ?? t.nav.backToCollections}
          className={`hidden w-10 h-10 border items-center justify-center transition-colors cursor-pointer ${
            isWomen
              ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/20 text-[#4A1C21] hover:bg-[#EFEAD8]'
              : isMen
              ? 'rounded-xl bg-[#FAF8F4] border-[#183630]/20 text-[#183630] hover:bg-[#E3DAC9]'
              : isPochettes
              ? 'rounded-xl bg-[#FAF7F0] border-[#263B4A]/20 text-[#263B4A] hover:bg-[#EAE1D0]'
              : isPacks
              ? 'rounded-xl bg-[#FAF6EE] border-[#2F2219]/20 text-[#2F2219] hover:bg-[#EAE0D0]'
              : 'rounded-xl bg-[#FAF6EE] border-[#2F2219]/20 text-[#2F2219] hover:bg-[#EAE0D0]'
          }`}
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        </button>

        <LanguageSwitcher
          lang={lang}
          variant={isWomen ? 'crimson' : isMen ? 'forest' : isPochettes ? 'slate' : 'bronze'}
          onChange={onChangeLanguage}
        />
      </div>

      {/* Page Heading */}
      <div className="pt-5 pb-6 flex flex-wrap items-baseline justify-between gap-3">
        <h1
          id="bag-heading"
          className={`text-3xl md:text-4xl font-semibold ${
            isWomen
              ? 'font-women-display text-[#261114] ltr:tracking-[0.06em] ltr:uppercase'
              : isMen
              ? 'font-display text-[#112622] tracking-tight'
              : isPochettes
              ? 'font-display text-[#1B2B36] tracking-tight'
              : isPacks
              ? 'font-women-display text-[#241B15] ltr:tracking-[0.06em] ltr:uppercase'
              : 'font-women-display text-[#241B15] ltr:tracking-[0.06em] ltr:uppercase'
          }`}
        >
          {confirmedOrder ? t.bag.confirmedTitle : t.bag.title}
        </h1>
        {!confirmedOrder && (
          <p className={`text-xs font-medium tabular-nums ${secondaryText}`}>
            {t.bag.pieceCount(summary.totalQuantity)}
          </p>
        )}
      </div>

      {/* Main Content */}
      {confirmedOrder ? (
        <div className={`max-w-xl mx-auto p-6 md:p-8 space-y-5 ${cardSurface}`}>
          <div
            className={`rounded-xl border p-4 flex items-center gap-3 ${
              isWomen
                ? 'bg-[#EFEAD8] border-[#4A1C21]/18'
                : isMen
                ? 'bg-[#E3DAC9]/70 border-[#183630]/18'
                : isPochettes
                ? 'bg-[#EAE1D0]/75 border-[#263B4A]/18'
                : isPacks
                ? 'bg-[#EAE0D0]/75 border-[#2F2219]/18'
                : 'bg-[#EAE0D0]/75 border-[#2F2219]/18'
            }`}
          >
            <CheckCircle2
              className={`w-5 h-5 shrink-0 ${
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
            />
            <div>
              <p className={`text-sm font-semibold ${primaryText}`}>
                {t.bag.orderConfirmedBanner(confirmedOrder.orderNumber)}
              </p>
              {!whatsappSent && (
                <p className={`text-xs mt-0.5 ${bodyText}`}>
                  {t.bag.orderConfirmedStatus}
                </p>
              )}
            </div>
          </div>

          <div className={`space-y-1.5 text-xs ${bodyText}`}>
            <p className={`font-medium ${primaryText}`}>
              {t.bag.deliveryRecipient}
            </p>
            <p>{confirmedOrder.customer.fullName}</p>
            <p dir="ltr" className="text-start">
              {confirmedOrder.customer.phone}
            </p>
            <p>
              {confirmedOrder.customer.address}, {confirmedOrder.customer.city}
            </p>
          </div>

          <div className={`border-t pt-3 space-y-2.5 ${borderClass}`}>
            {confirmedOrder.items.map((line) => {
              const isPackLine = Boolean(line.isCustomPack && line.packItems?.length);
              const localizedName =
                isPackLine && line.packItems
                  ? formatCustomPackTitle(
                      line.packItems.map(
                        (member) => t.items[member.id]?.name ?? member.name
                      ),
                      t.packTabs.customPackPrefix
                    )
                  : t.items[line.id]?.name ?? line.name;
              return (
                <div
                  key={line.id}
                  className="flex items-start justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className={`font-medium ${primaryText}`}>
                      {localizedName} × {line.quantity}
                    </p>
                    <p className={secondaryText}>
                      {isPackLine
                        ? t.packTabs.packBadgeLabel(
                            line.packItems?.length ?? CUSTOM_PACK_SIZE
                          )
                        : getDivisionLabel(line.division, lang)}{' '}
                      · <span dir="ltr">{line.sku}</span>
                    </p>
                    {isPackLine && line.packItems && (
                      <ul className={`mt-1 space-y-0.5 text-[11px] ${bodyText}`}>
                        {line.packItems.map((member) => (
                          <li key={member.id}>
                            — {t.items[member.id]?.name ?? member.name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <span
                    dir="ltr"
                    className={`font-mono tabular-nums font-medium shrink-0 ${primaryText}`}
                  >
                    {formatCurrency(line.unitPrice * line.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          {confirmedOrder.addons && confirmedOrder.addons.length > 0 && (
            <div className={`border-t pt-3 space-y-1.5 text-xs ${borderClass}`}>
              {confirmedOrder.addons.map((addon) => (
                <div key={addon.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`font-medium ${primaryText}`}>
                      {t.bag.addons.items[addon.id]}
                    </span>
                    <span
                      dir="ltr"
                      className={`font-mono tabular-nums font-medium shrink-0 ${primaryText}`}
                    >
                      +{formatCurrency(addon.price)}
                    </span>
                  </div>
                  <p className={`text-[11px] ${secondaryText}`}>
                    {t.bag.addons.includedItems.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div
            className={`border-t pt-3 flex items-center justify-between text-sm font-semibold ${borderClass} ${primaryText}`}
          >
            <span>{t.bag.totalCod}</span>
            <span dir="ltr" className="font-mono tabular-nums">
              {formatCurrency(confirmedOrder.total)}
            </span>
          </div>

          {whatsappSent ? (
            <div
              role="status"
              className={`rounded-xl border p-4 text-center space-y-1 ${
                isWomen
                  ? 'bg-[#EFEAD8]/70 border-[#4A1C21]/18'
                  : isMen
                  ? 'bg-[#E3DAC9]/65 border-[#183630]/18'
                  : isPochettes
                  ? 'bg-[#EAE1D0]/70 border-[#263B4A]/18'
                  : 'bg-[#EAE0D0]/70 border-[#2F2219]/18'
              }`}
            >
              <p className={`text-sm font-semibold ${primaryText}`}>
                {t.bag.supportContactSoonTitle}
              </p>
              <p className={`text-xs leading-relaxed ${bodyText}`}>
                {t.bag.supportContactSoon}
              </p>
            </div>
          ) : (
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setWhatsappSent(true)}
              className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-[#1F7A4C] hover:bg-[#18623D] text-white text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 transition-colors shadow-xs"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.bag.sendWhatsappCta}</span>
              </span>
              <span
                dir="ltr"
                className="inline-flex items-center gap-1.5 shrink-0 font-mono text-[11px] sm:text-xs opacity-90"
              >
                <span>{WHATSAPP_ORDER_DISPLAY}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-85" />
              </span>
            </a>
          )}

          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setWhatsAppUrl('');
              setWhatsappSent(false);
              onClose();
            }}
            className={`w-full h-12 text-sm font-medium transition-colors cursor-pointer ${
              isWomen
                ? 'rounded-lg bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                : isMen
                ? 'rounded-xl bg-[#183630] text-[#F2EDE3] border border-[#E5C690]/35 hover:bg-[#102621]'
                : isPochettes
                ? 'rounded-xl bg-[#263B4A] text-[#F4EFE4] border border-[#C78A54]/45 hover:bg-[#1D2F3C]'
                : isPacks
                ? 'rounded-xl bg-[#2F2219] text-[#F5EFE6] border border-[#E5C690]/45 hover:bg-[#231912]'
                : 'rounded-xl bg-[#2F2219] text-[#F5EFE6] border border-[#E5C690]/45 hover:bg-[#231912]'
            }`}
          >
            {t.bag.continueBrowsing}
          </button>
        </div>
      ) : entries.length === 0 ? (
        <div className={`max-w-lg mx-auto py-14 px-6 text-center space-y-4 ${cardSurface}`}>
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto ${
              isWomen
                ? 'bg-[#EFEAD8] border border-[#4A1C21]/18 text-[#4A1C21]'
                : isMen
                ? 'bg-[#E3DAC9]/70 border border-[#183630]/18 text-[#183630]'
                : isPochettes
                ? 'bg-[#EAE1D0]/75 border border-[#263B4A]/18 text-[#263B4A]'
                : isPacks
                ? 'bg-[#EAE0D0]/75 border border-[#2F2219]/18 text-[#2F2219]'
                : 'bg-[#EAE0D0]/75 border border-[#2F2219]/18 text-[#2F2219]'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
          </div>
          <p className={`text-base font-medium ${primaryText}`}>
            {t.bag.emptyTitle}
          </p>
          <p className={`text-xs max-w-xs mx-auto ${secondaryText}`}>
            {t.bag.emptySubtitle}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`min-h-[44px] px-6 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                isWomen
                  ? 'rounded-lg bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                  : isMen
                  ? 'rounded-xl bg-[#183630] text-[#F2EDE3] border border-[#E5C690]/35 hover:bg-[#102621]'
                  : isPochettes
                  ? 'rounded-xl bg-[#263B4A] text-[#F4EFE4] border border-[#C78A54]/45 hover:bg-[#1D2F3C]'
                  : isPacks
                  ? 'rounded-xl bg-[#2F2219] text-[#F5EFE6] border border-[#E5C690]/45 hover:bg-[#231912]'
                  : 'rounded-xl bg-[#2F2219] text-[#F5EFE6] border border-[#E5C690]/45 hover:bg-[#231912]'
              }`}
            >
              {t.bag.continueBrowsing}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Shipping Progress & Itemized List */}
          <div className="lg:col-span-7 space-y-4">
            <div
              className={`rounded-xl px-4 py-3 text-xs ${
                isWomen
                  ? 'bg-[#EFEAD8] border border-[#4A1C21]/18 text-[#5E4948]'
                  : isMen
                  ? 'bg-[#E3DAC9]/70 border border-[#183630]/18 text-[#324943]'
                  : isPochettes
                  ? 'bg-[#EAE1D0]/75 border border-[#263B4A]/18 text-[#3B5160]'
                  : isPacks
                  ? 'bg-[#EAE0D0]/75 border border-[#2F2219]/18 text-[#4B3A2E]'
                  : 'bg-[#EAE0D0]/75 border border-[#2F2219]/18 text-[#4B3A2E]'
              }`}
            >
              {summary.amountUntilFreeShipping === 0 ? (
                <span className={`font-medium ${primaryText}`}>
                  {t.bag.freeDeliveryUnlocked}
                </span>
              ) : (
                <span>
                  {t.bag.addMoreForFreeDelivery(
                    formatCurrency(summary.amountUntilFreeShipping)
                  )}
                </span>
              )}
            </div>

            <div className={`px-4 md:px-5 ${cardSurface}`}>
              <ul
                className={`divide-y ${
                  isWomen
                    ? 'divide-[#4A1C21]/12'
                    : isMen
                    ? 'divide-[#183630]/12'
                    : isPochettes
                    ? 'divide-[#263B4A]/12'
                    : isPacks
                    ? 'divide-[#2F2219]/12'
                    : 'divide-[#2F2219]/12'
                }`}
              >
                {entries.map((entry) => {
                  const { item, quantity } = entry;
                  const localized = localizeItem(item, lang);
                  const isPack = Boolean(
                    isCustomPackEntry(entry) &&
                      item.packItems &&
                      item.packItems.length > 0
                  );
                  const displayTitle = localizedNamesMap[item.id] ?? localized.name;
                  const hasOriginalSavings =
                    typeof item.originalPrice === 'number' &&
                    item.originalPrice > item.price;

                  return (
                    <li
                      key={item.id}
                      data-testid={isPack ? 'cart-pack-line' : `cart-item-${item.id}`}
                      className="py-4 flex gap-4"
                    >
                      <div
                        className={`w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 ${
                          isWomen
                            ? 'bg-[#EFEAD8]'
                            : isMen
                            ? 'bg-[#EAE2D3]'
                            : isPochettes
                            ? 'bg-[#EAE1D0]'
                            : isPacks
                            ? 'bg-[#ECE3D5]'
                            : 'bg-[#ECE3D5]'
                        }`}
                      >
                        {isPack && item.packItems ? (() => {
                          const totalMembers = item.packItems.length;
                          const maxTiles = totalMembers >= 4 ? 4 : Math.max(1, totalMembers);
                          const visibleMembers = item.packItems.slice(0, maxTiles);
                          const extraCount = totalMembers - visibleMembers.length;
                          const gridClass =
                            totalMembers <= 1
                              ? 'grid-cols-1 grid-rows-1'
                              : totalMembers === 2
                              ? 'grid-cols-2 grid-rows-1'
                              : 'grid-cols-2 grid-rows-2';
                          return (
                            <div
                              className={`w-full h-full grid ${gridClass} gap-0.5 bg-[#2F2219]/15`}
                            >
                              {visibleMembers.map((member, idx) => (
                                <div
                                  key={member.id}
                                  className={`relative overflow-hidden bg-[#ECE3D5] ${
                                    totalMembers === 3 && idx === 0 ? 'row-span-2' : ''
                                  }`}
                                >
                                  <img
                                    src={
                                      member.imageUrl?.trim() ||
                                      PRODUCT_IMAGE_PLACEHOLDER
                                    }
                                    alt={t.items[member.id]?.name ?? member.name}
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      const img = e.currentTarget;
                                      if (!img.dataset.triedFallback) {
                                        img.dataset.triedFallback = 'true';
                                        img.src = PRODUCT_IMAGE_PLACEHOLDER;
                                      }
                                    }}
                                    className="w-full h-full object-cover object-center"
                                  />
                                  {extraCount > 0 && idx === visibleMembers.length - 1 && (
                                    <span
                                      aria-hidden="true"
                                      className="absolute inset-0 bg-[#2F2219]/65 text-[#F5EFE6] text-xs font-mono font-semibold tabular-nums flex items-center justify-center"
                                    >
                                      +{extraCount}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          );
                        })() : (
                          <ProductVisual
                            item={localized}
                            fallbackLabel={t.card.specimenFallback}
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-sm md:text-base font-semibold ${
                              isPack ? 'leading-snug line-clamp-2' : 'truncate'
                            } ${primaryText}`}
                          >
                            {displayTitle}
                          </p>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={t.bag.removeAria(displayTitle)}
                            data-testid={
                              isPack ? 'remove-pack-btn' : `remove-item-${item.id}`
                            }
                            className={`min-h-[36px] min-w-[36px] -mt-1 -me-1 shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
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
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className={`text-xs ${secondaryText}`}>
                          {isPack
                            ? t.packTabs.packBadgeLabel(
                                item.packItems?.length ?? CUSTOM_PACK_SIZE
                              )
                            : getDivisionLabel(item.division, lang)}
                        </p>

                        {isPack && item.packItems && (
                          <ul
                            className={`mt-1.5 space-y-0.5 text-[11px] leading-snug ${bodyText}`}
                          >
                            {item.packItems.map((member) => (
                              <li key={member.id} className="truncate">
                                • {t.items[member.id]?.name ?? member.name}
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div
                            className={`inline-flex items-center border rounded-lg ${borderClass}`}
                          >
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              aria-label={t.bag.decreaseQtyAria(displayTitle)}
                              className={`min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer ${
                                isWomen
                                  ? 'text-[#4A1C21] hover:bg-[#EFEAD8]'
                                  : isMen
                                  ? 'text-[#183630] hover:bg-[#E3DAC9]/75'
                                  : isPochettes
                                  ? 'text-[#263B4A] hover:bg-[#EAE1D0]/75'
                                  : isPacks
                                  ? 'text-[#2F2219] hover:bg-[#EAE0D0]/75'
                                  : 'text-[#2F2219] hover:bg-[#EAE0D0]/75'
                              }`}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span
                              dir="ltr"
                              className={`px-2.5 text-xs font-mono tabular-nums ${primaryText}`}
                            >
                              {quantity}
                            </span>
                            <button
                              type="button"
                              disabled={quantity >= item.stock}
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              aria-label={t.bag.increaseQtyAria(displayTitle)}
                              className={`min-h-[36px] min-w-[36px] flex items-center justify-center disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed ${
                                isWomen
                                  ? 'text-[#4A1C21] hover:bg-[#EFEAD8]'
                                  : isMen
                                  ? 'text-[#183630] hover:bg-[#E3DAC9]/75'
                                  : isPochettes
                                  ? 'text-[#263B4A] hover:bg-[#EAE1D0]/75'
                                  : isPacks
                                  ? 'text-[#2F2219] hover:bg-[#EAE0D0]/75'
                                  : 'text-[#2F2219] hover:bg-[#EAE0D0]/75'
                              }`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-baseline gap-2" dir="ltr">
                            {hasOriginalSavings && item.originalPrice && (
                              <span
                                className={`text-[11px] font-mono line-through tabular-nums opacity-65 ${secondaryText}`}
                              >
                                {formatCurrency(item.originalPrice * quantity)}
                              </span>
                            )}
                            <span
                              className={`text-sm font-semibold tabular-nums ${primaryText}`}
                            >
                              {formatCurrency(item.price * quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right Column: Summary & Checkout Form */}
          <div className={`lg:col-span-5 p-5 md:p-6 space-y-5 ${cardSurface}`}>
            {/* Optional Pack Nettoyage (+20 DHS bundle) */}
            {onToggleAddon && (
              <div
                role="group"
                aria-labelledby="order-addons-heading"
                className="space-y-2.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p
                    id="order-addons-heading"
                    className={`text-xs font-semibold ${primaryText}`}
                  >
                    {t.bag.addons.heading}
                  </p>
                  <span className={`text-[11px] font-medium tabular-nums ${secondaryText}`}>
                    {t.bag.addons.optionalNote}
                  </span>
                </div>

                <div>
                  {ORDER_ADDONS.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    const activeClasses = isWomen
                      ? 'border-[#4A1C21] bg-[#4A1C21]/7 text-[#261114] ring-1 ring-[#4A1C21]/15'
                      : isMen
                      ? 'border-[#183630] bg-[#183630]/8 text-[#112622] ring-1 ring-[#183630]/15'
                      : isPochettes
                      ? 'border-[#263B4A] bg-[#263B4A]/8 text-[#1B2B36] ring-1 ring-[#263B4A]/15'
                      : 'border-[#2F2219] bg-[#2F2219]/7 text-[#241B15] ring-1 ring-[#2F2219]/15';
                    const idleClasses = isWomen
                      ? 'border-[#4A1C21]/15 bg-[#F4EFE2]/45 hover:border-[#4A1C21]/35 text-[#4E3B3A]'
                      : isMen
                      ? 'border-[#183630]/15 bg-[#F2EDE3]/50 hover:border-[#183630]/35 text-[#324943]'
                      : isPochettes
                      ? 'border-[#263B4A]/15 bg-[#F4EFE4]/50 hover:border-[#263B4A]/35 text-[#3B5160]'
                      : 'border-[#2F2219]/15 bg-[#F4EEE4]/55 hover:border-[#2F2219]/35 text-[#4B3A2E]';
                    const checkboxChecked = isWomen
                      ? 'bg-[#4A1C21] border-[#4A1C21] text-[#F7F3E9]'
                      : isMen
                      ? 'bg-[#183630] border-[#183630] text-[#E5C690]'
                      : isPochettes
                      ? 'bg-[#263B4A] border-[#263B4A] text-[#F4EFE4]'
                      : 'bg-[#2F2219] border-[#2F2219] text-[#E5C690]';
                    const checkboxIdle = isWomen
                      ? 'border-[#4A1C21]/35 bg-[#FBF9F3]'
                      : isMen
                      ? 'border-[#183630]/35 bg-[#FAF8F4]'
                      : isPochettes
                      ? 'border-[#263B4A]/35 bg-[#FAF7F0]'
                      : 'border-[#2F2219]/35 bg-[#FAF6EE]';

                    const includedIcons = [CleaningClothIcon, Droplets, Package];

                    return (
                      <button
                        key={addon.id}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        data-testid={`addon-option-${addon.id}`}
                        onClick={() => onToggleAddon(addon.id)}
                        className={`w-full min-h-[48px] px-3.5 py-3 border transition-all flex flex-col gap-2 text-start cursor-pointer active:scale-[0.99] ${
                          isWomen ? 'rounded-lg' : 'rounded-xl'
                        } ${checked ? activeClasses : idleClasses}`}
                      >
                        <div className="w-full flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2.5 min-w-0">
                            <span
                              aria-hidden="true"
                              className={`w-4 h-4 rounded-[5px] border flex items-center justify-center shrink-0 transition-colors ${
                                checked ? checkboxChecked : checkboxIdle
                              }`}
                            >
                              {checked && <Check className="w-3 h-3 stroke-[2.8]" />}
                            </span>
                            <span className="text-xs font-semibold truncate">
                              {t.bag.addons.items[addon.id]}
                            </span>
                          </span>
                          <span
                            dir="ltr"
                            className={`shrink-0 font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                              checked ? primaryText : secondaryText
                            }`}
                          >
                            +{formatCurrency(addon.price)}
                          </span>
                        </div>

                        <ul
                          className={`ps-6.5 space-y-1 text-[11px] leading-snug ${
                            checked ? primaryText : secondaryText
                          }`}
                        >
                          {t.bag.addons.includedItems.map((itemLabel, idx) => {
                            const ItemIcon = includedIcons[idx] ?? Package;
                            return (
                              <li
                                key={itemLabel}
                                className="flex items-center gap-2"
                              >
                                <ItemIcon
                                  className="w-3 h-3 shrink-0 opacity-75"
                                  aria-hidden="true"
                                />
                                <span>{itemLabel}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div
              className={`space-y-2 text-xs ${
                onToggleAddon ? `border-t pt-4 ${borderClass}` : ''
              }`}
            >
              <div className={`flex justify-between ${bodyText}`}>
                <span>{t.bag.subtotal}</span>
                <span dir="ltr" className="font-mono tabular-nums">
                  {formatCurrency(summary.subtotal)}
                </span>
              </div>
              {summary.addonsTotal > 0 && (
                <div
                  data-testid="summary-addons-row"
                  className={`flex justify-between ${bodyText}`}
                >
                  <span>{t.bag.addons.summaryLabel}</span>
                  <span dir="ltr" className="font-mono tabular-nums">
                    +{formatCurrency(summary.addonsTotal)}
                  </span>
                </div>
              )}
              <div className={`flex justify-between ${bodyText}`}>
                <span>{t.bag.delivery}</span>
                <span
                  dir={summary.shippingFee === 0 ? undefined : 'ltr'}
                  className={
                    summary.shippingFee === 0
                      ? `font-medium ${primaryText}`
                      : 'font-mono tabular-nums'
                  }
                >
                  {summary.shippingFee === 0
                    ? t.bag.free
                    : formatCurrency(summary.shippingFee)}
                </span>
              </div>
              <div
                data-testid="summary-total-row"
                className={`border-t pt-3 flex justify-between text-sm font-semibold ${borderClass} ${primaryText}`}
              >
                <span>{t.bag.totalCod}</span>
                <span dir="ltr" className="font-mono tabular-nums">
                  {formatCurrency(summary.total)}
                </span>
              </div>
            </div>

            <form
              onSubmit={handleCheckoutSubmit}
              noValidate
              className={`space-y-3 pt-4 border-t ${borderClass}`}
            >
              <p className={`text-xs font-semibold ${primaryText}`}>
                {t.bag.checkoutHeading}
              </p>

              <div>
                <label
                  htmlFor="checkout-name"
                  className={`block text-xs mb-1 ${bodyText}`}
                >
                  {t.bag.fullName}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customer.fullName}
                  onChange={(e) =>
                    setCustomer((prev) => ({
                      ...prev,
                      fullName: e.target.value,
                    }))
                  }
                  placeholder={t.bag.fullNamePlaceholder}
                  className={inputClass}
                />
                {fieldErrorKeys.includes('fullName') && (
                  <p className={errorTextClass}>
                    {t.bag.validationErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className={`block text-xs mb-1 ${bodyText}`}
                >
                  {t.bag.phone}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder={t.bag.phonePlaceholder}
                  className={inputClass}
                />
                {fieldErrorKeys.includes('phone') && (
                  <p className={errorTextClass}>
                    {t.bag.validationErrors.phone}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checkout-address"
                    className={`block text-xs mb-1 ${bodyText}`}
                  >
                    {t.bag.address}
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={customer.address}
                    onChange={(e) =>
                      setCustomer((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    placeholder={t.bag.addressPlaceholder}
                    className={inputClass}
                  />
                  {fieldErrorKeys.includes('address') && (
                    <p className={errorTextClass}>
                      {t.bag.validationErrors.address}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className={`block text-xs mb-1 ${bodyText}`}
                  >
                    {t.bag.city}
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={customer.city}
                    onChange={(e) =>
                      setCustomer((prev) => ({ ...prev, city: e.target.value }))
                    }
                    placeholder={t.bag.cityPlaceholder}
                    className={inputClass}
                  />
                  {fieldErrorKeys.includes('city') && (
                    <p className={errorTextClass}>
                      {t.bag.validationErrors.city}
                    </p>
                  )}
                </div>
              </div>

              {submitError && (
                <p
                  role="alert"
                  className={`text-xs font-medium ${
                    isWomen ? 'text-[#991B1B]' : 'text-red-700'
                  }`}
                >
                  {submitError}
                </p>
              )}

              {validationState.valid ? (
                <a
                  href={pendingWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setSubmitError(null);
                    finalizeOrder(true);
                  }}
                  className={`w-full min-h-[50px] px-4 py-2.5 flex items-center justify-between gap-3 active:scale-[0.985] transition-all cursor-pointer shadow-xs ${
                    isWomen
                      ? 'rounded-lg bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                      : isMen
                      ? 'rounded-xl bg-[#183630] text-[#F2EDE3] border border-[#E5C690]/35 hover:bg-[#102621]'
                      : isPochettes
                      ? 'rounded-xl bg-[#263B4A] text-[#F4EFE4] border border-[#C78A54]/45 hover:bg-[#1D2F3C]'
                      : isPacks
                      ? 'rounded-xl bg-[#2F2219] text-[#F5EFE6] border border-[#E5C690]/45 hover:bg-[#231912]'
                      : 'rounded-xl bg-[#2F2219] text-[#F5EFE6] border border-[#E5C690]/45 hover:bg-[#231912]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <MessageCircle className="w-4 h-4 shrink-0 opacity-90" aria-hidden="true" />
                    <span className="text-[11px] sm:text-xs font-semibold ltr:uppercase ltr:tracking-[0.14em] truncate">
                      {t.bag.confirmOrderLabel}
                    </span>
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 ps-3 border-s border-current/20 font-mono text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap"
                  >
                    {formatCurrency(summary.total)}
                  </span>
                </a>
              ) : (
                <button
                  type="submit"
                  className={`w-full min-h-[50px] px-4 py-2.5 flex items-center justify-between gap-3 active:scale-[0.985] transition-all cursor-pointer shadow-xs ${
                    isWomen
                      ? 'rounded-lg bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                      : isMen
                      ? 'rounded-xl bg-[#183630] text-[#F2EDE3] border border-[#E5C690]/35 hover:bg-[#102621]'
                      : isPochettes
                      ? 'rounded-xl bg-[#263B4A] text-[#F4EFE4] border border-[#C78A54]/45 hover:bg-[#1D2F3C]'
                      : isPacks
                      ? 'rounded-xl bg-[#2F2219] text-[#F5EFE6] border border-[#E5C690]/45 hover:bg-[#231912]'
                      : 'rounded-xl bg-[#2F2219] text-[#F5EFE6] border border-[#E5C690]/45 hover:bg-[#231912]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <MessageCircle className="w-4 h-4 shrink-0 opacity-90" aria-hidden="true" />
                    <span className="text-[11px] sm:text-xs font-semibold ltr:uppercase ltr:tracking-[0.14em] truncate">
                      {t.bag.confirmOrderLabel}
                    </span>
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 ps-3 border-s border-current/20 font-mono text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap"
                  >
                    {formatCurrency(summary.total)}
                  </span>
                </button>
              )}

              <div className="pt-1 flex items-center justify-center">
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 text-[11px] font-medium transition-opacity opacity-80 hover:opacity-100 ${secondaryText}`}
                >
                  <span>WhatsApp</span>
                  <span aria-hidden="true">·</span>
                  <span dir="ltr" className="font-mono tabular-nums underline underline-offset-4">
                    {WHATSAPP_ORDER_DISPLAY}
                  </span>
                  <ExternalLink className="w-3 h-3 opacity-75" aria-hidden="true" />
                </a>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
