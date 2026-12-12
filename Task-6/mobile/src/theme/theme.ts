import { DarkTheme as NavDark, DefaultTheme as NavLight, type Theme as NavTheme } from '@react-navigation/native';
import { MD3DarkTheme, MD3LightTheme, configureFonts, useTheme, type MD3Theme } from 'react-native-paper';

/**
 * Paleta z zadania 4: akcent terakotowy #A8432C (kontrast z białym ok. 6:1), tło kart w odcieniu papieru,
 * karteczki planu w kolorze jasnożółtym. W trybie ciemnym te same role kolorów w ciemnych odcieniach.
 */
const light = {
  primary: '#A8432C',
  onPrimary: '#FFFFFF',
  primaryContainer: '#F6E3DC',
  onPrimaryContainer: '#5A1F12',
  secondary: '#7A5A4E',
  secondaryContainer: '#F6E3DC',
  onSecondaryContainer: '#5A1F12',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceVariant: '#F4F1EC',
  onSurface: '#222222',
  onSurfaceVariant: '#5E5E5E',
  outline: '#8F8A84',
  outlineVariant: '#D6D0C7',
  error: '#B3261E',
  elevation: { level0: 'transparent', level1: '#FBF8F5', level2: '#F7F2EE', level3: '#F4EEE9', level4: '#F2EBE6', level5: '#EFE7E1' },
};

const dark = {
  primary: '#FFB59C',
  onPrimary: '#5A1B0B',
  primaryContainer: '#7A2E1C',
  onPrimaryContainer: '#FFDBD0',
  secondary: '#E7BDB0',
  secondaryContainer: '#5D3F36',
  onSecondaryContainer: '#FFDBD0',
  background: '#1C1A18',
  surface: '#1C1A18',
  surfaceVariant: '#2E2A27',
  onSurface: '#EDE7E2',
  onSurfaceVariant: '#CFC6BE',
  outline: '#A0978F',
  outlineVariant: '#4A443F',
  error: '#FFB4AB',
  elevation: { level0: 'transparent', level1: '#25221F', level2: '#2A2623', level3: '#2F2B27', level4: '#312C29', level5: '#34302C' },
};

const customLight = {
  note: '#FFF3B0',
  noteBorder: '#E9D98A',
  onNote: '#2B2600',
  info: '#2F5D8A',
  infoBg: '#E6EEF7',
  success: '#2E7D32',
  card: '#F4F1EC',
  strike: '#8A847C',
  thumbIcon: '#8A6F5A',
  categories: { SNIADANIE: '#E1EED6', ZUPA: '#F3D9B1', OBIAD: '#F6E3DC', DESER: '#F2D7E4', KOLACJA: '#DCE6F2' },
};

const customDark: typeof customLight = {
  note: '#4A4320',
  noteBorder: '#6B6130',
  onNote: '#FFF6C9',
  info: '#A9C8EC',
  infoBg: '#22313F',
  success: '#8BD48F',
  card: '#2E2A27',
  strike: '#8F877F',
  thumbIcon: '#D9C2AF',
  categories: { SNIADANIE: '#33402B', ZUPA: '#4A3A22', OBIAD: '#4A2E26', DESER: '#46303B', KOLACJA: '#2B3646' },
};

export type AppTheme = MD3Theme & { custom: typeof customLight; scale: number };

/** Motyw aplikacji. {@code large} – ustawienie „Większa” wielkość liter w profilu (persona seniora). */
export function makeTheme(isDark: boolean, large: boolean): AppTheme {
  const base = isDark ? MD3DarkTheme : MD3LightTheme;
  const scale = large ? 1.2 : 1;
  const fontConfig = Object.fromEntries(
    Object.entries(base.fonts).map(([variant, f]) => {
      const font = f as { fontSize?: number; lineHeight?: number };
      return [
        variant,
        font.fontSize
          ? { ...f, fontSize: Math.round(font.fontSize * scale), lineHeight: Math.round((font.lineHeight ?? font.fontSize * 1.3) * scale) }
          : f,
      ];
    }),
  );
  return {
    ...base,
    roundness: 3,
    colors: { ...base.colors, ...(isDark ? dark : light) },
    fonts: configureFonts({ config: fontConfig as never }),
    custom: isDark ? customDark : customLight,
    scale,
  };
}

export function navigationTheme(t: AppTheme, isDark: boolean): NavTheme {
  const base = isDark ? NavDark : NavLight;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: t.colors.primary,
      background: t.colors.background,
      card: t.colors.background,
      text: t.colors.onSurface,
      border: t.colors.outlineVariant,
      notification: t.colors.primary,
    },
  };
}

export const useAppTheme = () => useTheme<AppTheme>();
