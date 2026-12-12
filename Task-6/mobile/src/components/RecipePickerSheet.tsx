import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Icon, Modal, Portal, Searchbar, Text } from 'react-native-paper';
import { useMyRecipes } from '../api/queries';
import type { RecipeSummary } from '../api/types';
import { useAppTheme } from '../theme/theme';
import { RecipeThumb } from './RecipeThumb';

interface Props {
  visible: boolean;
  title: string;
  subtitle: string;
  onDismiss: () => void;
  onPick: (r: RecipeSummary) => void;
  onSearchOthers?: () => void;
}

/** Wybór przepisu do planu: najpierw ulubione, potem wszystkie własne przepisy (alfabetycznie). */
export function RecipePickerSheet({ visible, title, subtitle, onDismiss, onPick, onSearchOthers }: Props) {
  const t = useAppTheme();
  const { data } = useMyRecipes();
  const [q, setQ] = useState('');
  const all = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (data ?? []).filter((r) => !n || r.name.toLowerCase().includes(n)).sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  }, [data, q]);
  const fav = all.filter((r) => r.favorite);

  const row = (r: RecipeSummary) => (
    <Pressable
      key={`${r.id}`}
      onPress={() => { setQ(''); onPick(r); }}
      style={({ pressed }) => [styles.row, { borderBottomColor: t.colors.outlineVariant, opacity: pressed ? 0.7 : 1 }]}
      accessibilityRole="button"
      accessibilityLabel={`Wybierz ${r.name}`}
    >
      <RecipeThumb recipe={r} size={40} radius={8} />
      <Text variant="bodyLarge" style={styles.name} numberOfLines={2}>{r.name}</Text>
      {r.favorite && <Icon source="heart" size={18} color={t.colors.primary} />}
    </Pressable>
  );

  return (
    <Portal>
      <Modal visible={visible} onDismiss={() => { setQ(''); onDismiss(); }} contentContainerStyle={[styles.sheet, { backgroundColor: t.colors.background }]}>
        <View style={[styles.handle, { backgroundColor: t.colors.outlineVariant }]} />
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <Text variant="titleLarge" style={styles.bold}>{title}</Text>
            <Text variant="bodyMedium" style={{ color: t.colors.onSurfaceVariant }}>{subtitle}</Text>
          </View>
          <Button onPress={() => { setQ(''); onDismiss(); }}>Zamknij</Button>
        </View>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Searchbar value={q} onChangeText={setQ} placeholder="Szukaj w moich przepisach" style={styles.search} />
          {!data?.length ? (
            <Text variant="bodyLarge" style={styles.empty}>
              Nie masz jeszcze przepisów w książce. Dopisz przepis albo znajdź go w zakładce Szukaj.
            </Text>
          ) : null}
          {fav.length > 0 && !q && (
            <>
              <Text variant="labelLarge" style={[styles.section, { color: t.colors.onSurfaceVariant }]}>ULUBIONE</Text>
              {fav.map(row)}
            </>
          )}
          {all.length > 0 && (
            <>
              <Text variant="labelLarge" style={[styles.section, { color: t.colors.onSurfaceVariant }]}>
                WSZYSTKIE MOJE ({all.length})
              </Text>
              {all.map(row)}
            </>
          )}
          {onSearchOthers && (
            <Button mode="text" icon="magnify" onPress={onSearchOthers} style={{ marginTop: 12 }}>
              Szukaj w przepisach od innych
            </Button>
          )}
        </ScrollView>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  sheet: { marginTop: 'auto', maxHeight: '88%', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 8 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 6 },
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 8 },
  bold: { fontWeight: '700' },
  body: { paddingHorizontal: 16, paddingBottom: 24 },
  search: { marginBottom: 6 },
  section: { marginTop: 14, marginBottom: 4, letterSpacing: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, borderBottomWidth: StyleSheet.hairlineWidth },
  name: { flex: 1 },
  empty: { marginTop: 16 },
});
