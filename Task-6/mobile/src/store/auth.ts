import { create } from 'zustand';
import type { AuthResponse } from '../api/types';
import { secureStorage } from './secureStorage';

const KEY = 'recipebox.session';

interface AuthState {
  hydrated: boolean;
  token: string | null;
  email: string | null;
  displayName: string | null;
  /** Komunikat pokazywany na ekranie startowym po wylogowaniu z powodu wygaśnięcia sesji. */
  notice: string | null;
  hydrate: () => Promise<void>;
  signIn: (r: AuthResponse) => Promise<void>;
  signOut: (notice?: string) => Promise<void>;
  clearNotice: () => void;
}

/** Sesja użytkownika: token zapamiętany na urządzeniu, więc nie trzeba logować się przy każdym uruchomieniu. */
export const useAuth = create<AuthState>((set) => ({
  hydrated: false,
  token: null,
  email: null,
  displayName: null,
  notice: null,
  async hydrate() {
    try {
      const raw = await secureStorage.get(KEY);
      if (raw) {
        const s = JSON.parse(raw) as AuthResponse;
        set({ token: s.token, email: s.email, displayName: s.displayName });
      }
    } catch {
      // uszkodzony zapis – użytkownik zaloguje się ponownie
    }
    set({ hydrated: true });
  },
  async signIn(r) {
    await secureStorage.set(KEY, JSON.stringify(r));
    set({ token: r.token, email: r.email, displayName: r.displayName, notice: null });
  },
  async signOut(notice) {
    await secureStorage.remove(KEY);
    set({ token: null, email: null, displayName: null, notice: notice ?? null });
  },
  clearNotice: () => set({ notice: null }),
}));
