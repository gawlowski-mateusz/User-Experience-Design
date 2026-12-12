import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Dialog, Portal, RadioButton, Text } from 'react-native-paper';
import { useMutation } from '@tanstack/react-query';
import { planApi } from '../api/endpoints';
import { errorMessage } from '../api/client';
import { invalidateRecipes, qk, queryClient, usePlan, useProfile } from '../api/queries';
import { showSnack } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';
import { capitalize } from '../utils/plural';
import { dayLong, dayShort, defaultWeekOffset, fromIso, iso, weekDays } from '../utils/dates';
import { WeekSwitcher } from './WeekSwitcher';

interface Props {
  visible: boolean;
  recipeId: number;
  recipeName: string;
  onDismiss: () => void;
  /** Wywoływane, gdy przepis od innych został zapisany w książce (R10) – przekazuje id kopii. */
  onCopied?: (copyId: number) => void;
}

/** „Do planu” z karty przepisu: wybór tygodnia, dnia i posiłku. Zajęte miejsca są oznaczone. */
export function AddToPlanDialog({ visible, recipeId, recipeName, onDismiss, onCopied }: Props) {
  const t = useAppTheme();
  const profile = useProfile();
  const [offset, setOffset] = useState(defaultWeekOffset());
  const days = weekDays(offset);
  const from = iso(days[0]);
  const to = iso(days[6]);
  const plan = usePlan(from, to);
  const meals = profile.data?.mealTypes ?? ['Obiad'];
  const [date, setDate] = useState<string | null>(null);
  const [meal, setMeal] = useState<string>('Obiad');

  useEffect(() => {
    if (visible) {
      setDate(null);
      setMeal(meals.includes('Obiad') ? 'Obiad' : meals[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const occupied = useMemo(() => {
    const m = new Map<string, string>();
    (plan.data ?? []).forEach((e) => {
      if (e.mealType === meal) m.set(e.date, e.recipeName ?? 'przepis usunięty');
    });
    return m;
  }, [plan.data, meal]);

  const add = useMutation({
    mutationFn: () => planApi.add(date!, meal, recipeId),
    onSuccess: async (res) => {
      onDismiss();
      await queryClient.invalidateQueries({ queryKey: qk.planAll });
      if (res.copiedToBook) {
        await invalidateRecipes();
        onCopied?.(res.entry.recipeId);
      }
      const replaced = res.replaced;
      const day = fromIso(res.entry.date);
      showSnack(
        res.copiedToBook
          ? `Dodano do planu: ${dayShort(day)}. Przepis zapisano też w Twojej książce.`
          : `Dodano do planu: ${dayLong(day)}, ${meal.toLowerCase()}`,
        {
          label: 'Cofnij',
          onPress: async () => {
            await planApi.remove(res.entry.id);
            if (replaced) await planApi.add(replaced.date, replaced.mealType, replaced.recipeId);
            await queryClient.invalidateQueries({ queryKey: qk.planAll });
          },
        },
      );
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss} style={styles.dialog}>
        <Dialog.Title>Dodaj do planu</Dialog.Title>
        <Dialog.ScrollArea style={styles.area}>
          <ScrollView>
            <Text variant="bodyMedium" style={{ color: t.colors.onSurfaceVariant, marginBottom: 8 }}>
              {recipeName}
            </Text>
            <WeekSwitcher offset={offset} onChange={(o) => { setOffset(o); setDate(null); }} />
            {meals.length > 1 && (
              <View style={styles.chips}>
                {meals.map((m) => (
                  <Chip mode="outlined" key={m} selected={meal === m} showSelectedOverlay onPress={() => setMeal(m)} style={styles.chip}>
                    {m}
                  </Chip>
                ))}
              </View>
            )}
            <RadioButton.Group value={date ?? ''} onValueChange={setDate}>
              {days.map((d) => {
                const key = iso(d);
                const busy = occupied.get(key);
                return (
                  <RadioButton.Item
                    key={key}
                    value={key}
                    label={`${capitalize(dayLong(d))}${busy ? `\nzajęte: ${busy} (zastąpimy)` : ''}`}
                    labelVariant="bodyLarge"
                    position="leading"
                    style={styles.radio}
                    labelStyle={styles.radioLabel}
                  />
                );
              })}
            </RadioButton.Group>
          </ScrollView>
        </Dialog.ScrollArea>
        <Dialog.Actions>
          <Button onPress={onDismiss}>Anuluj</Button>
          <Button mode="contained" disabled={!date || add.isPending} loading={add.isPending} onPress={() => add.mutate()}>
            Dodaj
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  dialog: { maxHeight: '90%' },
  area: { paddingHorizontal: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 6 },
  chip: { marginBottom: 2 },
  radio: { paddingVertical: 4, paddingHorizontal: 0 },
  radioLabel: { textAlign: 'left' },
});
