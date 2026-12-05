import { useEffect, useRef, useState } from 'react';
import {
  Award,
  AlertTriangle,
  ShieldX,
  ShieldCheck,
  CheckCircle2,
  Radio,
  Database,
  ExternalLink,
  Truck,
  Tag,
  ArrowRight,
  Lock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { SgPlatform, UiProductOffer } from '../lib/types';

interface ComparisonMatrixProps {
  offers: UiProductOffer[];
  loading: boolean;
  verifying: boolean;
  winnerOfferId?: string;
  totalSavingsSgd?: number;
  winnerReasoning?: string;
  onApproveOffer: (offer: UiProductOffer) => void;
  creatingMandateOfferId?: string | null;
}

const PLATFORM_STYLE: Record<
  SgPlatform,
  { badge: string; accent: string; short: string }
> = {
  'Amazon SG': {
    badge: 'bg-slate-900 text-amber-300 border-slate-800',
    accent: 'text-slate-900',
    short: 'AMZ',
  },
  FairPrice: {
    badge: 'bg-blue-900 text-white border-blue-800',
    accent: 'text-blue-900',
    short: 'FP',
  },
  'Shopee SG': {
    badge: 'bg-orange-600 text-white border-orange-700',
    accent: 'text-orange-700',
    short: 'SHP',
  },
  'Lazada SG': {
    badge: 'bg-indigo-700 text-white border-indigo-800',
    accent: 'text-indigo-700',
    short: 'LAZ',
  },
};

function formatSgd(n: number): string {
  return `S$${n.toFixed(2)}`;
}

export function ComparisonMatrix({
  offers,
  loading,
  verifying,
  winnerOfferId,
  totalSavingsSgd,
  winnerReasoning,
  onApproveOffer,
  creatingMandateOfferId,
}: ComparisonMatrixProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canSlideBack, setCanSlideBack] = useState(false);
  const [canSlideForward, setCanSlideForward] = useState(false);
  const offerOrder = offers.map((offer) => offer.id).join('|');

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    carousel.scrollLeft = 0;
    const updateControls = () => {
      setCanSlideBack(carousel.scrollLeft > 4);
      setCanSlideForward(carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 4);
    };
    updateControls();
    const observer = new ResizeObserver(updateControls);
    observer.observe(carousel);
    return () => observer.disconnect();
  }, [offerOrder, winnerOfferId, loading]);

  const slide = (direction: -1 | 1) => {
    const carousel = carouselRef.current;
    const card = carousel?.querySelector<HTMLElement>('[data-offer-card]');
    if (!carousel || !card) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    carousel.scrollBy({
      left: direction * (card.offsetWidth + 16),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  if (loading) {
    return (
      <section className="space-y-3" aria-busy="true" aria-label="Loading Singapore offers">
        <div className="flex items-center justify-between">
          <div className="h-5 w-64 animate-pulse rounded bg-slate-200" />
          <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex h-80 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex justify-between">
                  <div className="h-6 w-24 animate-pulse rounded-md bg-slate-200" />
                  <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100" />
                </div>
                <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
                <div className="mt-4 h-16 w-full animate-pulse rounded-xl bg-slate-100" />
              </div>
              <div className="h-10 w-full animate-pulse rounded-xl bg-slate-200" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (offers.length === 0) return null;

  // Sort: Winner first, then valid offers by unit price, then disqualified traps
  const sortedOffers = [...offers].sort((a, b) => {
    const aWin = a.isWinner || a.id === winnerOfferId;
    const bWin = b.isWinner || b.id === winnerOfferId;
    if (aWin && !bWin) return -1;
    if (!aWin && bWin) return 1;
    if (a.disqualified !== b.disqualified) return a.disqualified ? 1 : -1;
    return a.unitPriceSgd - b.unitPriceSgd;
  });

  const winner =
    sortedOffers.find((o) => o.isWinner || o.id === winnerOfferId) ??
    sortedOffers.find((o) => !o.disqualified);

  const trapsCount = offers.reduce((acc, o) => acc + o.trapsCaught.length, 0);

  return (
    <section className="space-y-3.5" data-testid="comparison-matrix">
      {/* Matrix Header + Savings Banner */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-[#202124]">
            Compare offers
          </h2>
          <p className="text-sm text-[#5f6368]">
            Total price includes delivery and discounts. Compare pack sizes and any ingredient concerns.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {trapsCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
              <AlertTriangle className="h-3.5 w-3.5" />
              {trapsCount} Marketplace {trapsCount === 1 ? 'Trap' : 'Traps'} Caught
            </span>
          )}
          {winner && (totalSavingsSgd ?? winner.verifiedSavingsSgd ?? 0) > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-bold text-green-800 tabular-nums">
              <Award className="h-3.5 w-3.5 text-green-600" />
              Save {formatSgd(totalSavingsSgd ?? winner.verifiedSavingsSgd ?? 0)} with {winner.platform}
            </span>
          )}
        </div>
      </div>

      {/* Winner Callout Bar (only once verified) */}
      {winner && !verifying && winnerReasoning && (
        <div className="flex flex-col gap-3 rounded-[24px] border border-[#ceead6] bg-[#e6f4ea] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-green-600 text-white shadow-2xs">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wide text-green-900">
                  Best in this comparison: {winner.platform}
                </span>
                <span className="rounded bg-green-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-green-900 tabular-nums">
                  {formatSgd(winner.landedTotalSgd)} landed · {winner.unitPriceLabel}
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                {winnerReasoning}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={creatingMandateOfferId === winner.id}
            onClick={() => onApproveOffer(winner)}
            data-testid="approve-winner-banner-btn"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#137333] px-4 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-green-800 active:scale-[0.98] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Approve &amp; Checkout ({formatSgd(winner.landedTotalSgd)})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[#5f6368]">{sortedOffers.length} offers · slide to compare</p>
        <div className="flex gap-1.5" aria-label="Offer carousel controls">
          <button type="button" onClick={() => slide(-1)} disabled={!canSlideBack} aria-label="Previous offer" className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dadce0] bg-white text-[#3c4043] transition-colors hover:border-[#1a73e8] hover:text-[#1a73e8] disabled:cursor-not-allowed disabled:opacity-35"><ChevronLeft className="h-4 w-4" /></button>
          <button type="button" onClick={() => slide(1)} disabled={!canSlideForward} aria-label="Next offer" className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dadce0] bg-white text-[#3c4043] transition-colors hover:border-[#1a73e8] hover:text-[#1a73e8] disabled:cursor-not-allowed disabled:opacity-35"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div ref={carouselRef} onScroll={() => {
        const carousel = carouselRef.current;
        if (!carousel) return;
        setCanSlideBack(carousel.scrollLeft > 4);
        setCanSlideForward(carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 4);
      }} tabIndex={0} aria-label="Offer comparison, scroll horizontally for more" className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden pb-3 scroll-smooth focus-visible:rounded-2xl">
        {sortedOffers.map((offer, index) => {
          const isWinner = offer.isWinner || offer.id === winnerOfferId;
          const pStyle = PLATFORM_STYLE[offer.platform] ?? {
            badge: 'bg-slate-800 text-white border-slate-700',
            accent: 'text-slate-900',
            short: 'SG',
          };
          const hasCriticalTrap =
            offer.disqualified || offer.trapsCaught.some((t) => t.severity === 'critical');
          const priceHiddenDelta = offer.landedTotalSgd - offer.headlinePriceSgd;

          return (
            <article
              key={offer.id}
              data-offer-card
              data-testid={`offer-card-${offer.platform.toLowerCase().replace(/\s+/g, '-')}`}
              style={{ animationDelay: `${Math.min(index, 3) * 70}ms` }}
              className={`motion-card relative flex min-w-0 shrink-0 basis-[88%] snap-start flex-col justify-between rounded-2xl border bg-white p-4 transition-[border-color,box-shadow] sm:basis-[calc((100%-1rem)/2)] xl:basis-[calc((100%-2rem)/3)] ${
                isWinner
                  ? 'border-green-500 shadow-md ring-2 ring-green-500/20'
                  : hasCriticalTrap
                    ? 'border-red-200/90 bg-red-50/15 shadow-xs'
                    : 'border-slate-200 shadow-xs hover:border-slate-300'
              }`}
            >
              {/* Top Winner / Blocked Ribbon */}
              {isWinner && (
                <div className="mb-3 flex items-center justify-between rounded-lg bg-green-600 px-2.5 py-1 text-[11px] font-bold text-white">
                  <span className="inline-flex items-center gap-1">
                    <Award className="h-3.5 w-3.5 text-green-200" />
                    VERIFIED WINNER
                  </span>
                  {(offer.verifiedSavingsSgd ?? totalSavingsSgd ?? 0) > 0 && (
                    <span className="font-mono text-[10px] text-green-100 tabular-nums">
                      SAVE {formatSgd(offer.verifiedSavingsSgd ?? totalSavingsSgd ?? 0)}
                    </span>
                  )}
                </div>
              )}

              {!isWinner && offer.disqualified && (
                <div className="mb-3 flex items-center justify-between rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white">
                  <span className="inline-flex items-center gap-1">
                    <ShieldX className="h-3.5 w-3.5 text-red-100" />
                    DISQUALIFIED · TRAP
                  </span>
                  <span className="font-mono text-[10px] uppercase text-red-100">BLOCKED</span>
                </div>
              )}

              <div>
                {/* Platform pill + Honest Data Source Badge */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold ${pStyle.badge}`}
                  >
                    {offer.platform}
                  </span>

                  {offer.dataSource === 'live_grounded' ? (
                    <span
                      className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-green-800"
                      title="Candidate from a cited retailer result. Confirm final price and availability with the retailer."
                    >
                      <Radio className="h-2.5 w-2.5 text-green-600" />
                      Grounded Lead
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600"
                      title="Illustrative sample data for the guided demo; prices are not live retailer quotes."
                    >
                      <Database className="h-2.5 w-2.5 text-slate-500" />
                      Sample Data
                    </span>
                  )}
                </div>

                {offer.productPhotoUrl && offer.productPhotoSourceUrl && (
                  <a href={offer.productPhotoSourceUrl} target="_blank" rel="noreferrer" className="mt-3 block overflow-hidden rounded-xl border border-[#e8eaed] bg-white hover:border-[#adc7f8]" aria-label={`View photo source for ${offer.title}`}>
                    <img src={offer.productPhotoUrl} alt={`${offer.title} product photo from FairPrice`} loading="lazy" className="h-36 w-full object-contain" />
                    <span className="flex items-center justify-between border-t border-[#e8eaed] px-2.5 py-1.5 text-[10px] text-[#5f6368]">Product photo · FairPrice source <ExternalLink className="h-3 w-3" /></span>
                  </a>
                )}

                {/* Title & Pack Size */}
                <h3 className="mt-2.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900">
                  {offer.title}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                  <span className="font-medium text-slate-700">{offer.packLabel}</span>
                  <span>·</span>
                  <span>{offer.deliveryEta}</span>
                </div>

                {/* Price Breakdown Box: Headline vs Landed vs Unit Price */}
                <div
                  className={`mt-3 rounded-xl border p-3 ${
                    isWinner
                      ? 'border-green-200 bg-green-50/50'
                      : hasCriticalTrap
                        ? 'border-red-100 bg-white'
                        : 'border-slate-200/80 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Estimated Total
                      </span>
                      <div
                        className={`font-mono text-2xl font-extrabold tracking-tight tabular-nums ${
                          isWinner
                            ? 'text-green-800'
                            : hasCriticalTrap
                              ? 'text-red-700'
                              : 'text-slate-900'
                        }`}
                      >
                        {formatSgd(offer.landedTotalSgd)}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Unit Cost
                      </span>
                      <div
                        className={`font-mono text-xs font-bold tabular-nums ${
                          isWinner ? 'text-green-700' : 'text-slate-800'
                        }`}
                      >
                        {offer.unitPriceLabel}
                      </div>
                    </div>
                  </div>

                  {/* Keep the full calculation available without crowding the offer. */}
                  <details className="mt-2 border-t border-slate-200/70 pt-2">
                    <summary className="cursor-pointer text-xs font-semibold text-[#174ea6]">Price breakdown</summary>
                  <div className="mt-3 space-y-1 font-mono text-[11px] tabular-nums">
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Headline price</span>
                      <span className="font-medium text-slate-800">
                        {formatSgd(offer.headlinePriceSgd)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Truck className="h-3 w-3 text-slate-400" />
                        SG Delivery
                      </span>
                      <span
                        className={
                          offer.shippingFeeSgd >= 5
                            ? 'font-bold text-red-600'
                            : offer.shippingFeeSgd === 0
                              ? 'font-semibold text-green-700'
                              : 'text-slate-700'
                        }
                      >
                        {offer.shippingFeeSgd === 0
                          ? 'FREE'
                          : `+${formatSgd(offer.shippingFeeSgd)}`}
                      </span>
                    </div>

                    {(offer.gstOrFeeSgd ?? 0) > 0 && (
                      <div className="flex items-center justify-between text-amber-700">
                        <span>GST / platform fee</span>
                        <span className="font-semibold">
                          +{formatSgd(offer.gstOrFeeSgd ?? 0)}
                        </span>
                      </div>
                    )}

                    {offer.voucherDiscountSgd > 0 && (
                      <div className="flex items-center justify-between text-green-700">
                        <span className="inline-flex items-center gap-1">
                          <Tag className="h-3 w-3" />
                          Voucher (sample)
                        </span>
                        <span className="font-semibold">
                          −{formatSgd(offer.voucherDiscountSgd)}
                        </span>
                      </div>
                    )}

                    {Math.abs(priceHiddenDelta) >= 0.01 && (
                      <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-1 text-[10px]">
                        <span className="text-slate-500">vs Headline</span>
                        <span
                          className={`font-bold ${
                            priceHiddenDelta > 0 ? 'text-red-600' : 'text-green-700'
                          }`}
                        >
                          {priceHiddenDelta > 0
                            ? `+${formatSgd(priceHiddenDelta)} hidden cost`
                            : `−${formatSgd(Math.abs(priceHiddenDelta))} net savings`}
                        </span>
                      </div>
                    )}
                  </div>
                  </details>
                </div>

                {/* Trap Caught Badges OR Clean Check */}
                {offer.trapsCaught.length > 0 && (
                  <div className={`mt-3 rounded-xl border px-3 py-2 text-xs font-semibold ${hasCriticalTrap ? 'border-red-200 bg-red-50 text-red-800' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
                    <AlertTriangle className="mr-1.5 inline h-4 w-4 align-middle" />
                    {offer.trapsCaught[0].label}{offer.trapsCaught.length > 1 ? ` +${offer.trapsCaught.length - 1} more` : ''}
                  </div>
                )}
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-semibold text-[#174ea6]">{offer.trapsCaught.length > 0 ? 'Why this offer was flagged' : 'Safety check'}</summary>
                <div className="mt-2 space-y-1.5">
                  {offer.trapsCaught.length > 0 ? (
                    offer.trapsCaught.map((trap, i) => {
                      const isCrit = trap.severity === 'critical';
                      return (
                        <div
                          key={`${trap.code}-${i}`}
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] leading-snug ${
                            isCrit
                              ? 'border-red-200 bg-red-50 text-red-900'
                              : 'border-amber-200 bg-amber-50 text-amber-900'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-bold">
                            <AlertTriangle
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isCrit ? 'text-red-600' : 'text-amber-600'
                              }`}
                            />
                            <span>Trap Caught: {trap.label}</span>
                          </div>
                          <p className="mt-0.5 pl-5 text-[11px] opacity-90">{trap.detail}</p>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex items-center gap-1.5 rounded-lg border border-green-200/80 bg-green-50/50 px-2.5 py-1.5 text-[11px] font-medium text-green-800">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-600" />
                      <span>No issue found in the supplied data; check the retailer details</span>
                    </div>
                  )}
                </div>
                </details>
              </div>

              {/* Card Action Footer */}
              <div className="mt-4 pt-2">
                {isWinner ? (
                  <button
                    type="button"
                    disabled={verifying || creatingMandateOfferId === offer.id}
                    onClick={() => onApproveOffer(offer)}
                    data-testid="approve-checkout-btn"
                    className="flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full bg-[#1a73e8] px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#174ea6] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Lock className="h-3.5 w-3.5 text-green-300" />
                    <span>
                      {creatingMandateOfferId === offer.id
                        ? 'Signing AP2 Mandate…'
                        : `Approve & Checkout (${formatSgd(offer.landedTotalSgd)})`}
                    </span>
                  </button>
                ) : offer.disqualified ? (
                  <div className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/60 px-3 py-2 text-xs font-semibold text-red-700">
                    <ShieldX className="h-3.5 w-3.5" />
                    <span>Blocked by Vault Guard</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={verifying || creatingMandateOfferId === offer.id}
                    onClick={() => onApproveOffer(offer)}
                    className="flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full border border-[#dadce0] bg-white px-3 py-2 text-sm font-semibold text-[#174ea6] transition-colors hover:border-blue-500 hover:bg-blue-50/40 disabled:opacity-50"
                  >
                    <span>Select &amp; Lock {formatSgd(offer.landedTotalSgd)}</span>
                  </button>
                )}

                {offer.sourceUrl && (
                  <a
                    href={offer.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 flex items-center justify-center gap-1 text-[10px] font-medium text-slate-400 hover:text-blue-700 hover:underline"
                  >
                    <span>Inspect listing source</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
