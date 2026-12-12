import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { create } from 'zustand';

export interface SnackAction {
  label: string;
  onPress: () => void;
}

interface SnackState {
  id: number;
  text: string | null;
  action: SnackAction | null;
  /** Odległość od dołu ekranu – komunikat nie może zasłaniać przycisków akcji. */
  bottom: number;
  show: (text: string, action?: SnackAction) => void;
  hide: () => void;
  setBottom: (px: number) => void;
}

/** Komunikat na dole ekranu po każdej zmianie, z akcją „Cofnij” lub „Otwórz”. */
export const useSnackbar = create<SnackState>((set) => ({
  id: 0,
  text: null,
  action: null,
  bottom: 16,
  show: (text, action) => set((s) => ({ id: s.id + 1, text, action: action ?? null })),
  hide: () => set({ text: null, action: null }),
  setBottom: (bottom) => set({ bottom }),
}));

export const showSnack = (text: string, action?: SnackAction) => useSnackbar.getState().show(text, action);

/**
 * Ustawia położenie komunikatu nad dolnym paskiem akcji ekranu, gdy ekran jest aktywny.
 * Bez tego komunikat z „Cofnij” zakrywał np. „Zrób listę zakupów” na 6 sekund.
 */
export function useSnackOffset(px: number) {
  useFocusEffect(
    useCallback(() => {
      useSnackbar.getState().setBottom(px);
    }, [px]),
  );
}

/** Wysokości dolnych elementów (dp): pasek zakładek i pasek akcji z jednym lub dwoma rzędami przycisków. */
export const SNACK = { tabs: 88, tabsWithAction: 168, actions1: 92, actions2: 148, none: 16 };
