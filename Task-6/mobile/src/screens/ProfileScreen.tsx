import Constants from 'expo-constants';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Avatar, Button, Checkbox, Divider, List, SegmentedButtons, Text } from 'react-native-paper';
import { useMutation } from '@tanstack/react-query';
import { errorMessage } from '../api/client';
import { profileApi } from '../api/endpoints';
import { qk, queryClient, useProfile } from '../api/queries';
import { MEAL_TYPES, type Profile } from '../api/types';
import type { AppScreenProps } from '../navigation/types';
import { useAuth } from '../store/auth';
import { usePrefs } from '../store/prefs';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';

/** W9 Profil – pory posiłków w planie, wielkość liter, motyw, pomoc i wylogowanie. */
export function ProfileScreen({ navigation }: AppScreenProps<'Profile'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.none);
  const { data: p, isLoading } = useProfile();
  const email = useAuth((s) => s.email) ?? '';
  const signOut = useAuth((s) => s.signOut);
  const resetTips = usePrefs((s) => s.resetTips);

  const update = useMutation({
    mutationFn: (patch: Partial<Profile>) => profileApi.update(patch),
    onMutate: (patch) => {
      const old = queryClient.getQueryData<Profile>(qk.profile);
      if (old) queryClient.setQueryData(qk.profile, { ...old, ...patch });
      return { old };
    },
    onSuccess: (res) => queryClient.setQueryData(qk.profile, res),
    onError: (e, _, ctx) => {
      if (ctx?.old) queryClient.setQueryData(qk.profile, ctx.old);
      showSnack(errorMessage(e));
    },
  });

  if (isLoading || !p) return <ActivityIndicator style={{ marginTop: 48 }} size="large" />;

  const toggleMeal = (m: string) => {
    const has = p.mealTypes.includes(m);
    if (has && p.mealTypes.length === 1) {
      showSnack('Zostaw co najmniej jeden posiłek.');
      return;
    }
    const next = MEAL_TYPES.filter((x) => (x === m ? !has : p.mealTypes.includes(x)));
    update.mutate({ mealTypes: next, mealTypesConfigured: true });
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.head}>
        <Avatar.Text size={56} label={(p.displayName[0] ?? 'R').toUpperCase()} style={{ backgroundColor: t.colors.primaryContainer }} color={t.colors.primary} />
        <View style={{ flex: 1 }}>
          <Text variant="titleMedium" style={styles.bold}>{p.displayName}</Text>
          <Text variant="bodyMedium" style={{ color: t.colors.onSurfaceVariant }}>{p.email}</Text>
        </View>
      </View>

      <Text variant="titleMedium" style={styles.section}>Posiłki w planie</Text>
      {MEAL_TYPES.map((m) => (
        <Checkbox.Item
          key={m}
          label={m}
          status={p.mealTypes.includes(m) ? 'checked' : 'unchecked'}
          onPress={() => toggleMeal(m)}
          position="leading"
          labelStyle={styles.left}
          style={styles.check}
          mode="android"
        />
      ))}
      <Divider style={styles.divider} />

      <Text variant="titleMedium" style={styles.section}>Wielkość liter</Text>
      <SegmentedButtons
        value={p.fontScale}
        onValueChange={(v) => update.mutate({ fontScale: v as Profile['fontScale'] })}
        buttons={[
          { value: 'STANDARD', label: 'Standardowa' },
          { value: 'LARGE', label: 'Większa' },
        ]}
      />
      <Text variant="bodyLarge" style={[styles.preview, { backgroundColor: t.custom.card }]}>
        Przykład: Wsyp mąkę do miski i dodaj jajka.
      </Text>

      <Text variant="titleMedium" style={styles.section}>Motyw</Text>
      <SegmentedButtons
        value={p.theme}
        onValueChange={(v) => update.mutate({ theme: v as Profile['theme'] })}
        buttons={[
          { value: 'SYSTEM', label: 'Jak w telefonie' },
          { value: 'LIGHT', label: 'Jasny' },
          { value: 'DARK', label: 'Ciemny' },
        ]}
      />
      <Divider style={styles.divider} />

      <Text variant="titleMedium" style={styles.section}>Pomoc</Text>
      <List.Item
        title="Instrukcja i najczęstsze pytania"
        left={(pr) => <List.Icon {...pr} icon="help-circle-outline" />}
        right={(pr) => <List.Icon {...pr} icon="chevron-right" />}
        onPress={() => navigation.navigate('Help')}
        style={styles.item}
        testID="btn-help"
      />
      <List.Item
        title="Obejrzyj ponownie ekran powitalny"
        left={(pr) => <List.Icon {...pr} icon="presentation-play" />}
        onPress={() => navigation.navigate('Welcome', { replay: true })}
        style={styles.item}
      />
      <List.Item
        title="Pokaż ponownie wskazówki na ekranach"
        left={(pr) => <List.Icon {...pr} icon="lightbulb-on-outline" />}
        onPress={() => {
          resetTips(email);
          showSnack('Wskazówki pojawią się ponownie na ekranach.');
        }}
        style={styles.item}
      />
      <Divider style={styles.divider} />

      <Button mode="outlined" icon="logout" onPress={() => signOut()} contentStyle={styles.btn} style={styles.logout} testID="btn-logout">
        Wyloguj się
      </Button>
      <Text variant="bodySmall" style={[styles.version, { color: t.colors.onSurfaceVariant }]}>
        RecipeBox {Constants.expoConfig?.version ?? '1.0.0'}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8 },
  bold: { fontWeight: '700' },
  section: { fontWeight: '700', marginTop: 16, marginBottom: 6 },
  check: { paddingHorizontal: 0, minHeight: 48 },
  left: { textAlign: 'left' },
  divider: { marginTop: 16 },
  preview: { marginTop: 8, padding: 10, borderRadius: 10, overflow: 'hidden' },
  item: { paddingHorizontal: 0, minHeight: 52 },
  btn: { minHeight: 52 },
  logout: { marginTop: 20 },
  version: { textAlign: 'center', marginTop: 16 },
});
