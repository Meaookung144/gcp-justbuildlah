import { ExternalLink, History, Plus, ShoppingCart, SlidersHorizontal } from 'lucide-react';

type AppView = 'discover' | 'checkout' | 'receipt';

interface NavbarProps {
  activeView: AppView;
  activeConstraintsCount: number;
  historyOpen?: boolean;
  historyCount?: number;
  onToggleHistory?: () => void;
  onOpenVault: () => void;
  onResetHome: () => void;
}

export function Navbar({
  activeView,
  activeConstraintsCount,
  historyOpen = false,
  historyCount = 0,
  onToggleHistory,
  onOpenVault,
  onResetHome,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e8eaed] bg-white/95 backdrop-blur-md">
      <div className="flex h-16 w-full items-center justify-between gap-2 px-3 sm:px-6">
        <button type="button" onClick={onResetHome} className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl text-left sm:gap-2.5" aria-label="Google Shopping home">
          <img src="/gemini-mark.svg" alt="" className="h-9 w-9 shrink-0" />
          <span className="min-w-0 leading-tight">
            <span className="flex items-center gap-1 font-display text-sm font-semibold tracking-tight text-[#202124] sm:text-base">
              Google Shopping
              <ShoppingCart className="h-4 w-4 shrink-0 text-[#1a73e8]" aria-hidden="true" />
            </span>
            <span className="hidden text-[11px] text-[#5f6368] sm:block">Powered by Gemini</span>
          </span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {activeView !== 'discover' && (
            <span className="mr-1 hidden rounded-full bg-[#f1f3f4] px-3 py-1.5 text-xs font-medium text-[#5f6368] md:inline-flex">
              {activeView === 'checkout' ? 'Checkout' : 'Receipt'}
            </span>
          )}
          {onToggleHistory && (
            <button
              type="button"
              onClick={onToggleHistory}
              aria-expanded={historyOpen}
              aria-controls="chat-history-list"
              title="Saved comparisons"
              className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors lg:hidden ${
                historyOpen
                  ? 'bg-[#e8f0fe] text-[#174ea6]'
                  : 'text-[#3c4043] hover:bg-[#f1f3f4]'
              }`}
            >
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">History</span>
              {historyCount > 0 && (
                <span className="rounded-full bg-[#e8f0fe] px-1.5 py-0.5 text-[10px] font-semibold text-[#174ea6] tabular-nums">
                  {historyCount}
                </span>
              )}
            </button>
          )}
          <button type="button" onClick={onResetHome} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 lg:hidden text-sm font-medium text-[#3c4043] transition-colors hover:bg-[#f1f3f4]" aria-label="Start a new chat" title="New chat">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New chat</span>
          </button>
          <button type="button" onClick={onOpenVault} aria-label={`Open preferences, ${activeConstraintsCount} active constraints`} title="Preferences" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#dadce0] bg-white px-3 text-sm font-medium text-[#3c4043] transition-colors hover:bg-[#f8fafd]" data-testid="open-vault-btn">
            <SlidersHorizontal className="h-4 w-4 text-[#1a73e8]" />
            <span className="hidden min-[390px]:inline">Preferences</span>
            {activeConstraintsCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e8f0fe] px-1 text-[11px] font-semibold text-[#174ea6] tabular-nums">{activeConstraintsCount}</span>}
          </button>
          <a
            href="https://github.com/Meaookung144/gcp-justbuildlah"
            target="_blank"
            rel="noreferrer"
            title="Public GitHub repository"
            className="hidden min-h-11 items-center justify-center gap-1 rounded-full px-2.5 text-xs font-medium text-[#5f6368] transition-colors hover:bg-[#f1f3f4] hover:text-[#202124] lg:inline-flex"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </header>
  );
}
