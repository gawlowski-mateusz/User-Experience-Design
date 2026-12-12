import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Dialog, Icon, Portal, ProgressBar, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import { useRecipe } from '../api/queries';
import { HeaderButton } from '../components/HeaderButton';
import { TipCard } from '../components/TipCard';
import type { AppScreenProps } from '../navigation/types';
import { usePrefs } from '../store/prefs';
import { useAppTheme } from '../theme/theme';
import { useSnackOffset } from '../store/snackbar';
import { formatQuantity, stepIngredients, stepTimer } from '../utils/ingredients';
import { cancelTimerNotification, scheduleTimerNotification, vibrateTimerEnd } from '../utils/notifications';

/** Ekran nie gaśnie podczas gotowania (expo-keep-awake); w przeglądarce blokada nie jest potrzebna. */
const useKeepScreenOn = Platform.OS === 'web' ? () => undefined : useKeepAwake;

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * W8 „Gotuję” – podstawka na książkę kucharską (M10): jeden krok to jedna strona, duży tekst i duże przyciski.
 * Wyjście pyta o potwierdzenie, a krok i minutnik zostają zapamiętane (poprawka R17).
 */
export function CookingScreen({ navigation, route }: AppScreenProps<'Cooking'>) {
  useKeepScreenOn();
  const t = useAppTheme();
  useSnackOffset(120);
  const { id } = route.params;
  const { data: r } = useRecipe(id);
  const saved = usePrefs.getState().cooking[String(id)];
  const saveCooking = usePrefs((s) => s.saveCooking);
  const clearCooking = usePrefs((s) => s.clearCooking);

  const [step, setStep] = useState(saved?.step ?? 0);
  const [timerEnd, setTimerEnd] = useState<number | null>(saved?.timerEnd ?? null);
  const [timerStep, setTimerStep] = useState<number | null>(saved?.timerStep ?? null);
  const [notificationId, setNotificationId] = useState<string | null>(saved?.notificationId ?? null);
  const [now, setNow] = useState(Date.now());
  const [confirm, setConfirm] = useState<null | (() => void)>(null);
  const finishing = useRef(false);
  const alarmed = useRef(false);

  const n = r?.steps.length ?? 0;
  const current = r?.steps[Math.min(step, Math.max(0, n - 1))];
  const needed = useMemo(() => (r && current ? stepIngredients(current, r.ingredients) : []), [r, current]);
  const minutes = current ? stepTimer(current) : null;
  const left = timerEnd ? timerEnd - now : 0;
  const timerDone = timerEnd !== null && left <= 0;

  // Zapis postępu przy każdej zmianie – po wyjściu karta przepisu proponuje „Kontynuuj od kroku…”.
  useEffect(() => {
    if (!r || finishing.current) return;
    saveCooking({ recipeId: r.id, recipeName: r.name, step, stepCount: n, timerEnd, timerStep, notificationId });
  }, [r, step, n, timerEnd, timerStep, notificationId, saveCooking]);

  useEffect(() => {
    if (!timerEnd) return;
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  }, [timerEnd]);

  useEffect(() => {
    if (timerDone && !alarmed.current) {
      alarmed.current = true;
      vibrateTimerEnd();
    }
  }, [timerDone]);

  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        if (finishing.current) return;
        e.preventDefault();
        setConfirm(() => () => navigation.dispatch(e.data.action));
      }),
    [navigation],
  );

  const next = () => setStep((s) => Math.min(s + 1, n - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));
  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
      onPanResponderRelease: (_, g) => {
        if (g.dx < -60) next();
        else if (g.dx > 60) back();
      },
    }),
  ).current;

  const startTimer = async () => {
    if (!minutes || !r) return;
    await cancelTimerNotification(notificationId);
    const end = Date.now() + minutes * 60_000;
    alarmed.current = false;
    setNow(Date.now());
    setTimerEnd(end);
    setTimerStep(step);
    setNotificationId(await scheduleTimerNotification(minutes * 60, r.name, step + 1));
  };

  const stopTimer = async () => {
    await cancelTimerNotification(notificationId);
    setTimerEnd(null);
    setTimerStep(null);
    setNotificationId(null);
  };

  const finish = async () => {
    finishing.current = true;
    await cancelTimerNotification(notificationId);
    clearCooking(id);
    navigation.replace('CookingDone', { id });
  };

  if (!r || !current) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  const last = step === n - 1;
  const stepText = { fontSize: 26 * t.scale, lineHeight: 34 * t.scale };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.colors.background }]} {...swipe.panHandlers}>
      <View style={styles.top}>
        <View style={styles.titleRow}>
          <HeaderButton icon="close" label="Zamknij" onPress={() => navigation.goBack()} testID="btn-close" />
          <Text variant="titleMedium" style={styles.title} numberOfLines={1}>Gotuję: {r.name}</Text>
          {timerEnd && (
            <View style={[styles.timerChip, { backgroundColor: timerDone ? t.colors.error : t.colors.primaryContainer }]}>
              <Icon source="timer-outline" size={16} color={timerDone ? t.colors.onError : t.colors.onPrimaryContainer} />
              <Text variant="labelLarge" style={{ color: timerDone ? t.colors.onError : t.colors.onPrimaryContainer, fontWeight: '700' }}>
                {timerDone ? 'koniec' : mmss(left)}
              </Text>
            </View>
          )}
        </View>
        <Text variant="titleMedium" style={[styles.stepNo, { color: t.colors.primary }]} accessibilityLiveRegion="polite">
          Krok {step + 1} z {n}
        </Text>
        <ProgressBar progress={(step + 1) / n} style={styles.progress} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <TipCard tip="cooking" />
        <Text style={[styles.stepText, stepText, { color: t.colors.onSurface }]} accessibilityRole="text">
          {current.text}
        </Text>
        {needed.length > 0 && (
          <View style={[styles.need, { backgroundColor: t.custom.card }]}>
            <Text variant="labelLarge" style={{ color: t.colors.onSurfaceVariant }}>Potrzebujesz:</Text>
            {needed.map((i) => (
              <Text key={i.name} style={[styles.needItem, { fontSize: 20 * t.scale, color: t.colors.onSurface }]}>
                • {i.name} {formatQuantity(i)}
              </Text>
            ))}
          </View>
        )}
        {timerDone && (
          <View style={[styles.alarm, { backgroundColor: t.colors.errorContainer }]}>
            <Text variant="titleLarge" style={{ color: t.colors.onErrorContainer, fontWeight: '800' }}>Czas minął!</Text>
            <Text variant="bodyLarge" style={{ color: t.colors.onErrorContainer }}>Minutnik z kroku {(timerStep ?? 0) + 1}.</Text>
            <Button mode="contained" onPress={stopTimer} style={{ marginTop: 8 }}>Wyłącz minutnik</Button>
          </View>
        )}
        {minutes && !timerDone ? (
          timerEnd && timerStep === step ? (
            <Button mode="outlined" icon="timer-outline" onPress={stopTimer} contentStyle={styles.timerBtn} labelStyle={styles.timerLabel} style={styles.timerOuter}>
              Minutnik {mmss(left)} – zatrzymaj
            </Button>
          ) : (
            <Button mode="outlined" icon="timer-outline" onPress={startTimer} contentStyle={styles.timerBtn} labelStyle={styles.timerLabel} style={styles.timerOuter} testID="btn-timer">
              {timerEnd ? `Nowy minutnik ${minutes}:00` : `Włącz minutnik ${String(minutes).padStart(2, '0')}:00`}
            </Button>
          )
        ) : null}
      </ScrollView>

      <View style={styles.bottom}>
        <Text variant="bodySmall" style={[styles.hint, { color: t.colors.onSurfaceVariant }]}>
          {Platform.OS === 'web' ? '' : 'Ekran nie gaśnie · '}przesuń palcem w lewo = dalej
        </Text>
        <View style={styles.row}>
          <Button mode="outlined" icon="chevron-left" onPress={back} disabled={step === 0} style={styles.backBtn} contentStyle={styles.big} labelStyle={styles.bigLabel}>
            Wstecz
          </Button>
          <Button
            mode="contained"
            icon={last ? 'check' : 'chevron-right'}
            onPress={last ? finish : next}
            style={styles.nextBtn}
            contentStyle={[styles.big, !last && { flexDirection: 'row-reverse' }]}
            labelStyle={styles.bigLabel}
            testID={last ? 'btn-finish' : 'btn-next-step'}
          >
            {last ? 'Zakończ' : 'Dalej'}
          </Button>
        </View>
      </View>

      <Portal>
        <Dialog visible={!!confirm} onDismiss={() => setConfirm(null)}>
          <Dialog.Title>Przerwać gotowanie?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyLarge">
              Zapamiętamy krok {step + 1}{timerEnd && !timerDone ? ' i działający minutnik' : ''}. Wrócisz do nich z karty przepisu („Kontynuuj od kroku {step + 1}”).
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirm(null)}>Gotuj dalej</Button>
            <Button
              mode="contained"
              onPress={() => {
                const a = confirm;
                finishing.current = true;
                setConfirm(null);
                a?.();
              }}
              testID="btn-confirm-close"
            >
              Przerwij
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  top: { paddingHorizontal: 12, paddingTop: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flex: 1, fontWeight: '600' },
  timerChip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 4 },
  stepNo: { fontWeight: '800', marginTop: 6, marginLeft: 4 },
  progress: { height: 6, borderRadius: 3, marginTop: 6 },
  body: { padding: 16, paddingBottom: 24 },
  stepText: { fontWeight: '700', marginBottom: 14 },
  need: { borderRadius: 12, padding: 14, gap: 2, marginBottom: 14 },
  needItem: { fontWeight: '700' },
  alarm: { borderRadius: 12, padding: 14, marginBottom: 14 },
  timerOuter: { borderRadius: 30 },
  timerBtn: { minHeight: 56 },
  timerLabel: { fontSize: 18 },
  bottom: { paddingHorizontal: 16, paddingBottom: 12 },
  hint: { textAlign: 'center', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 10 },
  backBtn: { flex: 1 },
  nextBtn: { flex: 1.5 },
  big: { minHeight: 64, paddingHorizontal: 4 },
  bigLabel: { fontSize: 20, lineHeight: 26, marginHorizontal: 14 },
});
