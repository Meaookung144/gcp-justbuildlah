import { useEffect, useState } from 'react';
import { Menu, MessageSquare, Plus, X } from 'lucide-react';
import type { HistoryItem } from '../lib/history';

const COLLAPSED_KEY = 'cartlah-sidebar-collapsed-v1';

interface HistorySidebarProps {
  items: HistoryItem[];
  error: string | null;
  activeId: string | null;
  /** Mobile drawer state (below lg). Desktop sidebar is always rendered. */
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelect: (id: string) => void;
  onNewChat: () => void;
}

function groupLabel(iso: string): string {
  const date = new Date(iso);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const diffDays = (startOfToday.getTime() - date.getTime()) / 86_400_000;
  if (diffDays <= 0) return 'Today';
  if (diffDays <= 1) return 'Yesterday';
  if (diffDays <= 7) return 'Previous 7 days';
  if (diffDays <= 30) return 'Previous 30 days';
  return 'Older';
}

function groupItems(items: HistoryItem[]): Array<[string, HistoryItem[]]> {
  const groups = new Map<string, HistoryItem[]>();
  for (const item of items) {
    const label = groupLabel(item.updatedAt);
    const list = groups.get(label) ?? [];
    list.push(item);
    groups.set(label, list);
  }
  return [...groups.entries()];
}

function HistoryList({ items, error, activeId, onSelect }: Pick<HistorySidebarProps, 'items' | 'error' | 'activeId' | 'onSelect'>) {
  if (error) return <p role="status" className="px-3 py-2 text-xs text-[#5f6368]">{error}</p>;
  if (items.length === 0) return <p className="px-3 py-2 text-xs text-[#5f6368]">No saved chats yet.</p>;
  return (
    <>
      {groupItems(items).map(([label, group]) => (
        <section key={label} className="mb-3">
          <h3 className="px-3 pb-1 pt-2 text-xs font-medium text-[#5f6368]">{label}</h3>
          <ul>
            {group.map((item) => {
              const active = item.id === activeId;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(item.id)}
                    title={item.query}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-left text-sm transition-colors ${
                      active ? 'bg-[#d3e3fd] font-medium text-[#041e49]' : 'text-[#1f1f1f] hover:bg-[#e9eef6]'
                    }`}
                  >
                    <MessageSquare className="h-4 w-4 shrink-0 text-[#5f6368]" aria-hidden="true" />
                    <span className="truncate">{item.query}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

export function HistorySidebar({ items, error, activeId, mobileOpen, onCloseMobile, onSelect, onNewChat }: HistorySidebarProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() => localStorage.getItem(COLLAPSED_KEY) === '1');

  useEffect(() => {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? '1' : '0');
  }, [collapsed]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCloseMobile(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop: persistent, collapsible left rail (Gemini-style) */}
      <aside
        id="chat-history-list"
        aria-label="Chat history"
        className={`sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 flex-col border-r border-[#e8eaed] bg-[#f8fafd] transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-[72px]' : 'w-72'
        }`}
      >
        <div className="flex flex-col gap-1 p-3">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Expand menu' : 'Collapse menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#444746] transition-colors hover:bg-[#e9eef6]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onNewChat}
            title="New chat"
            className={`mt-2 inline-flex h-11 items-center gap-3 rounded-full text-sm font-medium text-[#444746] transition-colors hover:bg-[#e9eef6] ${
              collapsed ? 'w-11 justify-center' : 'w-fit bg-[#e9eef6] px-4 hover:bg-[#dde3ea]'
            }`}
          >
            <Plus className="h-5 w-5 shrink-0" />
            {!collapsed && <span>New chat</span>}
          </button>
        </div>
        {!collapsed && (
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
            <h2 className="px-3 pb-1 pt-2 text-sm font-medium text-[#1f1f1f]">Recent</h2>
            <HistoryList items={items} error={error} activeId={activeId} onSelect={onSelect} />
          </div>
        )}
      </aside>

      {/* Mobile: slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Chat history">
          <button type="button" aria-label="Close history" onClick={onCloseMobile} className="absolute inset-0 bg-black/30" />
          <div className="absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col bg-[#f8fafd] shadow-xl">
            <div className="flex items-center justify-between p-3">
              <button
                type="button"
                onClick={() => { onNewChat(); onCloseMobile(); }}
                className="inline-flex h-11 items-center gap-3 rounded-full bg-[#e9eef6] px-4 text-sm font-medium text-[#444746] hover:bg-[#dde3ea]"
              >
                <Plus className="h-5 w-5" />
                New chat
              </button>
              <button type="button" onClick={onCloseMobile} aria-label="Close history" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#444746] hover:bg-[#e9eef6]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
              <h2 className="px-3 pb-1 pt-2 text-sm font-medium text-[#1f1f1f]">Recent</h2>
              <HistoryList items={items} error={error} activeId={activeId} onSelect={onSelect} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
