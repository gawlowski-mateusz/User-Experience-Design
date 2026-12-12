import { useLayoutEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { ActivityIndicator, Button, Divider, Icon, IconButton, Menu, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { errorMessage } from '../api/client';
import { recipeApi, shoppingApi } from '../api/endpoints';
import { invalidateRecipes, qk, queryClient, useRecipe } from '../api/queries';
import type { Recipe } from '../api/types';
import { AddToPlanDialog } from '../components/AddToPlanDialog';
import { EmptyState } from '../components/EmptyState';
import { HeaderButton, HeaderButtons } from '../components/HeaderButton';
import { MetaRow } from '../components/MetaRow';
import { RecipeThumb } from '../components/RecipeThumb';
import { TipCard } from '../components/TipCard';
import type { AppScreenProps } from '../navigation/types';
import { usePrefs } from '../store/prefs';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';
import { formatQuantity } from '../utils/ingredients';
import { count } from '../utils/plural';

/** W3 Karta przepisu – najważniejsze informacje na początku, trzy akcje na dole ekranu. */
export function RecipeScreen({ navigation, route }: AppScreenProps<'Recipe'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.actions2);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id } = route.params;
  const { data: r, isLoading, isError, error } = useRecipe(id);
  const progress = usePrefs((s) => s.cooking[String(id)]);
  const [menu, setMenu] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);

  const favorite = useMutation({
    mutationFn: (rec: Recipe) => recipeApi.favorite(rec.id, !rec.favorite),
    onSuccess: (res) => {
      queryClient.setQueryData(qk.recipe(res.id), res);
      queryClient.invalidateQueries({ queryKey: qk.mine });
      showSnack(res.favorite ? 'Dodano do ulubionych' : 'Usunięto z ulubionych');
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: (rec: Recipe) => recipeApi.remove(rec.id),
    onSuccess: async (_, rec) => {
      await invalidateRecipes();
      navigation.goBack();
      showSnack(`Usunięto przepis „${rec.name}”`, {
        label: 'Cofnij',
        onPress: async () => {
          await recipeApi.restore(rec.id);
          await invalidateRecipes();
        },
      });
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const copy = useMutation({
    mutationFn: (rec: Recipe) => recipeApi.copy(rec.id),
    onSuccess: async (res) => {
      await invalidateRecipes();
      showSnack(res.created ? 'Przepisano do Twojej książki' : 'Ten przepis jest już w Twojej książce', {
        label: 'Otwórz',
        onPress: () => navigation.push('Recipe', { id: res.recipe.id }),
      });
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  /** „Na listę” (wszystkie składniki) albo koszyk przy jednym składniku; „Cofnij” przywraca poprzednią listę. */
  const toList = useMutation({
    mutationFn: async ({ rec, index }: { rec: Recipe; index?: number }) => {
      const before = await shoppingApi.get();
      const res = await shoppingApi.fromRecipe(rec.id, index);
      return { before, res, rec, index };
    },
    onSuccess: async ({ before, res, rec, index }) => {
      queryClient.setQueryData(qk.shopping, res.list);
      if (res.copiedToBook) await invalidateRecipes();
      const what = index === undefined ? `Dodano ${count(res.added, 'produkt', 'produkty', 'produktów')} na listę` : `Dodano na listę: ${rec.ingredients[index].name}`;
      showSnack(res.copiedToBook ? `${what}. Przepis zapisano też w Twojej książce.` : what, {
        label: 'Cofnij',
        onPress: async () => queryClient.setQueryData(qk.shopping, await shoppingApi.restore(before)),
      });
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  useLayoutEffect(() => {
    if (!r) return;
    navigation.setOptions({
      title: r.name,
      // Długa nazwa jest skracana, aby nie zasłaniała przycisków „Ulubione” i „Więcej”.
      headerTitle: () => (
        <Text
          variant="titleLarge"
          numberOfLines={1}
          style={{ fontWeight: '700', maxWidth: width - (r.mine ? 200 : 80) }}
          accessibilityRole="header"
        >
          {r.name}
        </Text>
      ),
      headerRight: r.mine
        ? () => (
            <HeaderButtons>
              <HeaderButton
                icon={r.favorite ? 'heart' : 'heart-outline'}
                label="Ulubione"
                active={r.favorite}
                onPress={() => favorite.mutate(r)}
              />
              <Menu
                visible={menu}
                onDismiss={() => setMenu(false)}
                anchor={<HeaderButton icon="dots-vertical" label="Więcej" onPress={() => setMenu(true)} testID="btn-more" />}
              >
                <Menu.Item leadingIcon="pencil-outline" title="Edytuj przepis" onPress={() => { setMenu(false); navigation.navigate('RecipeForm', { id: r.id }); }} />
                <Menu.Item leadingIcon="trash-can-outline" title="Usuń przepis" titleStyle={{ color: t.colors.error }} onPress={() => { setMenu(false); remove.mutate(r); }} />
              </Menu>
            </HeaderButtons>
          )
        : undefined,
    });
  }, [navigation, r, menu, t.colors.error, favorite, remove, width]);

  if (isLoading) return <ActivityIndicator style={{ marginTop: 48 }} size="large" />;
  if (isError || !r) {
    return (
      <View style={{ padding: 16 }}>
        <EmptyState icon="book-remove-outline" title="Nie znaleziono przepisu" text={errorMessage(error)}>
          <Button mode="contained" onPress={() => navigation.goBack()}>Wróć</Button>
        </EmptyState>
      </View>
    );
  }

  const hasMacros = r.protein != null || r.fat != null || r.carbs != null;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content}>
        <RecipeThumb recipe={r} height={180} size={180} radius={14} />
        <View style={{ height: 12 }} />
        <MetaRow timeMinutes={r.timeMinutes} kcal={r.kcal} servings={r.servings} large />

        {progress && (
          <View style={[styles.box, { backgroundColor: t.colors.primaryContainer }]}>
            <Text variant="bodyLarge" style={{ color: t.colors.onPrimaryContainer }}>
              Przerwane gotowanie: krok {progress.step + 1} z {progress.stepCount}
              {progress.timerEnd && progress.timerEnd > Date.now() ? ' · minutnik działa' : ''}
            </Text>
            <Button mode="contained" onPress={() => navigation.navigate('Cooking', { id: r.id })} style={{ marginTop: 8 }} testID="btn-resume">
              Kontynuuj od kroku {progress.step + 1}
            </Button>
          </View>
        )}

        {!r.mine && (
          <View style={[styles.box, { backgroundColor: t.custom.infoBg }]}>
            <Text variant="bodyLarge">
              Przepis od: <Text style={styles.bold}>{r.author}</Text>
            </Text>
            {r.myCopyId ? (
              <View style={styles.copied}>
                <Icon source="check-circle" size={20} color={t.custom.success} />
                <Text style={[styles.bold, { color: t.custom.success, flex: 1 }]}>W Twojej książce</Text>
                <Button mode="text" onPress={() => navigation.push('Recipe', { id: r.myCopyId! })}>
                  Otwórz
                </Button>
              </View>
            ) : (
              <Button mode="outlined" icon="bookmark-outline" onPress={() => copy.mutate(r)} loading={copy.isPending} style={[styles.copyBtn, { backgroundColor: t.colors.background, borderColor: t.colors.primary }]} testID="btn-copy">
                Przepisz do mojej książki
              </Button>
            )}
          </View>
        )}
        {r.mine && r.copiedFromAuthor && (
          <View style={[styles.box, { backgroundColor: t.custom.infoBg }]}>
            <Text variant="bodyMedium">
              Przepisane od: <Text style={styles.bold}>{r.copiedFromAuthor}</Text>. Zmiany w tej kopii nie wpływają na oryginał.
            </Text>
          </View>
        )}
        {r.mine && r.visibility === 'PUBLIC' && (
          <View style={styles.public}>
            <Icon source="earth" size={18} color={t.colors.onSurfaceVariant} />
            <Text variant="bodyMedium" style={{ color: t.colors.onSurfaceVariant, flex: 1 }}>
              Widoczny dla wszystkich użytkowników RecipeBox
            </Text>
          </View>
        )}

        {hasMacros && (
          <>
            <Text variant="labelLarge" style={[styles.label, { color: t.colors.onSurfaceVariant }]}>
              Wartości odżywcze na porcję
            </Text>
            <View style={styles.macros}>
              {[
                [r.protein, 'białko'],
                [r.fat, 'tłuszcze'],
                [r.carbs, 'węglowodany'],
              ].map(([v, l]) => (
                <View key={l as string} style={[styles.macro, { backgroundColor: t.custom.card }]} accessibilityLabel={`${l}: ${v ?? 'brak danych'} gramów`}>
                  <Text variant="titleLarge" style={styles.bold}>{v != null ? `${v} g` : '–'}</Text>
                  <Text variant="bodySmall" style={{ color: t.colors.onSurfaceVariant }}>{l}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <TipCard tip="recipe" />

        <Text variant="titleLarge" style={styles.h2}>Składniki ({r.ingredients.length})</Text>
        {r.ingredients.map((ing, i) => (
          <View key={`${ing.name}-${i}`}>
            <View style={styles.ingredient}>
              <Text variant="bodyLarge" style={{ flex: 1 }}>{ing.name}</Text>
              <Text variant="bodyLarge" style={{ color: t.colors.onSurfaceVariant }}>{formatQuantity(ing)}</Text>
              <IconButton
                icon="basket-plus-outline"
                iconColor={t.colors.primary}
                onPress={() => toList.mutate({ rec: r, index: i })}
                accessibilityLabel={`Dodaj na listę: ${ing.name}`}
              />
            </View>
            <Divider />
          </View>
        ))}

        <Text variant="titleLarge" style={styles.h2}>Kroki ({r.steps.length})</Text>
        {r.steps.map((s, i) => (
          <View key={i} style={styles.step}>
            <Text variant="titleMedium" style={[styles.stepNo, { color: t.colors.primary }]}>{i + 1}.</Text>
            <Text variant="bodyLarge" style={{ flex: 1 }}>{s.text}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.actions, { backgroundColor: t.colors.background, borderTopColor: t.colors.outlineVariant, paddingBottom: 12 + insets.bottom }]}>
        <Button mode="contained" icon="chef-hat" onPress={() => navigation.navigate('Cooking', { id: r.id })} contentStyle={styles.btn} testID="btn-cook">
          Gotuję krok po kroku
        </Button>
        <View style={styles.row}>
          <Button mode="outlined" icon="calendar-week" onPress={() => setPlanOpen(true)} style={styles.half} contentStyle={styles.btn} testID="btn-to-plan">
            Do planu
          </Button>
          <Button mode="outlined" icon="basket-outline" onPress={() => toList.mutate({ rec: r })} loading={toList.isPending && toList.variables?.index === undefined} style={styles.half} contentStyle={styles.btn} testID="btn-to-list">
            Na listę
          </Button>
        </View>
      </View>

      <AddToPlanDialog
        visible={planOpen}
        recipeId={r.id}
        recipeName={r.name}
        onDismiss={() => setPlanOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 24 },
  box: { borderRadius: 12, padding: 12, marginTop: 12 },
  bold: { fontWeight: '700' },
  copied: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  copyBtn: { marginTop: 8 },
  public: { flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: 12 },
  label: { marginTop: 16, marginBottom: 6 },
  macros: { flexDirection: 'row', gap: 8 },
  macro: { flex: 1, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  h2: { fontWeight: '700', marginTop: 20, marginBottom: 6 },
  ingredient: { flexDirection: 'row', alignItems: 'center', minHeight: 52, gap: 4 },
  step: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  stepNo: { fontWeight: '800', minWidth: 26 },
  actions: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16, paddingTop: 10, gap: 8 },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  btn: { minHeight: 50 },
});
