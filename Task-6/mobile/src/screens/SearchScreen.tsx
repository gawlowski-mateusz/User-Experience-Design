import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TextInput as RNTextInput, View, type TextInputInstance } from 'react-native';
import { ActivityIndicator, Button, Chip, Dialog, Icon, Portal, RadioButton, SegmentedButtons, Text } from 'react-native-paper';
import { errorMessage } from '../api/client';
import { useProducts, useSearch } from '../api/queries';
import { CATEGORIES, CATEGORY_LABEL, type Category, type SearchParams } from '../api/types';
import { EmptyState } from '../components/EmptyState';
import { RecipeCard } from '../components/RecipeCard';
import { TipCard } from '../components/TipCard';
import type { TabScreenProps } from '../navigation/types';
import { DEFAULT_THRESHOLDS, useSearchStore, type Filters } from '../store/search';
import { useAppTheme } from '../theme/theme';
import { SNACK, useSnackOffset } from '../store/snackbar';
import { stem } from '../utils/ingredients';
import { count } from '../utils/plural';

type FilterKey = keyof Filters;

const OPTIONS: Record<Exclude<FilterKey, 'category'>, { values: number[]; label: (n: number) => string; title: string }> = {
  maxTime: { values: [15, 20, 30, 45, 60, 90], label: (n) => `do ${n} min`, title: 'Czas przygotowania' },
  maxKcal: { values: [300, 400, 500, 600, 700, 800], label: (n) => `do ${n} kcal/porcja`, title: 'Kalorie na porcję' },
  minProtein: { values: [15, 20, 25, 30, 40], label: (n) => `białko ${n} g+`, title: 'Białko na porcję' },
};

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

/** W5 Szukaj – „Co masz w lodówce?” (M5): składniki jako żetony, szybkie filtry jako przyciski. */
export function SearchScreen({ navigation }: TabScreenProps<'Search'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.tabs);
  const s = useSearchStore();
  const input = useRef<TextInputInstance>(null);
  const [dialog, setDialog] = useState<FilterKey | null>(null);
  const products = useProducts();

  /** Słowa rozpoznawane jako składniki – po spacji zamieniają się w żeton (poprawka R05). */
  const known = useMemo(() => {
    const words = new Set<string>();
    products.data?.products.forEach((p) => p.name.toLowerCase().split(/\s+/).forEach((w) => w.length >= 3 && words.add(w)));
    return words;
  }, [products.data]);
  const isKnown = (w: string) => {
    const n = w.toLowerCase();
    if (n.length < 3) return false;
    if (known.has(n)) return true;
    const st = stem(n);
    return st.length >= 4 && [...known].some((k) => k.startsWith(st));
  };

  const onChangeText = (v: string) => {
    if (v.includes(',')) {
      const parts = v.split(',');
      s.addTokens(parts.slice(0, -1));
      s.setText(parts[parts.length - 1].trimStart());
      return;
    }
    if (v.endsWith(' ')) {
      const words = v.trim().split(/\s+/);
      const last = words[words.length - 1];
      if (last && isKnown(last)) {
        s.addTokens([last]);
        s.setText(words.slice(0, -1).join(' '));
        return;
      }
    }
    s.setText(v);
  };

  const onSubmit = () => {
    const words = s.text.trim().split(/\s+/).filter(Boolean);
    if (words.length && words.every(isKnown)) {
      s.addTokens(words);
      s.setText('');
    }
  };

  const text = useDebounced(s.text, 300);
  const params: SearchParams = { q: text.trim(), ingredients: s.tokens, scope: s.scope, ...s.filters };
  const { data, isLoading, isError, error, refetch } = useSearch(params);
  const anything = !!(text.trim() || s.tokens.length || s.filters.maxTime || s.filters.maxKcal || s.filters.minProtein || s.filters.category);

  const toggle = (k: FilterKey) => {
    if (s.filters[k] !== null) setDialog(k);
    else if (k === 'category') setDialog(k);
    else s.setFilter(k, DEFAULT_THRESHOLDS[k]);
  };

  const chips: { k: FilterKey; icon?: string; label: string }[] = [
    { k: 'maxTime', icon: 'timer-outline', label: OPTIONS.maxTime.label(s.filters.maxTime ?? DEFAULT_THRESHOLDS.maxTime) },
    { k: 'maxKcal', icon: 'fire', label: OPTIONS.maxKcal.label(s.filters.maxKcal ?? DEFAULT_THRESHOLDS.maxKcal) },
    { k: 'minProtein', icon: 'arm-flex-outline', label: OPTIONS.minProtein.label(s.filters.minProtein ?? DEFAULT_THRESHOLDS.minProtein) },
    { k: 'category', icon: 'silverware-fork-knife', label: s.filters.category ? CATEGORY_LABEL[s.filters.category] : 'Rodzaj dania' },
  ];

  const words = s.text.trim().split(/\s+/).filter(Boolean);

  const header = (
    <View>
      <TipCard tip="search" onMore={() => navigation.navigate('Help', { section: 2 })} />
      <View style={[styles.bar, { backgroundColor: t.custom.card }]}>
        <Icon source="magnify" size={22} color={t.colors.onSurfaceVariant} />
        {s.tokens.map((tok, i) => (
          <Chip mode="outlined" key={tok} compact selected showSelectedOverlay onClose={() => s.removeToken(i)} onPress={() => s.removeToken(i)} closeIconAccessibilityLabel={`Usuń ${tok}`} style={styles.token}>
            {tok}
          </Chip>
        ))}
        <RNTextInput
          ref={input}
          value={s.text}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          placeholder={s.tokens.length ? 'dopisz składnik…' : 'Nazwa dania lub składniki'}
          placeholderTextColor={t.colors.onSurfaceVariant}
          style={[styles.input, { color: t.colors.onSurface, fontSize: 16 * t.scale }]}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Szukaj: nazwa dania lub składniki"
          testID="input-search"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {chips.map((c) => {
          const active = s.filters[c.k] !== null;
          return (
            <Chip mode="outlined"
              key={c.k}
              icon={c.icon}
              selected={active}
              showSelectedOverlay
              onPress={() => toggle(c.k)}
              onClose={active ? () => s.setFilter(c.k, null) : undefined}
              closeIconAccessibilityLabel={`Wyłącz filtr ${c.label}`}
              style={styles.filter}
              testID={`filter-${c.k}`}
            >
              {c.label}
            </Chip>
          );
        })}
      </ScrollView>
      <SegmentedButtons
        value={s.scope}
        onValueChange={(v) => s.setScope(v as typeof s.scope)}
        buttons={[
          { value: 'ALL', label: 'Wszystkie' },
          { value: 'MINE', label: 'Moje' },
          { value: 'OTHERS', label: 'Od innych', testID: 'scope-others' },
        ]}
        style={styles.scope}
      />
      {data && data.length > 0 && (
        <Text variant="labelLarge" style={[styles.count, { color: t.colors.onSurfaceVariant }]} accessibilityLiveRegion="polite">
          {anything ? count(data.length, 'przepis', 'przepisy', 'przepisów') : `Wszystkie przepisy (${data.length})`}
        </Text>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={data ?? []}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator style={{ marginTop: 32 }} />
          ) : isError ? (
            <EmptyState icon="wifi-off" title="Nie udało się wyszukać" text={errorMessage(error)}>
              <Button mode="contained" onPress={() => refetch()}>Spróbuj ponownie</Button>
            </EmptyState>
          ) : (
            <EmptyState
              icon="fridge-outline"
              title="Brak pasujących przepisów"
              text={
                s.filters.maxTime || s.filters.maxKcal || s.filters.minProtein || s.filters.category
                  ? 'Spróbuj wyłączyć któryś filtr albo zmienić jego próg (dotknij filtra).'
                  : s.scope !== 'ALL'
                    ? 'Spróbuj szukać we „Wszystkich” przepisach.'
                    : 'Sprawdź pisownię albo wpisz mniej składników.'
              }
            >
              {words.length > 1 && (
                <Button mode="contained" onPress={() => { s.addTokens(words); s.setText(''); }}>
                  Szukaj osobno: {words.join(', ')}
                </Button>
              )}
              {s.scope !== 'ALL' && (
                <Button mode="contained-tonal" onPress={() => s.setScope('ALL')}>
                  Szukaj we wszystkich
                </Button>
              )}
              <Button mode="outlined" onPress={() => s.clear()}>
                Wyczyść wszystko
              </Button>
            </EmptyState>
          )
        }
        renderItem={({ item }) => <RecipeCard recipe={item} showSource onPress={() => navigation.navigate('Recipe', { id: item.id })} />}
      />

      <Portal>
        <Dialog visible={dialog !== null} onDismiss={() => setDialog(null)}>
          {dialog === 'category' ? (
            <>
              <Dialog.Title>Rodzaj dania</Dialog.Title>
              <Dialog.Content>
                <RadioButton.Group value={s.filters.category ?? ''} onValueChange={(v) => { s.setFilter('category', v as Category); setDialog(null); }}>
                  {CATEGORIES.map((c) => (
                    <RadioButton.Item key={c} value={c} label={CATEGORY_LABEL[c]} position="leading" labelStyle={styles.radioLabel} />
                  ))}
                </RadioButton.Group>
              </Dialog.Content>
            </>
          ) : dialog ? (
            <>
              <Dialog.Title>{OPTIONS[dialog].title}</Dialog.Title>
              <Dialog.Content>
                <Text variant="bodyMedium" style={{ marginBottom: 4 }}>Wybierz próg filtra:</Text>
                <RadioButton.Group value={String(s.filters[dialog] ?? '')} onValueChange={(v) => { s.setFilter(dialog, Number(v)); setDialog(null); }}>
                  {OPTIONS[dialog].values.map((n) => (
                    <RadioButton.Item key={n} value={String(n)} label={OPTIONS[dialog].label(n)} position="leading" labelStyle={styles.radioLabel} />
                  ))}
                </RadioButton.Group>
              </Dialog.Content>
            </>
          ) : null}
          <Dialog.Actions>
            {dialog && s.filters[dialog] !== null && (
              <Button textColor={t.colors.error} onPress={() => { s.setFilter(dialog, null); setDialog(null); }}>
                Wyłącz filtr
              </Button>
            )}
            <Button onPress={() => setDialog(null)}>Zamknij</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 32 },
  bar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, minHeight: 52, borderRadius: 26, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 10 },
  token: {},
  input: { flex: 1, minWidth: 140, minHeight: 40, paddingVertical: 4 },
  filters: { gap: 8, paddingBottom: 10 },
  filter: { minHeight: 40, justifyContent: 'center' },
  scope: { marginBottom: 10 },
  count: { marginBottom: 6 },
  radioLabel: { textAlign: 'left' },
});
