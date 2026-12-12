import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Dialog, Divider, Icon, Portal, Text } from 'react-native-paper';
import { useMutation } from '@tanstack/react-query';
import { errorMessage } from '../api/client';
import { shoppingApi } from '../api/endpoints';
import { qk, queryClient, usePreview } from '../api/queries';
import { EmptyState } from '../components/EmptyState';
import type { AppScreenProps } from '../navigation/types';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';
import { rangeLabelIso } from '../utils/dates';
import { groupByDepartment } from '../utils/departments';
import { capitalize, count } from '../utils/plural';

/**
 * W7a „Co masz w domu?” – produkty z planu przed utworzeniem listy.
 * Przycisk „Mam” zamiast pola wyboru, produkt z domu jest przekreślony (poprawka R15).
 */
export function HaveAtHomeScreen({ navigation, route }: AppScreenProps<'HaveAtHome'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.actions1);
  const { from, to } = route.params;
  const preview = usePreview(from, to);
  const [have, setHave] = useState<Record<string, boolean>>({});
  const [ask, setAsk] = useState(false);

  const items = preview.data?.items ?? [];
  const toBuy = items.filter((i) => !have[i.name]).length;

  const create = useMutation({
    mutationFn: async (mode: 'REPLACE' | 'APPEND') => {
      const before = await shoppingApi.get();
      const exclude = Object.keys(have).filter((k) => have[k]);
      const list = await shoppingApi.fromPlan(from, to, exclude, mode);
      return { before, list };
    },
    onSuccess: ({ before, list }) => {
      queryClient.setQueryData(qk.shopping, list);
      navigation.navigate('Tabs', { screen: 'Shopping' });
      showSnack(`Lista gotowa: ${count(list.items.length, 'produkt', 'produkty', 'produktów')}`, {
        label: 'Cofnij',
        onPress: async () => queryClient.setQueryData(qk.shopping, await shoppingApi.restore(before)),
      });
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const onCreate = async () => {
    const current = queryClient.getQueryData<{ items: unknown[] }>(qk.shopping) ?? (await shoppingApi.get().catch(() => null));
    if (current && current.items.length > 0) setAsk(true);
    else create.mutate('REPLACE');
  };

  if (preview.isLoading) return <ActivityIndicator style={{ marginTop: 48 }} size="large" />;
  if (preview.isError) {
    return (
      <View style={{ padding: 16 }}>
        <EmptyState icon="wifi-off" title="Nie udało się wczytać planu" text={errorMessage(preview.error)}>
          <Button mode="contained" onPress={() => preview.refetch()}>Spróbuj ponownie</Button>
        </EmptyState>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="bodyLarge">
          Dotknij „Mam” przy produktach, które są w domu – nie trafią na listę.
        </Text>
        <Text variant="bodyMedium" style={[styles.range, { color: t.colors.onSurfaceVariant }]}>
          Plan: {rangeLabelIso(from, to)} · {count(preview.data?.meals ?? 0, 'posiłek', 'posiłki', 'posiłków')}
        </Text>
        {items.length === 0 && <EmptyState icon="calendar-blank-outline" title="W planie nie ma jeszcze posiłków" text="Dodaj posiłki w zakładce Plan." />}
        {groupByDepartment(items).map((g) => (
          <View key={g.name} style={styles.group}>
            <View style={styles.groupHead}>
              <Icon source={g.icon} size={20} color={t.colors.primary} />
              <Text variant="titleSmall" style={[styles.groupTitle, { color: t.colors.primary }]}>{g.name}</Text>
            </View>
            {g.items.map((i) => {
              const on = !!have[i.name];
              return (
                <View key={i.name}>
                  <View style={styles.row}>
                    <View style={{ flex: 1 }}>
                      <Text variant="bodyLarge" style={on && [styles.strike, { color: t.custom.strike }]}>{capitalize(i.name)}</Text>
                      <Text variant="bodySmall" style={[{ color: t.colors.onSurfaceVariant }, on && styles.strike]} numberOfLines={2}>
                        {i.sources.join(', ')}
                      </Text>
                    </View>
                    <Text variant="bodyMedium" style={[styles.qty, { color: on ? t.custom.strike : t.colors.onSurfaceVariant }, on && styles.strike]}>
                      {i.quantityText}
                    </Text>
                    <Chip mode="outlined"
                      selected={on}
                      showSelectedOverlay
                      icon={on ? 'check' : undefined}
                      onPress={() => setHave({ ...have, [i.name]: !on })}
                      accessibilityLabel={on ? `${i.name}: mam w domu. Dotknij, aby dodać na listę` : `Mam ${i.name} w domu`}
                      style={styles.have}
                      testID={`have-${i.name}`}
                    >
                      Mam
                    </Chip>
                  </View>
                  <Divider />
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
      <View style={[styles.actions, { backgroundColor: t.colors.background, borderTopColor: t.colors.outlineVariant }]}>
        <Button mode="contained" onPress={onCreate} disabled={toBuy === 0 || create.isPending} loading={create.isPending} contentStyle={styles.btn} testID="btn-create-list">
          Zrób listę ({count(toBuy, 'produkt', 'produkty', 'produktów')})
        </Button>
      </View>
      <Portal>
        <Dialog visible={ask} onDismiss={() => setAsk(false)}>
          <Dialog.Title>Na liście są już produkty</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyLarge">Dopisać produkty z planu do obecnej listy czy zastąpić nimi całą listę?</Text>
          </Dialog.Content>
          <Dialog.Actions style={styles.dialogActions}>
            <Button onPress={() => setAsk(false)}>Anuluj</Button>
            <Button onPress={() => { setAsk(false); create.mutate('REPLACE'); }}>Zastąp listę</Button>
            <Button mode="contained" onPress={() => { setAsk(false); create.mutate('APPEND'); }}>Dopisz</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 24 },
  range: { marginTop: 4, marginBottom: 6 },
  group: { marginTop: 14 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  groupTitle: { fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingVertical: 4 },
  qty: { textAlign: 'right', maxWidth: 110 },
  strike: { textDecorationLine: 'line-through' },
  have: { minHeight: 40, justifyContent: 'center' },
  actions: { borderTopWidth: StyleSheet.hairlineWidth, padding: 12 },
  btn: { minHeight: 52 },
  dialogActions: { flexWrap: 'wrap' },
});
