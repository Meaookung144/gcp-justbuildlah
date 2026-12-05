import { AlertCircle, Ban, CheckCircle2, ChevronDown, ExternalLink, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import type { SgPlatform, UiProductOffer } from '../lib/types';
import { bestPickReason, formatSgd, trapExplanation, trapTitle } from '../lib/humanize';
import { ShopLogo } from './ShopLogo';

interface ComparisonMatrixProps {
  offers: UiProductOffer[];
  loading: boolean;
  verifying: boolean;
  winnerOfferId?: string;
  totalSavingsSgd?: number;
  /** Starts the AP2 mandate → WebMCP auto-fill → Google Pay TEST checkout for an offer. */
  onApproveOffer?: (offer: UiProductOffer) => void;
  creatingMandateOfferId?: string | null;
}

function storeLinkLabel(platform: SgPlatform) {
  return `View on ${platform.replace(/ SG$/, '')}`;
}

export function ComparisonMatrix({
  offers,
  loading,
  verifying,
  winnerOfferId,
  totalSavingsSgd,
  onApproveOffer,
  creatingMandateOfferId,
}: ComparisonMatrixProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading offers">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-64 rounded-3xl border border-[#e3e3e3] bg-white p-5">
            <div className="h-4 w-24 animate-pulse rounded-full bg-[#eef0f3]" />
            <div className="mt-5 h-4 w-full animate-pulse rounded-full bg-[#eef0f3]" />
            <div className="mt-2 h-4 w-2/3 animate-pulse rounded-full bg-[#eef0f3]" />
            <div className="mt-8 h-8 w-28 animate-pulse rounded-full bg-[#eef0f3]" />
          </div>
        ))}
      </div>
    );
  }

  if (offers.length === 0) return null;

  const isWinner = (o: UiProductOffer) => o.isWinner || o.id === winnerOfferId;
  const sorted = [...offers].sort((a, b) => {
    if (isWinner(a) !== isWinner(b)) return isWinner(a) ? -1 : 1;
    if (a.disqualified !== b.disqualified) return a.disqualified ? 1 : -1;
    return a.landedTotalSgd - b.landedTotalSgd;
  });
  const winner = sorted.find(isWinner);
  const savings = totalSavingsSgd ?? winner?.verifiedSavingsSgd;
  const mandateBusy = Boolean(creatingMandateOfferId);

  const renderApproveButton = (offer: UiProductOffer, variant: 'hero' | 'card') => {
    if (!onApproveOffer || offer.disqualified) return null;
    const creating = creatingMandateOfferId === offer.id;
    const base =
      variant === 'hero'
        ? 'h-11 px-6 bg-[#0b57d0] text-white hover:bg-[#0842a0]'
        : 'h-10 w-full bg-[#0b57d0] text-white hover:bg-[#0842a0]';
    return (
      <button
        type="button"
        data-testid={`approve-checkout-${offer.platform.toLowerCase().replace(/\s+/g, '-')}`}
        disabled={verifying || mandateBusy}
        onClick={() => onApproveOffer(offer)}
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:bg-[#e8eaed] disabled:text-[#9aa0a6] ${base}`}
      >
        {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
        {creating ? 'Signing mandate…' : `Approve & Checkout (${formatSgd(offer.landedTotalSgd)})`}
      </button>
    );
  };

  return (
    <div className="space-y-4" data-testid="comparison-matrix">
      {winner && !verifying && (
        <div className="animate-chat-reveal rounded-3xl bg-[#e9eef6] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-medium text-[#0b57d0]">
            <Sparkles className="h-4 w-4" /> Best pick for you
          </div>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="font-display text-xl text-[#1f1f1f] sm:text-2xl">
                {winner.title}
              </p>
              <p className="mt-1 text-sm text-[#444746]">
                {winner.platform} · <span className="font-medium text-[#1f1f1f]">{formatSgd(winner.landedTotalSgd)}</span> total · {winner.unitPriceLabel}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#444746]">
                {bestPickReason(winner, offers, savings)}
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              {renderApproveButton(winner, 'hero')}
              {winner.sourceUrl && (
                <a href={winner.sourceUrl} target="_blank" rel="noreferrer"
                  className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-colors ${
                    onApproveOffer && !winner.disqualified
                      ? 'border border-[#c4c7c5] bg-white text-[#0b57d0] hover:bg-[#f0f4f9]'
                      : 'bg-[#0b57d0] text-white hover:bg-[#0842a0]'
                  }`}>
                  {storeLinkLabel(winner.platform)} <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((offer, index) => {
          const best = isWinner(offer);
          const shownTraps = offer.trapsCaught.slice(0, 2);
          const extra = offer.trapsCaught.length - shownTraps.length;
          return (
            <article
              key={offer.id}
              data-testid={`offer-card-${offer.platform.toLowerCase().replace(/\s+/g, '-')}`}
              style={{ animationDelay: `${Math.min(index, 5) * 50}ms` }}
              className={`motion-card flex flex-col rounded-3xl border bg-white p-5 transition-shadow hover:shadow-[0_1px_3px_rgba(60,64,67,.15),0_4px_8px_3px_rgba(60,64,67,.08)] ${
                best ? 'border-[#0b57d0] ring-1 ring-[#0b57d0]' : 'border-[#e3e3e3]'
              } ${offer.disqualified ? 'opacity-70' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <ShopLogo platform={offer.platform} size="sm" className="rounded-full" />
                  <span className="truncate text-sm font-medium text-[#1f1f1f]">{offer.platform}</span>
                </div>
                {best ? (
                  <span className="rounded-full bg-[#c4eed0] px-2.5 py-1 text-xs font-medium text-[#0d652d]">Best value</span>
                ) : offer.disqualified ? (
                  <span className="rounded-full bg-[#fce8e6] px-2.5 py-1 text-xs font-medium text-[#a50e0e]">Not for you</span>
                ) : offer.dataSource !== 'live_grounded' ? (
                  <span className="rounded-full bg-[#f1f3f4] px-2.5 py-1 text-xs text-[#5f6368]" title="Example data for this demo, not a live price.">Example</span>
                ) : null}
              </div>

              <div className="mt-4 flex gap-3">
                {offer.productPhotoUrl && (
                  <img src={offer.productPhotoUrl} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-xl border border-[#eef0f3] object-contain" />
                )}
                <div className="min-w-0">
                  <h3 className="line-clamp-2 text-[15px] leading-snug text-[#1f1f1f]">{offer.title}</h3>
                  <p className="mt-1 text-xs text-[#5f6368]">{offer.packLabel} · {offer.deliveryEta}</p>
                </div>
              </div>

              <div className="mt-4">
                <div className="font-display text-2xl text-[#1f1f1f] tabular-nums">{formatSgd(offer.landedTotalSgd)}</div>
                <div className="text-xs text-[#5f6368]">total with delivery · {offer.unitPriceLabel}</div>
              </div>

              {offer.trapsCaught.length > 0 ? (
                <ul className="mt-4 space-y-1.5">
                  {shownTraps.map((trap, i) => (
                    <li key={`${trap.code}-${i}`} title={trapExplanation(trap)}
                      className={`flex items-start gap-2 text-sm ${trap.severity === 'critical' ? 'text-[#a50e0e]' : 'text-[#8a4b00]'}`}>
                      {trap.severity === 'critical' ? <Ban className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                      <span>{trapTitle(trap)}</span>
                    </li>
                  ))}
                  {extra > 0 && <li className="pl-6 text-xs text-[#5f6368]">+{extra} more</li>}
                </ul>
              ) : (
                <p className="mt-4 flex items-center gap-2 text-sm text-[#0d652d]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> No issues found
                </p>
              )}

              <details className="group mt-4 border-t border-[#eef0f3] pt-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm text-[#444746] [&::-webkit-details-marker]:hidden">
                  Price details <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                </summary>
                <dl className="mt-3 space-y-1.5 text-sm tabular-nums">
                  <div className="flex justify-between text-[#444746]"><dt>Listed price</dt><dd>{formatSgd(offer.headlinePriceSgd)}</dd></div>
                  <div className="flex justify-between text-[#444746]"><dt>Delivery</dt><dd>{offer.shippingFeeSgd === 0 ? 'Free' : `+${formatSgd(offer.shippingFeeSgd)}`}</dd></div>
                  {(offer.gstOrFeeSgd ?? 0) > 0 && <div className="flex justify-between text-[#444746]"><dt>Fees</dt><dd>+{formatSgd(offer.gstOrFeeSgd ?? 0)}</dd></div>}
                  {offer.voucherDiscountSgd > 0 && <div className="flex justify-between text-[#0d652d]"><dt>Discount</dt><dd>−{formatSgd(offer.voucherDiscountSgd)}</dd></div>}
                  <div className="flex justify-between border-t border-[#eef0f3] pt-1.5 font-medium text-[#1f1f1f]"><dt>You pay</dt><dd>{formatSgd(offer.landedTotalSgd)}</dd></div>
                </dl>
                {offer.trapsCaught.length > 0 && (
                  <ul className="mt-3 space-y-2 text-xs leading-5 text-[#5f6368]">
                    {offer.trapsCaught.map((trap, i) => (
                      <li key={`d-${trap.code}-${i}`}><span className="font-medium text-[#1f1f1f]">{trapTitle(trap)}.</span> {trapExplanation(trap)}</li>
                    ))}
                  </ul>
                )}
              </details>

              <div className="mt-auto space-y-2 pt-4">
                {renderApproveButton(offer, 'card')}
                {offer.sourceUrl ? (
                  <a href={offer.sourceUrl} target="_blank" rel="noreferrer"
                    className={`flex h-10 w-full items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors ${
                      best && !(onApproveOffer && !offer.disqualified) ? 'bg-[#0b57d0] text-white hover:bg-[#0842a0]' : 'border border-[#c4c7c5] text-[#0b57d0] hover:bg-[#f0f4f9]'
                    }`}>
                    {storeLinkLabel(offer.platform)} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <p className="text-center text-xs text-[#80868b]">Example listing — no store link</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
