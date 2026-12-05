import type { UiProductOffer, UiSearchResponse, UiVerificationState } from './types';

const OWNER_KEY = 'cartlah-chat-owner-v1';

function ownerId(): string {
  let id = localStorage.getItem(OWNER_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(OWNER_KEY, id);
  }
  return id;
}

export interface HistorySnapshot {
  searchResult: UiSearchResponse;
  offers: UiProductOffer[];
  trace: UiVerificationState;
}

export interface HistoryItem {
  id: string;
  query: string;
  scenarioId?: string;
  createdAt: string;
  updatedAt: string;
}

async function requestHistory(path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(`/api/history${path}`, {
    ...init,
    headers: { 'x-chat-owner': ownerId(), ...init?.headers },
  });
  if (!response.ok) throw new Error(response.status === 503 ? 'Connect Neon to enable chat history.' : 'Could not load chat history.');
  return response;
}

export async function listChatHistory(): Promise<HistoryItem[]> {
  return (await requestHistory('')).json() as Promise<HistoryItem[]>;
}

export async function loadChatHistory(id: string): Promise<HistoryItem & { snapshot: HistorySnapshot }> {
  return (await requestHistory(`/${encodeURIComponent(id)}`)).json() as Promise<HistoryItem & { snapshot: HistorySnapshot }>;
}

export async function saveChatHistory(id: string | undefined, query: string, scenarioId: string | undefined, snapshot: HistorySnapshot): Promise<string> {
  const response = await requestHistory('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, query, scenarioId, snapshot }),
  });
  return ((await response.json()) as { id: string }).id;
}
