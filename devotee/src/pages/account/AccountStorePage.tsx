import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowRight,
  Check,
  MapPin,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import {
  FREE_POSTAGE_ABOVE,
  STORE_PRODUCTS,
  formatINR,
  orderReference,
  type StoreCategory,
} from '@shared/index';
import { resolveCart, useCartStore, type Fulfilment } from '@/store/cartStore';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLocalisedField } from '@/hooks';
import { Badge } from '@/components/ui';
import {
  CATEGORY_ICON,
  CATEGORY_TILE,
  productImageFor,
} from '@/components/account/storeVisuals';
import { HubBanner } from '@/components/account/HubBanner';
import { cn } from '@/lib/cn';

const FILTERS: Array<{ value: StoreCategory | 'all'; key: string }> = [
  { value: 'all', key: 'hub.store.all' },
  { value: 'prasadam', key: 'hub.store.prasadam' },
  { value: 'pooja', key: 'hub.store.poojaItems' },
  { value: 'books', key: 'hub.store.books' },
  { value: 'gifts', key: 'hub.store.gifts' },
];

export default function AccountStorePage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const localised = useLocalisedField();

  const lines = useCartStore((s) => s.lines);
  const fulfilment = useCartStore((s) => s.fulfilment);
  const add = useCartStore((s) => s.add);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const setFulfilment = useCartStore((s) => s.setFulfilment);

  const [filter, setFilter] = useState<StoreCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState<string | null>(null);

  const cart = useMemo(() => resolveCart(lines, fulfilment), [lines, fulfilment]);

  const counts = useMemo(() => {
    const map: Record<StoreCategory | 'all', number> = {
      all: STORE_PRODUCTS.length,
      prasadam: 0,
      pooja: 0,
      books: 0,
      gifts: 0,
    };
    for (const p of STORE_PRODUCTS) map[p.category] += 1;
    return map;
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STORE_PRODUCTS.filter((p) => {
      if (filter !== 'all' && p.category !== filter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.nameTA.toLowerCase().includes(q) ||
        p.blurb.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const quantityOf = (id: string) => lines.find((l) => l.productId === id)?.quantity ?? 0;

  const postageRemaining = Math.max(0, FREE_POSTAGE_ABOVE - cart.subtotal);
  const postageProgress = Math.min(100, Math.round((cart.subtotal / FREE_POSTAGE_ABOVE) * 100));

  async function checkout() {
    setPlacing(true);
    await new Promise((resolve) => setTimeout(resolve, 1400));
    const reference = orderReference();
    clear();
    setPlaced(reference);
    setPlacing(false);
    toast.success(t('hub.store.placed'));
  }

  if (placed) {
    return (
      <div className="space-y-6">
        <HubBanner
          eyebrow={t('hub.nav.store')}
          title={t('hub.store.placed')}
          subtitle={t('hub.store.placedBody')}
          backTo="/account"
          backLabel={t('hub.nav.dashboard')}
        />
        <div className="mx-auto max-w-xl">
          <div className="omg-card p-6 text-center sm:p-8">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
              <Check className="h-6 w-6" aria-hidden />
            </span>
            <h2 className="omg-heading mt-4 text-xl font-bold text-[#0B2F25]">
              {t('hub.store.placed')}
            </h2>
            <p className="mt-2 text-sm text-[#6B645B]">{t('hub.store.placedBody')}</p>
            <p className="mt-5 rounded-2xl border border-[#E6DECB] bg-[#FAF6F0] p-4">
              <span className="block text-xs text-[#6B645B]">{t('hub.store.orderRef')}</span>
              <span className="mt-1 block code text-base font-bold text-[#0B2F25]">{placed}</span>
            </p>
            <button
              type="button"
              onClick={() => setPlaced(null)}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0F3F31] to-[#0B2F25] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-110"
            >
              <RotateCcw className="h-4 w-4 text-[#F0BE60]" aria-hidden />
              {t('hub.store.keepShopping')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------- Store Hero Banner */}
      <HubBanner
        eyebrow={t('hub.nav.store')}
        title={t('hub.store.title')}
        subtitle={t('hub.store.sub')}
        backTo="/account"
        backLabel={t('hub.nav.dashboard')}
        right={
          <div className="flex flex-col items-start gap-2 rounded-2xl border border-[#DFCFAF] bg-white/90 px-4 py-3 text-xs backdrop-blur-sm sm:items-end">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#0B2F25]">
              <Sparkles className="h-3.5 w-3.5 text-[#D99628]" aria-hidden />
              {t('hub.store.postageFree')} · {formatINR(FREE_POSTAGE_ABOVE)}+
            </span>
            <span className="text-[11px] text-[#6B645B]">{t('hub.store.collect')}</span>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DECB] bg-white px-3 py-1 font-semibold text-[#0B2F25]">
            <MapPin className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
            {t('landing.city')}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DECB] bg-white px-3 py-1 font-semibold text-[#0B2F25]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#165B43]" aria-hidden />
            Sanctum Certified · {STORE_PRODUCTS.length} items
          </span>
        </div>
      </HubBanner>

      {/* ----------------------------------------- Category Tabs + Search Toolbar */}
      <div className="omg-card flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar mask-fade-r flex gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
          {FILTERS.map((item) => {
            const active = filter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={active}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                  active
                    ? 'bg-gradient-to-r from-[#0F3F31] to-[#0B2F25] text-white shadow-sm'
                    : 'border border-[#E6DECB] bg-[#FAF6F0]/60 text-[#6B645B] hover:border-[#C48437] hover:bg-white hover:text-[#0B2F25]',
                )}
              >
                <span>{t(item.key)}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 num text-[10px] font-bold leading-none',
                    active ? 'bg-white/20 text-white' : 'bg-white text-[#0B2F25]',
                  )}
                >
                  {counts[item.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full shrink-0 sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B645B]"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prasadam, lamps, books..."
            aria-label="Search store items"
            className="w-full rounded-full border border-[#E6DECB] bg-[#FAF6F0]/70 py-1.5 pl-8 pr-8 text-xs text-[#0B2F25] placeholder:text-[#8E877E] focus:border-[#C48437] focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B645B] hover:text-[#0B2F25]"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          )}
        </div>
      </div>

      {/* ----------------------------------------- Catalogue + Sticky Order Rail */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Catalogue Grid */}
        <div>
          {shown.length === 0 ? (
            <div className="omg-card flex flex-col items-center justify-center px-6 py-14 text-center">
              <Store className="h-8 w-8 text-[#C48437]" aria-hidden />
              <p className="omg-heading mt-3 text-base font-bold text-[#0B2F25]">
                No matching items found
              </p>
              <p className="mt-1 text-xs text-[#6B645B]">
                Try clearing your search or choosing another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setQuery('');
                }}
                className="mt-4 rounded-full bg-[#0B2F25] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Show all items
              </button>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((product) => {
                const inBasket = quantityOf(product.id);
                const imgSrc = productImageFor(product.id);
                const Icon = CATEGORY_ICON[product.category];
                const isFramed = product.id === 'gift-statue-frame';

                return (
                  <li
                    key={product.id}
                    className={cn(
                      'omg-card-lg group flex flex-col overflow-hidden',
                      inBasket > 0 && 'border-[#D99628]/70 ring-1 ring-[#D99628]/25',
                    )}
                  >
                    {/* Product Photography Header */}
                    <div
                      className={cn(
                        'relative aspect-[4/3] w-full overflow-hidden border-b border-[#E6DECB]/70 bg-[#FAF6F0]',
                        isFramed && 'p-3.5 bg-gradient-to-br from-[#F7EEDD] to-[#EFE2C6]',
                      )}
                    >
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={localised(product, 'name')}
                          loading="lazy"
                          className={cn(
                            'h-full w-full transition-transform duration-500 group-hover:scale-105',
                            isFramed
                              ? 'rounded-lg border-[5px] border-[#5C3618] object-cover object-top shadow-md'
                              : 'object-cover',
                          )}
                        />
                      ) : (
                        <div className={cn('grid h-full w-full place-items-center', CATEGORY_TILE[product.category])}>
                          <Icon className="h-9 w-9" strokeWidth={1.4} />
                        </div>
                      )}

                      {/* Category pill */}
                      <span className="absolute left-3 top-3 rounded-full border border-white/60 bg-white/92 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0B2F25] shadow-xs backdrop-blur-sm">
                        {product.category}
                      </span>

                      {/* Stock or Basket badge */}
                      {!product.inStock ? (
                        <span className="absolute right-3 top-3 rounded-full bg-[#1D212B]/80 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                          {t('hub.store.outOfStock')}
                        </span>
                      ) : inBasket > 0 ? (
                        <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-[#D99628] to-[#C48437] px-2.5 py-0.5 num text-[10px] font-bold text-white shadow-sm">
                          {inBasket} in basket
                        </span>
                      ) : null}
                    </div>

                    {/* Product Body */}
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="omg-heading line-clamp-1 text-[14.5px] font-bold text-[#0B2F25]">
                        {localised(product, 'name')}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6B645B]">
                        {localised(product, 'blurb')}
                      </p>

                      {/* Price & Action Footer */}
                      <div className="mt-auto flex items-center justify-between gap-2.5 border-t border-[#E6DECB]/70 pt-3.5 mt-4">
                        <div>
                          <span className="omg-heading num text-base font-extrabold text-[#0B2F25]">
                            {formatINR(product.price)}
                          </span>
                        </div>

                        {!product.inStock ? (
                          <Badge tone="neutral">{t('hub.store.outOfStock')}</Badge>
                        ) : inBasket > 0 ? (
                          <div className="flex items-center gap-1 rounded-full border border-[#D99628] bg-[#FFF8EB] p-0.5">
                            <button
                              type="button"
                              onClick={() => setQuantity(product.id, inBasket - 1)}
                              aria-label={t('hub.store.remove')}
                              className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#C48437] shadow-xs transition-colors hover:bg-[#C48437] hover:text-white"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden />
                            </button>
                            <span className="min-w-6 text-center num text-xs font-bold text-[#0B2F25]">
                              {inBasket}
                            </span>
                            <button
                              type="button"
                              onClick={() => add(product.id)}
                              aria-label={t('hub.store.add')}
                              className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#C48437] shadow-xs transition-colors hover:bg-[#C48437] hover:text-white"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => add(product.id)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#0B2F25] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#C48437]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden />
                            {t('hub.store.add')}
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* ------------------------------------------------ Sticky Basket Rail */}
        <div>
          <section className="omg-card sticky top-6 overflow-hidden">
            {/* Dark Emerald Basket Header */}
            <div className="flex items-center justify-between gap-2.5 bg-gradient-to-r from-[#0F3F31] to-[#0B2F25] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-[#F0BE60]">
                  <ShoppingBag className="h-4 w-4" aria-hidden />
                </span>
                <div>
                  <h2 className="omg-heading text-sm font-bold text-white">
                    {t('hub.store.basket')}
                  </h2>
                  <p className="text-[11px] text-white/75">
                    {cart.count === 0
                      ? t('hub.store.empty')
                      : `${cart.count} item${cart.count > 1 ? 's' : ''} selected`}
                  </p>
                </div>
              </div>
              {cart.count > 0 && (
                <button
                  type="button"
                  onClick={clear}
                  className="rounded-full border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white/85 transition-colors hover:bg-white/15"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="p-5">
              {cart.lines.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#DFCFAF] bg-[#FAF6F0]/70 px-4 py-9 text-center">
                  <Store className="mx-auto h-8 w-8 text-[#C48437]" aria-hidden />
                  <p className="mt-3 text-sm font-bold text-[#0B2F25]">{t('hub.store.empty')}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B645B]">
                    {t('hub.store.emptyBody')}
                  </p>
                </div>
              ) : (
                <>
                  {/* Free Postage Meter */}
                  {fulfilment === 'post' && (
                    <div className="mb-4 rounded-xl border border-[#DFCFAF] bg-[#FFF8EB] p-3 text-xs">
                      <div className="flex items-center justify-between font-semibold text-[#0B2F25]">
                        <span>
                          {postageRemaining === 0
                            ? `${t('hub.store.postageFree')} unlocked!`
                            : `Add ${formatINR(postageRemaining)} for ${t('hub.store.postageFree').toLowerCase()}`}
                        </span>
                        <span className="num text-[11px] text-[#C48437]">{postageProgress}%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E6DECB]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#D99628] to-[#165B43] transition-all duration-300"
                          style={{ width: `${postageProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Line Items */}
                  <ul className="max-h-72 divide-y divide-[#E6DECB] overflow-y-auto pr-1">
                    {cart.lines.map((line) => {
                      const imgSrc = productImageFor(line.product.id);
                      const LineIcon = CATEGORY_ICON[line.product.category];
                      return (
                        <li key={line.productId} className="flex items-center gap-3 py-3 first:pt-0">
                          <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#E6DECB] bg-[#FAF6F0]">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={localised(line.product, 'name')}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="grid h-full w-full place-items-center text-[#0B2F25]">
                                <LineIcon className="h-4 w-4" aria-hidden />
                              </span>
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-[#0B2F25]">
                              {localised(line.product, 'name')}
                            </p>
                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="inline-flex items-center rounded-full border border-[#E6DECB] bg-[#FAF6F0] px-1">
                                <button
                                  type="button"
                                  onClick={() => setQuantity(line.productId, line.quantity - 1)}
                                  aria-label={t('hub.store.remove')}
                                  className="px-1 py-0.5 text-[#6B645B] hover:text-[#0B2F25]"
                                >
                                  <Minus className="h-3 w-3" aria-hidden />
                                </button>
                                <span className="px-1.5 num text-[11px] font-bold text-[#0B2F25]">
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => add(line.productId)}
                                  aria-label={t('hub.store.add')}
                                  className="px-1 py-0.5 text-[#6B645B] hover:text-[#0B2F25]"
                                >
                                  <Plus className="h-3 w-3" aria-hidden />
                                </button>
                              </div>
                              <span className="num text-[11px] text-[#6B645B]">
                                × {formatINR(line.product.price)}
                              </span>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-1.5">
                            <span className="num text-xs font-extrabold text-[#0B2F25]">
                              {formatINR(line.lineTotal)}
                            </span>
                            <button
                              type="button"
                              onClick={() => remove(line.productId)}
                              aria-label={`${t('hub.store.remove')} — ${localised(line.product, 'name')}`}
                              className="text-[#8E877E] transition-colors hover:text-[#E22E26]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Fulfilment Option */}
                  <fieldset className="mt-4">
                    <legend className="mb-2 text-xs font-bold text-[#0B2F25]">
                      {t('hub.store.postage')}
                    </legend>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          ['collect', 'hub.store.collect', Store],
                          ['post', 'hub.store.post', Package],
                        ] as const
                      ).map(([value, key, Icon]) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setFulfilment(value as Fulfilment)}
                          aria-pressed={fulfilment === value}
                          className={cn(
                            'flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all',
                            fulfilment === value
                              ? 'border-[#0B2F25] bg-[#0B2F25] text-white shadow-xs'
                              : 'border-[#E6DECB] bg-[#FAF6F0]/60 text-[#6B645B] hover:border-[#C48437] hover:bg-white',
                          )}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          <span className="min-w-0 text-start leading-tight">{t(key)}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {/* Totals Summary */}
                  <dl className="mt-4 space-y-1.5 rounded-2xl border border-[#E6DECB] bg-[#FAF6F0]/80 p-3.5 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#6B645B]">{t('hub.store.subtotal')}</dt>
                      <dd className="num font-semibold text-[#0B2F25]">{formatINR(cart.subtotal)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#6B645B]">{t('hub.store.postage')}</dt>
                      <dd className="num font-semibold text-[#165B43]">
                        {cart.postage === 0 ? t('hub.store.postageFree') : formatINR(cart.postage)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3 border-t border-[#E6DECB] pt-2 text-sm">
                      <dt className="font-bold text-[#0B2F25]">{t('hub.store.total')}</dt>
                      <dd className="omg-heading num font-extrabold text-[#0B2F25]">
                        {formatINR(cart.total)}
                      </dd>
                    </div>
                  </dl>

                  {fulfilment === 'post' && (
                    <p className="mt-3 rounded-xl border border-[#E6DECB] bg-white px-3 py-2 text-[11px] leading-relaxed text-[#6B645B]">
                      {profile.address
                        ? `${profile.address}, ${profile.city ?? ''} ${profile.pincode ?? ''}`
                        : t('account.navProfile')}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={checkout}
                    disabled={placing}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D99628] to-[#C48437] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#C48437]/30 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {placing ? t('hub.store.placing') : t('hub.store.checkout')}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </button>

                  <p className="mt-2.5 text-center text-[11px] leading-relaxed text-[#6B645B]">
                    {t('common.prototypeNotice')}
                  </p>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
