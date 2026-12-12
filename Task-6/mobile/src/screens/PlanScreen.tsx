import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Dialog, IconButton, Menu, Portal, RadioButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { errorMessage } from '../api/client';
import { planApi, profileApi } from '../api/endpoints';
import { qk, queryClient, usePlan, useProfile } from '../api/queries';
import { MEAL_TYPES, type PlanEntry, type RecipeSummary } from '../api/types';
import { RecipePickerSheet } from '../components/RecipePickerSheet';
import { TipCard } from '../components/TipCard';
import { WeekSwitcher } from '../components/WeekSwitcher';
import type { TabScreenProps } from '../navigation/types';
import { useSearchStore } from '../store/search';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';
import { dayLong, dayShort, defaultWeekOffset, fromIso, iso, isToday, today, weekDays, weekStart } from '../utils/dates';
import { capitalize } from '../utils/plural';

type Picker = { date: string; meal: string; changeId?: number } | null;

/** W6 Plan tygodnia – dni jak karteczki na lodówce (M6); „Zrób listę zakupów” jako główna akcja. */
export function PlanScreen({ navigation }: TabScreenProps<'Plan'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.tabsWithAction);
  const insets = useSafeAreaInsets();
  const profile = useProfile();
  const [offset, setOffset] = useState(defaultWeekOffset());
  const days = weekDays(offset);
  const from = iso(days[0]);
  const to = iso(days[6]);
  const plan = usePlan(from, to);
  const [picker, setPicker] = useState<Picker>(null);
  const [menuFor, setMenuFor] = useState<number | null>(null);
  const [moving, setMoving] = useState<PlanEntry | null>(null);
  const [meals, setMeals] = useState<string[]>([]);

  const configured = profile.data?.mealTypesConfigured ?? true;
  const mealTypes = profile.data?.mealTypes ?? ['Obiad'];
  useEffect(() => {
    if (profile.data) setMeals(profile.data.mealTypes);
  }, [profile.data]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: qk.planAll });

  const saveMeals = useMutation({
    mutationFn: () => profileApi.update({ mealTypes: meals, mealTypesConfigured: true }),
    onSuccess: (p) => {
      queryClient.setQueryData(qk.profile, p);
      showSnack('Zapisano. Zmienisz to w Profilu → „Posiłki w planie”.');
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const add = useMutation({
    mutationFn: ({ date, meal, recipe }: { date: string; meal: string; recipe: RecipeSummary }) => planApi.add(date, meal, recipe.id),
    onSuccess: async (res, { recipe }) => {
      await refresh();
      showSnack(`Dodano: ${recipe.name} – ${dayShort(fromIso(res.entry.date))}, ${res.entry.mealType.toLowerCase()}`, {
        label: 'Cofnij',
        onPress: async () => {
          await planApi.remove(res.entry.id);
          await refresh();
        },
      });
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const change = useMutation({
    mutationFn: ({ entry, recipe }: { entry: PlanEntry; recipe: RecipeSummary }) => planApi.update(entry.id, { recipeId: recipe.id }),
    onSuccess: async (_, { entry, recipe }) => {
      await refresh();
      showSnack(`Zmieniono na: ${recipe.name}`, {
        label: 'Cofnij',
        onPress: async () => {
          await planApi.update(entry.id, { recipeId: entry.recipeId });
          await refresh();
        },
      });
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const move = useMutation({
    mutationFn: ({ entry, date }: { entry: PlanEntry; date: string }) => planApi.update(entry.id, { date }),
    onSuccess: async (res, { entry }) => {
      await refresh();
      const text = res.swapped
        ? `Zamieniono miejscami: „${res.entry.recipeName}” (${dayShort(fromIso(res.entry.date))}) i „${res.swapped.recipeName}” (${dayShort(fromIso(res.swapped.date))})`
        : `Przeniesiono „${res.entry.recipeName}” – ${dayLong(fromIso(res.entry.date))}`;
      showSnack(text, {
        label: 'Cofnij',
        onPress: async () => {
          await planApi.update(entry.id, { date: entry.date, mealType: entry.mealType });
          await refresh();
        },
      });
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: (entry: PlanEntry) => planApi.remove(entry.id),
    onSuccess: async (_, entry) => {
      await refresh();
      showSnack('Usunięto z planu', {
        label: 'Cofnij',
        onPress: async () => {
          await planApi.add(entry.date, entry.mealType, entry.recipeId);
          await refresh();
        },
      });
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const byDay = useMemo(() => {
    const m = new Map<string, PlanEntry[]>();
    (plan.data ?? []).forEach((e) => m.set(e.date, [...(m.get(e.date) ?? []), e]));
    return m;
  }, [plan.data]);

  const onPick = (r: RecipeSummary) => {
    const p = picker!;
    setPicker(null);
    const entry = p.changeId ? plan.data?.find((e) => e.id === p.changeId) : undefined;
    if (entry) change.mutate({ entry, recipe: r });
    else add.mutate({ date: p.date, meal: p.meal, recipe: r });
  };

  const makeList = () => {
    if (!plan.data?.length) {
      showSnack('W tym tygodniu nie ma jeszcze posiłków. Dodaj je przyciskiem „+ dodaj”.');
      return;
    }
    navigation.navigate('HaveAtHome', { from, to });
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content}>
        {!configured && profile.data && (
          <View style={[styles.question, { backgroundColor: t.custom.card }]} testID="meal-question">
            <Text variant="titleMedium" style={styles.bold}>Które posiłki chcesz planować?</Text>
            <View style={styles.chips}>
              {MEAL_TYPES.map((m) => (
                <Chip mode="outlined"
                  key={m}
                  selected={meals.includes(m)}
                  showSelectedOverlay
                  onPress={() => setMeals(meals.includes(m) ? (meals.length > 1 ? meals.filter((x) => x !== m) : meals) : MEAL_TYPES.filter((x) => x === m || meals.includes(x)))}
                >
                  {m}
                </Chip>
              ))}
            </View>
            <Button mode="contained" onPress={() => saveMeals.mutate()} loading={saveMeals.isPending}>
              Gotowe
            </Button>
            <Text variant="bodySmall" style={{ color: t.colors.onSurfaceVariant, marginTop: 6 }}>
              Zmienisz to później w Profilu.
            </Text>
          </View>
        )}

        <TipCard tip="plan" onMore={() => navigation.navigate('Help', { section: 3 })} />
        <WeekSwitcher offset={offset} onChange={setOffset} />

        {plan.isLoading && <ActivityIndicator style={{ marginTop: 24 }} />}
        {plan.isError && <Text style={{ color: t.colors.error, marginTop: 12 }}>{errorMessage(plan.error)}</Text>}

        {days.map((d) => {
          const key = iso(d);
          const entries = byDay.get(key) ?? [];
          const shown = MEAL_TYPES.filter((m) => mealTypes.includes(m) || entries.some((e) => e.mealType === m));
          return (
            <View key={key} style={styles.day}>
              <Text variant="titleSmall" style={styles.dayTitle}>
                {capitalize(dayLong(d))}
                {isToday(d) ? <Text style={{ color: t.colors.primary }}>  dziś</Text> : null}
              </Text>
              {shown.map((meal) => {
                const e = entries.find((x) => x.mealType === meal);
                return (
                  <View key={meal} style={styles.slot}>
                    <Text variant="bodySmall" style={[styles.meal, { color: t.colors.onSurfaceVariant }]}>{meal}</Text>
                    {e ? (
                      <Pressable
                        onPress={() => (e.recipeAvailable ? navigation.navigate('Recipe', { id: e.recipeId }) : setMenuFor(e.id))}
                        style={[styles.note, { backgroundColor: t.custom.note, borderColor: t.custom.noteBorder }]}
                        accessibilityRole="button"
                        accessibilityLabel={`${meal}, ${dayLong(d)}: ${e.recipeName ?? 'przepis usunięty'}. Otwórz przepis`}
                      >
                        <Text variant="bodyLarge" style={[styles.noteText, { color: t.custom.onNote }]} numberOfLines={2}>
                          {e.recipeAvailable ? e.recipeName : `${e.recipeName ?? 'Przepis'} (usunięty)`}
                        </Text>
                        <Menu
                          visible={menuFor === e.id}
                          onDismiss={() => setMenuFor(null)}
                          anchor={
                            <IconButton
                              icon="dots-vertical"
                              iconColor={t.custom.onNote}
                              size={22}
                              onPress={() => setMenuFor(e.id)}
                              accessibilityLabel={`Więcej: ${e.recipeName ?? 'pozycja planu'}`}
                              testID={`note-menu-${key}-${meal}`}
                            />
                          }
                        >
                          <Menu.Item leadingIcon="swap-horizontal" title="Zmień przepis" onPress={() => { setMenuFor(null); setPicker({ date: e.date, meal: e.mealType, changeId: e.id }); }} />
                          <Menu.Item leadingIcon="calendar-arrow-right" title="Przenieś na…" onPress={() => { setMenuFor(null); setMoving(e); }} testID="menu-move" />
                          <Menu.Item leadingIcon="trash-can-outline" title="Usuń" titleStyle={{ color: t.colors.error }} onPress={() => { setMenuFor(null); remove.mutate(e); }} />
                        </Menu>
                      </Pressable>
                    ) : (
                      <Pressable
                        onPress={() => setPicker({ date: key, meal })}
                        style={[styles.add, { borderColor: t.colors.outline }]}
                        accessibilityRole="button"
                        accessibilityLabel={`Dodaj: ${meal.toLowerCase()}, ${dayLong(d)}`}
                        testID={`add-${key}-${meal}`}
                      >
                        <Text variant="bodyLarge" style={{ color: t.colors.primary }}>+ dodaj</Text>
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.actions, { backgroundColor: t.colors.background, borderTopColor: t.colors.outlineVariant }]}>
        <Button mode="contained" icon="basket-outline" onPress={makeList} contentStyle={styles.btn} testID="btn-make-list">
          Zrób listę zakupów
        </Button>
      </View>

      <RecipePickerSheet
        visible={!!picker}
        title={picker?.changeId ? 'Zmień przepis' : 'Wybierz przepis'}
        subtitle={picker ? `${picker.meal} · ${dayLong(fromIso(picker.date))}` : ''}
        onDismiss={() => setPicker(null)}
        onPick={onPick}
        onSearchOthers={() => {
          setPicker(null);
          useSearchStore.getState().setScope('OTHERS');
          navigation.navigate('Search');
          showSnack('Otwórz przepis od innych i dotknij „Do planu”.');
        }}
      />

      <MoveDialog
        entry={moving}
        onDismiss={() => setMoving(null)}
        onMove={(date) => {
          const e = moving!;
          setMoving(null);
          if (date !== e.date) move.mutate({ entry: e, date });
        }}
      />
    </View>
  );
}

/** „Przenieś na…” – pokazuje zajęte dni; zajęte miejsce zamienia się z przenoszoną karteczką. */
function MoveDialog({ entry, onDismiss, onMove }: { entry: PlanEntry | null; onDismiss: () => void; onMove: (date: string) => void }) {
  const [offset, setOffset] = useState(0);
  const [target, setTarget] = useState<string | null>(null);
  const base = entry ? fromIso(entry.date) : null;
  useEffect(() => {
    if (entry) {
      // Tydzień, w którym leży przenoszona karteczka (różnica poniedziałków w tygodniach).
      const diff = weekStart(fromIso(entry.date)).getTime() - weekStart(today()).getTime();
      setOffset(Math.round(diff / (7 * 86400000)));
      setTarget(null);
    }
  }, [entry]);
  const days = weekDays(offset);
  const plan = usePlan(iso(days[0]), iso(days[6]));
  if (!entry || !base) return null;
  return (
    <Portal>
      <Dialog visible onDismiss={onDismiss} style={{ maxHeight: '90%' }}>
        <Dialog.Title>Przenieś „{entry.recipeName}”</Dialog.Title>
        <Dialog.ScrollArea style={{ paddingHorizontal: 16 }}>
          <ScrollView>
            <Text variant="bodyMedium" style={{ marginBottom: 6 }}>
              {entry.mealType.toLowerCase()}, {dayLong(base)}
            </Text>
            <WeekSwitcher offset={offset} onChange={(o) => { setOffset(o); setTarget(null); }} />
            <RadioButton.Group value={target ?? ''} onValueChange={setTarget}>
              {days.map((d) => {
                const k = iso(d);
                const other = plan.data?.find((e) => e.date === k && e.mealType === entry.mealType && e.id !== entry.id);
                const label = `${capitalize(dayLong(d))}${k === entry.date ? ' (teraz)' : ''}${other ? `\nzajęte: ${other.recipeName} – zamienimy miejscami` : ''}`;
                return <RadioButton.Item key={k} value={k} label={label} position="leading" labelStyle={styles.radioLabel} disabled={k === entry.date} testID={`move-${k}`} />;
              })}
            </RadioButton.Group>
          </ScrollView>
        </Dialog.ScrollArea>
        <Dialog.Actions>
          <Button onPress={onDismiss}>Anuluj</Button>
          <Button mode="contained" disabled={!target} onPress={() => target && onMove(target)} testID="btn-move">
            Przenieś
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 24 },
  question: { borderRadius: 12, padding: 14, marginBottom: 12, gap: 10 },
  bold: { fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  day: { marginTop: 14 },
  dayTitle: { fontWeight: '700', marginBottom: 6 },
  slot: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  meal: { width: 92 },
  note: { flex: 1, minHeight: 48, borderRadius: 6, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 12 },
  noteText: { flex: 1 },
  add: { flex: 1, minHeight: 48, borderRadius: 6, borderWidth: 1, borderStyle: 'dashed', justifyContent: 'center', paddingHorizontal: 12 },
  actions: { borderTopWidth: StyleSheet.hairlineWidth, padding: 12 },
  btn: { minHeight: 52 },
  radioLabel: { textAlign: 'left' },
});
