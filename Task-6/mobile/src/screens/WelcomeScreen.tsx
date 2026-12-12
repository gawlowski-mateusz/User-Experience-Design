import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Icon, SegmentedButtons, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { profileApi } from '../api/endpoints';
import { qk, queryClient, useProfile } from '../api/queries';
import { ONBOARDING } from '../help/content';
import type { AppScreenProps } from '../navigation/types';
import { useAuth } from '../store/auth';
import { usePrefs } from '../store/prefs';
import { useAppTheme } from '../theme/theme';
import { SNACK, useSnackOffset } from '../store/snackbar';

/**
 * Ekran powitalny z instrukcją (alternatywna forma wsparcia): sześć plansz o najważniejszych zadaniach.
 * Pokazywany po pierwszym zalogowaniu; można go pominąć i obejrzeć ponownie z Profilu.
 */
export function WelcomeScreen({ navigation, route }: AppScreenProps<'Welcome'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.actions1);
  const email = useAuth((s) => s.email) ?? '';
  const setDone = usePrefs((s) => s.setOnboardingDone);
  const profile = useProfile();
  const [i, setI] = useState(0);
  const slide = ONBOARDING[i];
  const last = i === ONBOARDING.length - 1;

  const font = useMutation({
    mutationFn: (fontScale: 'STANDARD' | 'LARGE') => profileApi.update({ fontScale }),
    onSuccess: (p) => queryClient.setQueryData(qk.profile, p),
  });

  const finish = () => {
    setDone(email, true);
    if (route.params?.replay && navigation.canGoBack()) navigation.goBack();
    else navigation.reset({ index: 0, routes: [{ name: 'Tabs' }] });
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.colors.background }]}>
      <View style={styles.top}>
        <Text variant="labelLarge" style={{ color: t.colors.onSurfaceVariant }} accessibilityLiveRegion="polite">
          {i + 1} z {ONBOARDING.length}
        </Text>
        {!last && (
          <Button mode="text" onPress={finish} testID="btn-skip">
            Pomiń
          </Button>
        )}
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.circle, { backgroundColor: t.colors.primaryContainer }]}>
          <Icon source={slide.icon} size={64} color={t.colors.primary} />
        </View>
        <Text variant="headlineSmall" style={styles.title} accessibilityRole="header">
          {slide.title}
        </Text>
        <Text variant="bodyLarge" style={[styles.text, { color: t.colors.onSurfaceVariant }]}>
          {slide.text}
        </Text>
        <View style={[styles.points, { backgroundColor: t.custom.card }]}>
          {slide.points.map((p) => (
            <View key={p} style={styles.point}>
              <Icon source="check-circle-outline" size={20} color={t.colors.primary} />
              <Text variant="bodyLarge" style={styles.pointText}>
                {p}
              </Text>
            </View>
          ))}
        </View>
        {i === 0 && (
          <View style={styles.font}>
            <Text variant="titleSmall" style={styles.fontLabel}>
              Wielkość liter
            </Text>
            <SegmentedButtons
              value={profile.data?.fontScale ?? 'STANDARD'}
              onValueChange={(v) => font.mutate(v as 'STANDARD' | 'LARGE')}
              buttons={[
                { value: 'STANDARD', label: 'Standardowa' },
                { value: 'LARGE', label: 'Większa' },
              ]}
            />
          </View>
        )}
      </ScrollView>
      <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {ONBOARDING.map((s, j) => (
          <View key={s.title} style={[styles.dot, { backgroundColor: j === i ? t.colors.primary : t.colors.outlineVariant, width: j === i ? 22 : 8 }]} />
        ))}
      </View>
      <View style={styles.actions}>
        <Button mode="outlined" onPress={() => setI(i - 1)} disabled={i === 0} contentStyle={styles.btn} style={styles.back}>
          Wstecz
        </Button>
        <Button mode="contained" onPress={() => (last ? finish() : setI(i + 1))} contentStyle={styles.btn} style={styles.next} testID="btn-next">
          {last ? 'Zaczynamy' : 'Dalej'}
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, minHeight: 52 },
  content: { paddingHorizontal: 24, paddingBottom: 16, alignItems: 'center' },
  circle: { width: 128, height: 128, borderRadius: 64, alignItems: 'center', justifyContent: 'center', marginTop: 12, marginBottom: 20 },
  title: { fontWeight: '800', textAlign: 'center' },
  text: { textAlign: 'center', marginTop: 10 },
  points: { alignSelf: 'stretch', borderRadius: 14, padding: 14, marginTop: 20, gap: 10 },
  point: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  pointText: { flex: 1 },
  font: { alignSelf: 'stretch', marginTop: 20 },
  fontLabel: { marginBottom: 8, fontWeight: '700' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 12 },
  dot: { height: 8, borderRadius: 4 },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingBottom: 16 },
  btn: { minHeight: 52 },
  back: { flex: 1 },
  next: { flex: 2 },
});
