import { create } from 'zustand';
import type { Category, SearchScope } from '../api/types';

/** Szybkie filtry z progami, które można zmienić (poprawka R06). */
export interface Filters {
  maxTime: number | null;
  maxKcal: number | null;
  minProtein: number | null;
  category: Category | null;
}

export const DEFAULT_THRESHOLDS = { maxTime: 30, maxKcal: 600, minProtein: 30 };

interface SearchState {
  text: string;
  tokens: string[];
  filters: Filters;
  scope: SearchScope;
  setText: (t: string) => void;
  addTokens: (t: string[]) => void;
  removeToken: (i: number) => void;
  setFilter: <K extends keyof Filters>(k: K, v: Filters[K]) => void;
  setScope: (s: SearchScope) => void;
  clear: () => void;
}

const empty: Filters = { maxTime: null, maxKcal: null, minProtein: null, category: null };

/** Aktywne wyszukiwanie i filtry (Zustand) – zostają po przejściu do przepisu i powrocie. */
export const useSearchStore = create<SearchState>((set) => ({
  text: '',
  tokens: [],
  filters: empty,
  scope: 'ALL',
  setText: (text) => set({ text }),
  addTokens: (t) =>
    set((s) => {
      const next = [...s.tokens];
      for (const w of t.map((x) => x.trim()).filter(Boolean)) {
        if (!next.some((x) => x.toLowerCase() === w.toLowerCase())) next.push(w);
      }
      return { tokens: next };
    }),
  removeToken: (i) => set((s) => ({ tokens: s.tokens.filter((_, j) => j !== i) })),
  setFilter: (k, v) => set((s) => ({ filters: { ...s.filters, [k]: v } })),
  setScope: (scope) => set({ scope }),
  clear: () => set({ text: '', tokens: [], filters: empty }),
}));
