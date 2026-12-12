import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, useColorScheme, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useProfile, queryClient } from './src/api/queries';
import { AppSnackbar } from './src/components/AppSnackbar';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useAuth } from './src/store/auth';
import { usePrefs } from './src/store/prefs';
import { makeTheme, navigationTheme } from './src/theme/theme';
import './src/utils/notifications';

/** Motyw i wielkość liter pochodzą z profilu (W9); przed zalogowaniem – z ustawień systemu. */
function ThemedApp() {
  const system = useColorScheme();
  const token = useAuth((s) => s.token);
  const profile = useProfile(!!token);
  const p = token ? profile.data : undefined;
  const dark = p?.theme === 'DARK' || ((p?.theme ?? 'SYSTEM') === 'SYSTEM' && system === 'dark');
  const theme = makeTheme(dark, p?.fontScale === 'LARGE');
  return (
    <PaperProvider theme={theme}>
      <NavigationContainer theme={navigationTheme(theme, dark)}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <RootNavigator />
      </NavigationContainer>
      <AppSnackbar />
    </PaperProvider>
  );
}

export default function App() {
  const hydrated = useAuth((s) => s.hydrated);
  const [prefsReady, setPrefsReady] = useState(usePrefs.persist.hasHydrated());

  useEffect(() => {
    const unsub = usePrefs.persist.onFinishHydration(() => setPrefsReady(true));
    setPrefsReady(usePrefs.persist.hasHydrated());
    return unsub;
  }, []);

  useEffect(() => {
    useAuth.getState().hydrate();
    // Po wylogowaniu usuwamy dane poprzedniego konta z pamięci podręcznej.
    return useAuth.subscribe((s, prev) => {
      if (prev.token && !s.token) queryClient.clear();
    });
  }, []);

  if (!hydrated || !prefsReady) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#A8432C" />
      </View>
    );
  }
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemedApp />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
});
