import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import {
  FREE_POSTAGE_ABOVE,
  STORE_PRODUCTS,
  TEMPLE,
  formatINR,
  resolveCart,
  type Fulfilment,
  type StoreCategory,
} from '@shared/index';
import { useCartStore } from '@/store/cartStore';
import { useDevoteeAuthStore } from '@/store/devoteeAuthStore';
import { useLocalisedField } from '@/hooks';
import { CATEGORY_ICON, productImageFor } from '@/components/account/storeVisuals';
import { cn } from '@/lib/cn';

const FILTERS: Array<{ value: StoreCategory | 'all'; key: string }> = [
  { value: 'all', key: 'hub.store.all' },
  { value: 'prasadam', key: 'hub.store.prasadam' },
  { value: 'pooja', key: 'hub.store.poojaItems' },
  { value: 'books', key: 'hub.store.books' },
];

function makeOrderReference(date = new Date()): string {
  const stamp = [
    String(date.getFullYear()).slice(2),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('');
  const serial = String(Math.floor(Math.random() * 9000) + 1000);
  return `AMT-STORE-${stamp}-${serial}`;
}

export default function AccountStorePage() {
  const { t } = useTranslation();
  const profile = useDevoteeAuthStore((s) => s.profile)!;
  const localised = useLocalisedField();

  const lines = useCartStore((s) => s.lines);
  const fulfilment = useCartStore((s) => s.fulfilment);
  const add = useCartStore((s) => s.add);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const clear = useCartStore((s) => s.clear);
  const setFulfilment = useCartStore((s) => s.setFulfilment);

  const [filter, setFilter] = useState<StoreCategory | 'all'>('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState<string | null>(null);

  const cart = useMemo(() => resolveCart(lines, fulfilment), [lines, fulfilment]);

  const counts = useMemo(() => {
    const map: Record<StoreCategory | 'all', number> = {
      all: STORE_PRODUCTS.length,
      prasadam: 0,
      pooja: 0,
      books: 0,
    };
    for (const p of STORE_PRODUCTS) map[p.category] += 1;
    return map;
  }, []);

  const shown = useMemo(
    () => (filter === 'all' ? STORE_PRODUCTS : STORE_PRODUCTS.filter((p) => p.category === filter)),
    [filter],
  );

  const quantityOf = (id: string) => lines.find((l) => l.productId === id)?.quantity ?? 0;
  const postageRemaining = Math.max(0, FREE_POSTAGE_ABOVE - cart.subtotal);
  const postageProgress = Math.min(100, Math.round((cart.subtotal / FREE_POSTAGE_ABOVE) * 100));

  async function checkout() {
    setPlacing(true);
    await new Promise((resolve) => setTimeout(resolve, 1400));
    const reference = makeOrderReference();
    clear();
    setDrawerOpen(false);
    setPlaced(reference);
    setPlacing(false);
    toast.success(t('hub.store.placed'));
  }

  if (placed) {
    return (
      <div className="space-y-6 py-4">
        <div className="mx-auto max-w-xl">
          <div className="omg-card p-6 text-center sm:p-8">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
              <Check className="h-6 w-6" aria-hidden />
            </span>
            <h2 className="omg-heading mt-4 text-xl font-bold text-[#0B2F25]">
              {t('hub.store.placed')}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{t('hub.store.placedBody')}</p>
            <p className="mt-5 rounded-2xl border border-[#E8E2D5] bg-[#FAF6F0] p-4">
              <span className="block text-xs text-slate-500">{t('hub.store.orderRef')}</span>
              <span className="mt-1 block code text-base font-bold text-[#0B2F25]">{placed}</span>
            </p>
            <button
              type="button"
              onClick={() => setPlaced(null)}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0B2F25] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#0D3B2E]"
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
    <div className="space-y-7 pb-8">
      {/* ---------------------------------- Reference Editorial Store Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/account"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 shadow-xs transition-colors hover:border-[#0B2F25]/35 hover:text-[#0B2F25]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to {t('hub.nav.dashboard')}
          </Link>
          <span className="inline-flex items-center rounded-full border border-[#E8E2D5] bg-[#FAF6F0] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#C48437]">
            OFFICIAL TEMPLE STORE
          </span>
        </div>

        <div>
          <h1 className="omg-heading text-3xl font-bold tracking-tight text-[#0B2F25] lg:text-4xl">
            {localised(TEMPLE, 'name')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            {t('hub.store.sub')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-white px-3 py-1.5 font-semibold text-[#0B2F25]">
            <MapPin className="h-3.5 w-3.5 text-[#C48437]" aria-hidden />
            {t('landing.city')}, Tamil Nadu
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-white px-3 py-1.5 font-semibold text-[#0B2F25]">
            {STORE_PRODUCTS.length} products
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-white px-3 py-1.5 font-semibold text-[#0B2F25]">
            {t('hub.store.collect')}
          </span>
        </div>
      </header>

      {/* ----------------------------------------- Category Filter Pills */}
      <section className="space-y-4">
        <h2 className="omg-heading text-xl font-bold text-slate-900">Available Items</h2>

        <div
          role="tablist"
          aria-label="Store categories"
          className="no-scrollbar mask-fade-r flex gap-2 overflow-x-auto pb-1"
        >
          {FILTERS.map((item) => {
            const active = filter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item.value)}
                className={cn(
                  'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-all',
                  active
                    ? 'border-[#0B2F25] bg-[#0B2F25] text-white shadow-xs'
                    : 'border-[#E8E2D5] bg-white text-slate-600 hover:border-[#0B2F25]/40 hover:text-[#0B2F25]',
                )}
              >
                <span>{t(item.key)}</span>
                <span className="num text-xs opacity-80">({counts[item.value]})</span>
              </button>
            );
          })}
        </div>

        {/* --------------------------------------- 4-Column Product Grid */}
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((product) => {
            const inBasket = quantityOf(product.id);
            const imgSrc = productImageFor(product.id);
            const Icon = CATEGORY_ICON[product.category];
            const isFramed =
              product.id === 'gift-statue-frame' || product.id === 'murugan-framed-photo';

            return (
              <li
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#E8E2D5] bg-white shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B2F25]/40 hover:shadow-lg"
              >
                {/* 1:1 Square Product Image */}
                <div
                  className={cn(
                    'relative aspect-square w-full overflow-hidden bg-rose-50/40',
                    isFramed && 'bg-gradient-to-br from-[#F7EEDD] to-[#EFE2C6] p-4',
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
                          ? 'rounded-xl border-[5px] border-[#5C3618] object-cover object-top shadow-md'
                          : 'object-cover',
                      )}
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center bg-[#FAF6F0] text-[#0B2F25]">
                      <Icon className="h-10 w-10" strokeWidth={1.4} />
                    </div>
                  )}

                  {/* Top-left category badge */}
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold capitalize text-slate-700 shadow-sm backdrop-blur-sm">
                    {product.category}
                  </span>

                  {/* Top-right stock or basket badge */}
                  {!product.inStock ? (
                    <span className="absolute right-3 top-3 rounded-full bg-slate-800/90 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                      {t('hub.store.outOfStock')}
                    </span>
                  ) : inBasket > 0 ? (
                    <span className="absolute right-3 top-3 rounded-full bg-[#0B2F25] px-2.5 py-1 num text-[11px] font-bold text-white shadow-sm">
                      {inBasket} in cart
                    </span>
                  ) : product.stockLeft ? (
                    <span className="absolute right-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 num text-[11px] font-bold text-white shadow-sm">
                      Only {product.stockLeft} left
                    </span>
                  ) : null}
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="omg-heading line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-[#0B2F25]">
                    {localised(product, 'name')}
                  </h3>

                  <p className="mt-1.5 num text-base font-black text-[#0B2F25]">
                    {formatINR(product.price)}
                  </p>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {localised(product, 'blurb')}
                  </p>

                  {/* Full-width Add to Cart Pill */}
                  <div className="mt-auto pt-4">
                    {!product.inStock ? (
                      <button
                        type="button"
                        disabled
                        className="h-10 w-full cursor-not-allowed rounded-full border border-slate-200 bg-slate-100 text-sm font-bold text-slate-400"
                      >
                        {t('hub.store.outOfStock')}
                      </button>
                    ) : inBasket > 0 ? (
                      <div className="flex h-10 w-full items-center justify-between rounded-full border border-[#0B2F25] bg-[#0B2F25] px-1.5 text-white">
                        <button
                          type="button"
                          onClick={() => setQuantity(product.id, inBasket - 1)}
                          aria-label={t('hub.store.remove')}
                          className="grid h-7 w-7 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        <span className="num text-sm font-bold">{inBasket}</span>
                        <button
                          type="button"
                          onClick={() => add(product.id)}
                          aria-label={t('hub.store.add')}
                          className="grid h-7 w-7 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => add(product.id)}
                        className="h-10 w-full rounded-full border border-[#0B2F25]/30 bg-[#FAF6F0] text-sm font-bold text-[#0B2F25] transition-all hover:border-[#0B2F25] hover:bg-[#0B2F25] hover:text-white"
                      >
                        {t('hub.store.add')}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------- Floating Crimson Cart FAB (omg-devi style) */}
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        aria-label={t('hub.store.basket')}
        className="fixed bottom-20 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#e32c26] text-white ring-4 ring-white shadow-[0_8px_30px_rgb(227,44,38,0.4)] transition-all hover:scale-105 hover:bg-[#c9221d] lg:bottom-10 lg:right-10"
      >
        <ShoppingBag className="h-6 w-6" aria-hidden />
        {cart.count > 0 && (
          <span className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-[#0B2F25] px-1.5 num text-xs font-extrabold text-white ring-2 ring-white">
            {cart.count}
          </span>
        )}
      </button>

      {/* ----------------------------------------- Slide-Over Cart Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label={t('common.close')}
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-[#0B2F25]/55 backdrop-blur-xs"
          />

          <aside
            aria-label={t('hub.store.basket')}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E8E2D5] bg-[#0B2F25] px-5 py-4 text-white">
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
                      : `${cart.count} item${cart.count > 1 ? 's' : ''}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t('common.close')}
                className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {cart.lines.length === 0 ? (
                <div className="mt-10 rounded-3xl border border-dashed border-[#E8E2D5] bg-[#FAF6F0]/70 px-6 py-12 text-center">
                  <Store className="mx-auto h-8 w-8 text-[#C48437]" aria-hidden />
                  <p className="mt-3 text-sm font-bold text-[#0B2F25]">{t('hub.store.empty')}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {t('hub.store.emptyBody')}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {fulfilment === 'post' && (
                    <div className="rounded-2xl border border-[#E8E2D5] bg-[#FFF8EB] p-3 text-xs">
                      <div className="flex items-center justify-between font-semibold text-[#0B2F25]">
                        <span>
                          {postageRemaining === 0
                            ? `${t('hub.store.postageFree')} unlocked!`
                            : `Add ${formatINR(postageRemaining)} for ${t('hub.store.postageFree').toLowerCase()}`}
                        </span>
                        <span className="num text-[11px] text-[#C48437]">{postageProgress}%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E8E2D5]">
                        <div
                          className="h-full rounded-full bg-[#C48437] transition-all duration-300"
                          style={{ width: `${postageProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <ul className="divide-y divide-[#E8E2D5]">
                    {cart.lines.map((line) => {
                      const imgSrc = productImageFor(line.product.id);
                      const LineIcon = CATEGORY_ICON[line.product.category];
                      return (
                        <li key={line.productId} className="flex items-center gap-3 py-3 first:pt-0">
                          <span className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#E8E2D5] bg-[#FAF6F0]">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={localised(line.product, 'name')}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="grid h-full w-full place-items-center text-[#0B2F25]">
                                <LineIcon className="h-5 w-5" aria-hidden />
                              </span>
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-[#0B2F25]">
                              {localised(line.product, 'name')}
                            </p>
                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="inline-flex items-center rounded-full border border-[#E8E2D5] bg-[#FAF6F0] px-1">
                                <button
                                  type="button"
                                  onClick={() => setQuantity(line.productId, line.quantity - 1)}
                                  aria-label={t('hub.store.remove')}
                                  className="px-1.5 py-0.5 text-slate-600 hover:text-[#0B2F25]"
                                >
                                  <Minus className="h-3 w-3" aria-hidden />
                                </button>
                                <span className="px-1.5 num text-xs font-bold text-[#0B2F25]">
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => add(line.productId)}
                                  aria-label={t('hub.store.add')}
                                  className="px-1.5 py-0.5 text-slate-600 hover:text-[#0B2F25]"
                                >
                                  <Plus className="h-3 w-3" aria-hidden />
                                </button>
                              </div>
                              <span className="num text-[11px] text-slate-500">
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
                              onClick={() => setQuantity(line.productId, 0)}
                              aria-label={`${t('hub.store.remove')} — ${localised(line.product, 'name')}`}
                              className="text-slate-400 transition-colors hover:text-[#e32c26]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <fieldset>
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
                              : 'border-[#E8E2D5] bg-[#FAF6F0]/60 text-slate-600 hover:border-[#C48437] hover:bg-white',
                          )}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          <span className="min-w-0 text-start leading-tight">{t(key)}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {fulfilment === 'post' && (
                    <p className="rounded-xl border border-[#E8E2D5] bg-[#FAF6F0] px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                      {profile.address
                        ? `${profile.address}, ${profile.city ?? ''} ${profile.pincode ?? ''}`
                        : t('account.navProfile')}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer Totals + Checkout */}
            {cart.lines.length > 0 && (
              <div className="border-t border-[#E8E2D5] bg-[#FAF6F0] p-5">
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-600">{t('hub.store.subtotal')}</dt>
                    <dd className="num font-semibold text-[#0B2F25]">{formatINR(cart.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-600">{t('hub.store.postage')}</dt>
                    <dd className="num font-semibold text-[#165B43]">
                      {cart.postage === 0 ? t('hub.store.postageFree') : formatINR(cart.postage)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-[#E8E2D5] pt-2 text-sm">
                    <dt className="font-bold text-[#0B2F25]">{t('hub.store.total')}</dt>
                    <dd className="omg-heading num font-extrabold text-[#0B2F25]">
                      {formatINR(cart.total)}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={checkout}
                  disabled={placing}
                  className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#e32c26] px-5 text-sm font-bold text-white shadow-md shadow-[#e32c26]/25 transition-all hover:bg-[#c9221d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {placing ? t('hub.store.placing') : t('hub.store.checkout')}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
