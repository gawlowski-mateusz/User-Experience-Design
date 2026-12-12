import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, FAB, Text } from 'react-native-paper';
import { useMutation } from '@tanstack/react-query';
import { errorMessage } from '../api/client';
import { recipeApi } from '../api/endpoints';
import { qk, queryClient, useMyRecipes } from '../api/queries';
import { CATEGORIES, CATEGORY_TAB, type Category, type RecipeSummary } from '../api/types';
import { EmptyState } from '../components/EmptyState';
import { RecipeCard } from '../components/RecipeCard';
import { TipCard } from '../components/TipCard';
import type { TabScreenProps } from '../navigation/types';
import { useSearchStore } from '../store/search';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';

type Tab = 'ALL' | 'FAV' | Category;
type Sort = 'NEW' | 'AZ';

/** W2 „Moje przepisy” – książka kucharska z przekładkami rodzajów dań (M1, M2) i ulubionymi (M15). */
export function BookScreen({ navigation }: TabScreenProps<'Book'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.tabsWithAction);
  const { data, isLoading, isError, error, refetch, isRefetching } = useMyRecipes();
  const [tab, setTab] = useState<Tab>('ALL');
  const [sort, setSort] = useState<Sort>('NEW');

  const fav = useMutation({
    mutationFn: (r: RecipeSummary) => recipeApi.favorite(r.id, !r.favorite),
    onMutate: async (r) => {
      queryClient.setQueryData<RecipeSummary[]>(qk.mine, (old) => old?.map((x) => (x.id === r.id ? { ...x, favorite: !r.favorite } : x)));
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: qk.recipe(res.id) });
      showSnack(res.favorite ? 'Dodano do ulubionych' : 'Usunięto z ulubionych');
    },
    onError: (e) => {
      showSnack(errorMessage(e));
      queryClient.invalidateQueries({ queryKey: qk.mine });
    },
  });

  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: data?.length ?? 0, FAV: data?.filter((r) => r.favorite).length ?? 0 };
    CATEGORIES.forEach((k) => (c[k] = data?.filter((r) => r.category === k).length ?? 0));
    return c;
  }, [data]);

  const list = useMemo(() => {
    const items = (data ?? []).filter((r) => tab === 'ALL' || (tab === 'FAV' ? r.favorite : r.category === tab));
    if (sort === 'AZ') return [...items].sort((a, b) => a.name.localeCompare(b.name, 'pl'));
    return items;
  }, [data, tab, sort]);

  if (isLoading) return <ActivityIndicator style={styles.loader} size="large" />;
  if (isError) {
    return (
      <View style={styles.pad}>
        <EmptyState icon="wifi-off" title="Nie udało się wczytać przepisów" text={errorMessage(error)}>
          <Button mode="contained" onPress={() => refetch()}>Spróbuj ponownie</Button>
        </EmptyState>
      </View>
    );
  }

  if (!data?.length) {
    return (
      <ScrollView contentContainerStyle={styles.pad}>
        <EmptyState icon="book-open-variant" title="Twoja książka jest pusta" text="Dopisz pierwszy przepis z zeszytu albo poszukaj przepisów od innych.">
          <Button mode="contained" icon="plus" onPress={() => navigation.navigate('RecipeForm')} contentStyle={styles.btn} testID="btn-add-first">
            Dopisz przepis
          </Button>
          <Button
            mode="outlined"
            icon="magnify"
            onPress={() => {
              useSearchStore.getState().setScope('OTHERS');
              navigation.navigate('Search');
            }}
            contentStyle={styles.btn}
          >
            Szukaj przepisów od innych
          </Button>
        </EmptyState>
      </ScrollView>
    );
  }

  const tabs: { key: Tab; label: string; icon?: string }[] = [
    { key: 'ALL', label: 'Wszystkie' },
    { key: 'FAV', label: 'Ulubione', icon: 'heart' },
    ...CATEGORIES.map((c) => ({ key: c as Tab, label: CATEGORY_TAB[c] })),
  ];

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={list}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        ListHeaderComponent={
          <View>
            <TipCard tip="book" onMore={() => navigation.navigate('Help', { section: 1 })} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {tabs
                .filter((x) => x.key === 'ALL' || x.key === 'FAV' || counts[x.key] > 0)
                .map((x) => (
                  <Chip mode="outlined"
                    key={x.key}
                    selected={tab === x.key}
                    showSelectedOverlay
                    icon={x.icon}
                    onPress={() => setTab(x.key)}
                    style={[styles.chip, x.key !== 'ALL' && x.key !== 'FAV' && { borderLeftWidth: 6, borderLeftColor: t.custom.categories[x.key as Category] }]}
                    accessibilityLabel={`${x.label}, ${counts[x.key]}`}
                  >
                    {x.label} ({counts[x.key]})
                  </Chip>
                ))}
            </ScrollView>
            <View style={styles.sortRow}>
              <Text variant="bodyMedium" style={{ color: t.colors.onSurfaceVariant }}>
                Kolejność:
              </Text>
              <Chip mode="outlined" compact selected={sort === 'NEW'} onPress={() => setSort('NEW')} style={styles.sortChip}>
                najnowsze
              </Chip>
              <Chip mode="outlined" compact selected={sort === 'AZ'} onPress={() => setSort('AZ')} style={styles.sortChip}>
                A–Z
              </Chip>
            </View>
          </View>
        }
        ListEmptyComponent={<EmptyState icon="heart-outline" title="Brak przepisów w tej grupie" text="Wybierz inną przekładkę albo dopisz przepis." />}
        renderItem={({ item }) => (
          <RecipeCard recipe={item} onPress={() => navigation.navigate('Recipe', { id: item.id })} onToggleFavorite={() => fav.mutate(item)} />
        )}
      />
      <FAB icon="plus" label="Dopisz przepis" onPress={() => navigation.navigate('RecipeForm')} style={styles.fab} testID="fab-add" />
    </View>
  );
}

const styles = StyleSheet.create({
  loader: { marginTop: 48 },
  pad: { padding: 16 },
  list: { padding: 16, paddingBottom: 96 },
  chips: { gap: 8, paddingBottom: 8 },
  chip: { minHeight: 40, justifyContent: 'center' },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  sortChip: {},
  btn: { minHeight: 52 },
  fab: { position: 'absolute', right: 16, bottom: 16 },
});
