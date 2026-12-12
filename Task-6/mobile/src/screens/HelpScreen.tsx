import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, List, Searchbar, Text } from 'react-native-paper';
import { HELP } from '../help/content';
import type { AppScreenProps } from '../navigation/types';
import { useAppTheme } from '../theme/theme';
import { SNACK, useSnackOffset } from '../store/snackbar';

/** Pomoc w aplikacji: krótka instrukcja w formie pytań i odpowiedzi, z wyszukiwaniem. */
export function HelpScreen({ navigation, route }: AppScreenProps<'Help'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.none);
  const [open, setOpen] = useState<number | null>(route.params?.section ?? 0);
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const matches = query
    ? HELP.flatMap((s) => s.items.filter((i) => `${i.q} ${i.a}`.toLowerCase().includes(query)).map((i) => ({ ...i, section: s.title })))
    : [];

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={[styles.intro, { backgroundColor: t.custom.card }]}>
        <Text variant="bodyLarge">
          Tu znajdziesz odpowiedzi na najczęstsze pytania. Możesz też obejrzeć ponownie krótki samouczek.
        </Text>
        <Button mode="contained-tonal" icon="presentation-play" onPress={() => navigation.navigate('Welcome', { replay: true })} style={styles.tour}>
          Obejrzyj samouczek
        </Button>
      </View>
      <Searchbar value={q} onChangeText={setQ} placeholder="Szukaj w pomocy, np. hasło, lista" style={styles.search} />

      {query ? (
        matches.length ? (
          matches.map((m) => (
            <View key={m.q} style={styles.answer}>
              <Text variant="labelMedium" style={{ color: t.colors.onSurfaceVariant }}>{m.section}</Text>
              <Text variant="titleMedium" style={styles.bold}>{m.q}</Text>
              <Text variant="bodyLarge">{m.a}</Text>
            </View>
          ))
        ) : (
          <Text variant="bodyLarge" style={styles.none}>Nic nie znaleziono. Spróbuj innego słowa.</Text>
        )
      ) : (
        HELP.map((s, i) => (
          <List.Accordion
            key={s.title}
            title={s.title}
            titleStyle={styles.bold}
            left={(p) => <List.Icon {...p} icon={s.icon} />}
            expanded={open === i}
            onPress={() => setOpen(open === i ? null : i)}
            style={styles.accordion}
          >
            {s.items.map((it) => (
              <View key={it.q} style={styles.answer}>
                <Text variant="titleMedium" style={styles.bold}>{it.q}</Text>
                <Text variant="bodyLarge">{it.a}</Text>
              </View>
            ))}
          </List.Accordion>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  intro: { borderRadius: 12, padding: 14, marginBottom: 12 },
  tour: { marginTop: 10, alignSelf: 'flex-start' },
  search: { marginBottom: 8 },
  accordion: { paddingHorizontal: 0 },
  answer: { paddingVertical: 8, paddingHorizontal: 4, gap: 4 },
  bold: { fontWeight: '700' },
  none: { marginTop: 16, textAlign: 'center' },
});
