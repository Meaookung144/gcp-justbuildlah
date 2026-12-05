// Turns the verifier's technical labels into short, plain-language copy for shoppers.

import type { PythonAuditCheck, UiProductOffer, UiTrap } from './types';

export function formatSgd(n: number): string {
  return `S$${n.toFixed(2)}`;
}

function firstAmount(text: string): string | undefined {
  return text.match(/S\$\s?(\d+(?:\.\d+)?)/)?.[1];
}

export function trapTitle(trap: UiTrap): string {
  const amount = firstAmount(trap.label);
  switch (trap.code) {
    case 'incompatible_unit':
      return "Sold in a different unit, so it can't be compared";
    case 'hidden_shipping':
      return amount ? `S$${amount} delivery fee` : 'High delivery fee';
    case 'hidden_gst_or_fee':
      return amount ? `S$${amount} in extra fees` : 'Extra fees at checkout';
    case 'shrinkflation': {
      const pct = trap.label.match(/(\d+)%/)?.[1];
      return pct ? `Smaller pack (${pct}% less)` : 'Smaller pack than usual';
    }
    case 'allergen_violation': {
      const what = trap.label.split(':')[1]?.trim();
      return what ? `Contains ${what}` : 'Contains something you avoid';
    }
    case 'budget_exceeded':
      return amount ? `S$${amount} over your budget` : 'Over your budget';
    default:
      return trap.label;
  }
}

export function trapExplanation(trap: UiTrap): string {
  switch (trap.code) {
    case 'incompatible_unit':
      return 'This listing measures its size differently from the others, so a fair price-per-unit comparison isn’t possible.';
    case 'hidden_shipping':
      return 'The listed price looks low, but delivery adds a lot to what you’d actually pay.';
    case 'hidden_gst_or_fee':
      return 'GST or service fees are added at checkout, raising the total.';
    case 'shrinkflation':
      return 'You get noticeably less product than the other packs, so it costs more for the same amount.';
    case 'allergen_violation':
      return 'The ingredient list includes something on your avoid list, so we left it out.';
    case 'budget_exceeded':
      return 'The total with delivery and fees is above the budget in your preferences.';
    default:
      return trap.detail;
  }
}

const CHECK_COPY: Record<string, { title: string; body: string }> = {
  landed_sgd_recalc: {
    title: 'Added up the real total',
    body: 'Listed price plus delivery and fees, minus any discount.',
  },
  unit_price_normalization: {
    title: 'Compared price per unit',
    body: 'So different pack sizes are compared fairly.',
  },
  allergen_ingredient_scan: {
    title: 'Read the ingredient lists',
    body: 'Looked for anything on your avoid list.',
  },
  zero_pii_sandbox_boundary: {
    title: 'Kept your details private',
    body: 'Only your preferences were used — never your name or address.',
  },
};

export function checkCopy(check: PythonAuditCheck): { title: string; body: string } {
  return CHECK_COPY[check.checkId] ?? { title: check.label, body: '' };
}

export function bestPickReason(winner: UiProductOffer, others: UiProductOffer[], savings?: number): string {
  const parts: string[] = [];
  parts.push('Lowest total once delivery and fees are included');
  if (winner.trapsCaught.length === 0) parts.push('and it matches your preferences');
  let sentence = parts.join(' ') + '.';
  const flagged = others.filter((o) => o.id !== winner.id && o.trapsCaught.length > 0).length;
  if (savings && savings > 0) {
    sentence += ` You save about ${formatSgd(savings)} compared with the cheapest-looking listing.`;
  } else if (flagged > 0) {
    sentence += ` ${flagged} other ${flagged === 1 ? 'offer had' : 'offers had'} a catch.`;
  }
  return sentence;
}
