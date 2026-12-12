import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type TabName = 'Book' | 'Search' | 'Plan' | 'Shopping';

/** Postęp gotowania zapamiętany po wyjściu z trybu „Gotuję” (poprawka R17). */
export interface CookingProgress {
  recipeId: number;
  recipeName: string;
  step: number;
  stepCount: number;
  /** Czas zakończenia minutnika (ms od 1970) albo null. */
  timerEnd: number | null;
  timerStep: number | null;
  notificationId: string | null;
}

interface PrefsState {
  lastTab: TabName;
  /** Wskazówki zamknięte przyciskiem „Rozumiem” – klucz: e-mail + nazwa wskazówki. */
  seenTips: Record<string, boolean>;
  /** Konta, które obejrzały ekran powitalny. */
  onboardingDone: Record<string, boolean>;
  cooking: Record<string, CookingProgress>;
  /** „Ukryj kupione” na liście zakupów (poprawka R16). */
  hideChecked: boolean;
  setLastTab: (t: TabName) => void;
  dismissTip: (email: string, tip: string) => void;
  resetTips: (email: string) => void;
  setOnboardingDone: (email: string, done: boolean) => void;
  saveCooking: (p: CookingProgress) => void;
  clearCooking: (recipeId: number) => void;
  setHideChecked: (v: boolean) => void;
}

/** Ustawienia zapisywane na urządzeniu (AsyncStorage), niezależne od serwera. */
export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      lastTab: 'Book',
      seenTips: {},
      onboardingDone: {},
      cooking: {},
      hideChecked: false,
      setLastTab: (t) => set({ lastTab: t }),
      dismissTip: (email, tip) => set((s) => ({ seenTips: { ...s.seenTips, [`${email}:${tip}`]: true } })),
      resetTips: (email) =>
        set((s) => ({
          seenTips: Object.fromEntries(Object.entries(s.seenTips).filter(([k]) => !k.startsWith(`${email}:`))),
        })),
      setOnboardingDone: (email, done) =>
        set((s) => ({ onboardingDone: { ...s.onboardingDone, [email]: done } })),
      saveCooking: (p) => set((s) => ({ cooking: { ...s.cooking, [String(p.recipeId)]: p } })),
      clearCooking: (recipeId) =>
        set((s) => {
          const next = { ...s.cooking };
          delete next[String(recipeId)];
          return { cooking: next };
        }),
      setHideChecked: (v) => set({ hideChecked: v }),
    }),
    { name: 'recipebox.prefs', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
