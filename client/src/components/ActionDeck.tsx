import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUp, Loader2, Maximize2, Plus, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { UiScenarioPreset } from '../lib/types';
import type { PrivateVaultState } from '../lib/vault';

export const DEFAULT_SG_SCENARIOS: UiScenarioPreset[] = [
  {
    id: 'pantry-restock', badge: 'Oat milk', title: 'Find lactose-free oat milk for less',
    subtitle: 'Compare six-packs, delivery fees, and dairy ingredients.',
    query: 'Lactose-free barista oat milk 6x1L bundle Singapore delivery',
    trapPreview: 'Shipping · pack size · milk allergen',
    defaultSafePreferences: {
      allergies: ['lactose', 'dairy', "cow's milk", 'milk powder'],
      dietaryRestrictions: ['lactose-free'], maxBudgetSgd: 35, preferUnitPrice: true,
      maxDeliveryDays: 3, preferFreeShipping: true, avoidShrinkflation: true,
    }, recommended: true,
  },
  {
    id: 'baby-sensitive-care', badge: 'Baby care', title: 'Compare gentle laundry refills',
    subtitle: 'Check fragrance, pack size, and the final price.',
    query: 'Fragrance-free hypoallergenic baby laundry detergent 4x1.8L refill Singapore',
    trapPreview: 'Bulky fee · fragrance · pack size',
    defaultSafePreferences: {
      allergies: ['fragrance', 'parfum', 'paraben', 'methylisothiazolinone'],
      dietaryRestrictions: ['hypoallergenic', 'fragrance-free'], maxBudgetSgd: 42,
      preferUnitPrice: true, maxDeliveryDays: 3, preferFreeShipping: true, avoidShrinkflation: true,
    },
  },
  {
    id: 'protein-powder-sg', badge: 'Protein', title: 'Find a dairy-free protein tub',
    subtitle: 'Compare cost per 100 g and hidden dairy ingredients.',
    query: 'Dairy-free plant protein isolate 2kg tub chocolate Singapore',
    trapPreview: 'GST · unit price · whey',
    defaultSafePreferences: {
      allergies: ['lactose', 'whey', 'dairy', 'milk'],
      dietaryRestrictions: ['plant-based', 'dairy-free'], maxBudgetSgd: 68,
      preferUnitPrice: true, maxDeliveryDays: 3, preferFreeShipping: true, avoidShrinkflation: true,
    },
  },
];

const TYPING_WORDS = ['Groceries', 'Furniture', 'Baby care', 'Skincare', 'Electronics', 'Pet food', 'Kitchenware'];

function TypingWords() {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = TYPING_WORDS[wordIndex];
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setText(word);
      const t = setTimeout(() => setWordIndex((i) => (i + 1) % TYPING_WORDS.length), 2200);
      return () => clearTimeout(t);
    }
    let delay = deleting ? 45 : 95;
    if (!deleting && text === word) delay = 1600;
    if (deleting && text === '') delay = 300;
    const t = setTimeout(() => {
      if (!deleting && text === word) setDeleting(true);
      else if (deleting && text === '') {
        setDeleting(false);
        setWordIndex((i) => (i + 1) % TYPING_WORDS.length);
      } else setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1));
    }, delay);
    return () => clearTimeout(t);
  }, [text, deleting, wordIndex]);

  return (
    <span className="block min-h-[1.13em]" aria-hidden="true">
      <span className="gemini-ink inline">{text}</span>
      <span className="typing-caret" />
    </span>
  );
}

interface ActionDeckProps {
  scenarios: UiScenarioPreset[];
  activeScenarioId?: string;
  query: string;
  isBusy: boolean;
  vault: PrivateVaultState;
  onRunScenario: (scenario: UiScenarioPreset) => void;
  onRunCustomQuery: (query: string) => void;
  onOpenVault: () => void;
  onOpenQuestion: (draft: string) => void;
}

export function ActionDeck({
  scenarios, activeScenarioId, query, isBusy, vault,
  onRunScenario, onRunCustomQuery, onOpenVault, onOpenQuestion,
}: ActionDeckProps) {
  const [inputValue, setInputValue] = useState('');
  const hasConversation = Boolean(query);

  useEffect(() => { setInputValue(''); }, [query]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed && !isBusy) onRunCustomQuery(trimmed);
  };

  return (
    <section
      aria-label="Shopping chat"
      className={hasConversation
        ? 'mx-auto w-full max-w-3xl'
        : 'mx-auto flex w-full max-w-3xl flex-1 flex-col justify-end pt-8 sm:pt-14'}
    >
      {!hasConversation && (
        <div className="animate-chat-reveal mb-auto px-1 pt-5 sm:pt-8">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-[#f3f6fd] px-3 py-1.5 text-xs font-medium text-[#536578]">
            <img src="/google-g.png" alt="Google" className="h-4 w-4" />
            <span>Built with Gemini</span>
          </div>
          <h1 className="font-display text-[2.15rem] font-medium leading-[1.13] tracking-[-0.05em] sm:text-[3.5rem]">
            <span className="gemini-ink block">Hello there.</span>
            <span className="block text-[#3c4043]">What are you shopping for?</span>
            <TypingWords />
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-7 text-[#5f6368] sm:text-base">
            Ask CartLah to compare the full price, check ingredients, and find a better fit in Singapore.
          </p>
        </div>
      )}
      {!hasConversation && (
        <div className="animate-chat-reveal mb-5 mt-10 px-1 sm:mt-12" style={{ animationDelay: '90ms' }}>
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[#5f6368]"><Sparkles className="h-3.5 w-3.5 text-[#1a73e8]" /> Try an example</div>
          <div className="hide-scrollbar flex snap-x gap-2 overflow-x-auto pb-1">
            {scenarios.map((scenario) => (
              <button key={scenario.id} type="button" onClick={() => onRunScenario(scenario)}
                disabled={isBusy} data-testid={'scenario-btn-' + scenario.id}
                aria-pressed={activeScenarioId === scenario.id}
                className="group flex min-h-[88px] min-w-[205px] max-w-[220px] snap-start flex-col items-start justify-between rounded-[18px] border border-[#e3e7ed] bg-white p-3.5 text-left transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[#adc7f8] hover:bg-[#f8fafd] disabled:opacity-60 sm:flex-1">
                <span className="text-sm font-medium leading-5 text-[#30343b]">{scenario.title}</span>
                <span className="mt-2 flex items-center gap-1 text-xs text-[#1a73e8]"><Plus className="h-3.5 w-3.5" /> {scenario.badge}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit} role="search" className="rounded-[28px] border border-[#dce2eb] bg-[#f0f4f9] p-3 shadow-[0_8px_30px_-20px_rgba(60,64,67,.35)] transition-[background-color,box-shadow] duration-200 focus-within:bg-white focus-within:shadow-[0_12px_36px_-18px_rgba(26,115,232,.22)] sm:p-4">
        <label htmlFor="shopping-question" className="sr-only">Ask CartLah a shopping question</label>
        <textarea
          id="shopping-question"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          rows={hasConversation ? 1 : 2}
          placeholder={hasConversation ? 'Ask a follow-up shopping question' : 'Ask about a product, budget, or ingredient…'}
          aria-label="Search for a product in Singapore"
          data-testid="custom-search-input"
          className="max-h-36 min-h-12 w-full resize-y border-0 bg-transparent px-2 py-1 text-base leading-6 text-[#202124] outline-none placeholder:text-[#80868b] focus:ring-0 sm:px-3"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => onOpenQuestion(inputValue)} className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-xs font-medium text-[#526273] transition-colors hover:bg-[#f1f3f4] hover:text-[#202124]" aria-label="Open question popup">
              <Maximize2 className="h-3.5 w-3.5" /><span>Expand</span>
            </button>
            <button type="button" onClick={onOpenVault} className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-xs font-medium text-[#526273] transition-colors hover:bg-[#f1f3f4] hover:text-[#202124]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Preferences</span><span className="sm:hidden">Filters</span>
              <span className="rounded-full bg-[#e8f0fe] px-1.5 py-0.5 text-[10px] font-semibold text-[#174ea6]">S&#36;{vault.tier1CloudSafe.maxBudgetSgd}</span>
            </button>
          </div>
          <button type="submit" disabled={isBusy || !inputValue.trim()} data-testid="custom-search-submit" className="flex h-11 w-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-[#1a73e8] text-white transition-[background-color,transform] duration-200 hover:scale-105 hover:bg-[#1558b0] active:scale-95 disabled:bg-[#e8eaed] disabled:text-[#9aa0a6] disabled:hover:scale-100" aria-label={isBusy ? 'Comparing offers' : 'Send question'}>
            {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-5 w-5" />}
          </button>
        </div>
      </form>
      <p className="mt-2 px-2 text-center text-[11px] leading-4 text-[#80868b]">Demo only. Offers may be illustrative; checkout never places an order or charges a card.</p>
    </section>
  );
}
