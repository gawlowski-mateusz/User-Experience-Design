import { useLayoutEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Checkbox, Dialog, Divider, Icon, IconButton, List, Menu, Portal, Switch, Text, TextInput } from 'react-native-paper';
import { useMutation } from '@tanstack/react-query';
import { errorMessage } from '../api/client';
import { shoppingApi } from '../api/endpoints';
import { qk, queryClient, useProducts, useShopping } from '../api/queries';
import type { ShoppingItem, ShoppingList } from '../api/types';
import { EmptyState } from '../components/EmptyState';
import { HeaderButton } from '../components/HeaderButton';
import { ProfileHeaderButton } from '../components/ProfileHeaderButton';
import { TipCard } from '../components/TipCard';
import type { TabScreenProps } from '../navigation/types';
import { usePrefs } from '../store/prefs';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';
import { defaultWeekOffset, iso, rangeLabelIso, weekDays } from '../utils/dates';
import { groupByDepartment } from '../utils/departments';
import { capitalize, count } from '../utils/plural';

/** W7 Lista zakupów – kartka z listą do odhaczania (M7), działy sklepu (M8), koszyk (M9). */
export function ShoppingScreen({ navigation }: TabScreenProps<'Shopping'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.tabsWithAction);
  const { data, isLoading, isError, error, refetch } = useShopping();
  const products = useProducts();
  const hideChecked = usePrefs((s) => s.hideChecked);
  const setHideChecked = usePrefs((s) => s.setHideChecked);
  const [menu, setMenu] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [basketOpen, setBasketOpen] = useState(false);
  const [newItem, setNewItem] = useState('');

  const set = (list: ShoppingList) => queryClient.setQueryData(qk.shopping, list);

  const check = useMutation({
    mutationFn: (i: ShoppingItem) => shoppingApi.check(i.id!, !i.checked),
    onMutate: (i) => {
      const old = queryClient.getQueryData<ShoppingList>(qk.shopping);
      if (old) {
        const items = old.items.map((x) => (x.id === i.id ? { ...x, checked: !i.checked } : x));
        set({ ...old, items, checkedCount: items.filter((x) => x.checked).length });
      }
    },
    onSuccess: set,
    onError: (e) => {
      showSnack(errorMessage(e));
      refetch();
    },
  });

  const removeItem = useMutation({
    mutationFn: async (i: ShoppingItem) => {
      const before = queryClient.getQueryData<ShoppingList>(qk.shopping)!;
      return { before, list: await shoppingApi.removeItem(i.id!), name: i.name };
    },
    onSuccess: ({ before, list, name }) => {
      set(list);
      showSnack(`Usunięto: ${name}`, { label: 'Cofnij', onPress: async () => set(await shoppingApi.restore(before)) });
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const add = useMutation({
    mutationFn: (name: string) => shoppingApi.addItem(name),
    onSuccess: (list, name) => {
      set(list);
      setNewItem('');
      showSnack(`Dopisano: ${name}`);
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const clear = useMutation({
    mutationFn: async () => {
      const before = queryClient.getQueryData<ShoppingList>(qk.shopping)!;
      return { before, list: await shoppingApi.clear() };
    },
    onSuccess: ({ before, list }) => {
      set(list);
      showSnack('Lista wyczyszczona', { label: 'Cofnij', onPress: async () => set(await shoppingApi.restore(before)) });
    },
    onError: (e) => showSnack(errorMessage(e)),
  });

  const fromPlan = () => {
    const days = weekDays(defaultWeekOffset());
    navigation.navigate('HaveAtHome', { from: iso(days[0]), to: iso(days[6]) });
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <ProfileHeaderButton
          extra={
            <Menu visible={menu} onDismiss={() => setMenu(false)} anchor={<HeaderButton icon="dots-vertical" label="Więcej" onPress={() => setMenu(true)} testID="btn-more" />}>
              <Menu.Item leadingIcon="calendar-week" title="Zrób listę z planu" onPress={() => { setMenu(false); fromPlan(); }} />
              <Menu.Item
                leadingIcon="trash-can-outline"
                title="Wyczyść listę"
                titleStyle={{ color: t.colors.error }}
                disabled={!data?.items.length}
                onPress={() => { setMenu(false); setConfirmClear(true); }}
                testID="menu-clear"
              />
            </Menu>
          }
        />
      ),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation, menu, data?.items.length, t.colors.error]);

  const suggestions = useMemo(() => {
    const q = newItem.trim().toLowerCase();
    if (q.length < 2) return [];
    return (products.data?.products ?? []).filter((p) => p.name.startsWith(q)).slice(0, 4);
  }, [newItem, products.data]);

  if (isLoading) return <ActivityIndicator style={{ marginTop: 48 }} size="large" />;
  if (isError || !data) {
    return (
      <View style={{ padding: 16 }}>
        <EmptyState icon="wifi-off" title="Nie udało się wczytać listy" text={errorMessage(error)}>
          <Button mode="contained" onPress={() => refetch()}>Spróbuj ponownie</Button>
        </EmptyState>
      </View>
    );
  }

  const visible = hideChecked ? data.items.filter((i) => !i.checked) : data.items;
  const inBasket = data.items.filter((i) => i.checked);
  const range = rangeLabelIso(data.planFrom, data.planTo);

  const row = (i: ShoppingItem) => (
    <View key={i.id}>
      <Pressable
        onPress={() => check.mutate(i)}
        style={styles.item}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: i.checked }}
        accessibilityLabel={`${i.name} ${i.quantityText}`}
        testID={`item-${i.name}`}
      >
        <Checkbox.Android status={i.checked ? 'checked' : 'unchecked'} onPress={() => check.mutate(i)} />
        <View style={{ flex: 1 }}>
          <Text variant="bodyLarge" style={i.checked && [styles.strike, { color: t.custom.strike }]}>{capitalize(i.name)}</Text>
          {i.sources.length > 0 && (
            <Text variant="bodySmall" style={[{ color: t.colors.onSurfaceVariant }, i.checked && styles.strike]} numberOfLines={1}>
              {i.sources.join(', ')}
            </Text>
          )}
        </View>
        <Text variant="bodyMedium" style={[styles.qty, { color: i.checked ? t.custom.strike : t.colors.onSurfaceVariant }, i.checked && styles.strike]}>
          {i.quantityText}
        </Text>
        <IconButton icon="trash-can-outline" size={20} onPress={() => removeItem.mutate(i)} accessibilityLabel={`Usuń z listy: ${i.name}`} />
      </Pressable>
      <Divider />
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {data.items.length === 0 ? (
          <EmptyState icon="basket-outline" title="Lista jest pusta" text="Zrób listę z planu tygodnia, dodaj składniki z przepisu albo dopisz produkt poniżej.">
            <Button mode="contained" icon="calendar-week" onPress={fromPlan} contentStyle={styles.btn}>
              Zrób listę z planu
            </Button>
          </EmptyState>
        ) : (
          <>
            <TipCard tip="shopping" onMore={() => navigation.navigate('Help', { section: 4 })} />
            <View style={styles.info}>
              <Text variant="bodyMedium" style={{ color: t.colors.onSurfaceVariant, flex: 1 }}>
                {range ? `z planu ${range}` : 'lista własna'}
              </Text>
              <View style={styles.counter} accessibilityLiveRegion="polite">
                <Icon source="basket" size={18} color={t.colors.onSurfaceVariant} />
                <Text variant="bodyMedium" style={{ color: t.colors.onSurfaceVariant }}>
                  W koszyku: {data.checkedCount} z {data.items.length}
                </Text>
              </View>
            </View>
            <View style={styles.hide}>
              <Text variant="bodyLarge" style={{ flex: 1 }}>Ukryj kupione</Text>
              <Switch value={hideChecked} onValueChange={setHideChecked} accessibilityLabel="Ukryj kupione" testID="switch-hide" />
            </View>
            {groupByDepartment(visible).map((g) => (
              <View key={g.name} style={styles.group}>
                <View style={styles.groupHead}>
                  <Icon source={g.icon} size={20} color={t.colors.primary} />
                  <Text variant="titleSmall" style={[styles.groupTitle, { color: t.colors.primary }]}>{g.name}</Text>
                </View>
                {g.items.map(row)}
              </View>
            ))}
            {visible.length === 0 && <Text variant="bodyLarge" style={styles.done}>Wszystko kupione!</Text>}
            {hideChecked && inBasket.length > 0 && (
              <List.Accordion
                title={`W koszyku (${inBasket.length})`}
                left={(p) => <List.Icon {...p} icon="basket" />}
                expanded={basketOpen}
                onPress={() => setBasketOpen(!basketOpen)}
                style={[styles.basket, { backgroundColor: t.custom.card }]}
              >
                {inBasket.map(row)}
              </List.Accordion>
            )}
          </>
        )}
      </ScrollView>

      <View style={[styles.addBox, { backgroundColor: t.colors.background, borderTopColor: t.colors.outlineVariant }]}>
        {suggestions.length > 0 && (
          <View style={[styles.suggest, { borderColor: t.colors.outlineVariant }]}>
            {suggestions.map((s) => (
              <Pressable key={s.name} onPress={() => add.mutate(s.name)} style={styles.suggestRow} accessibilityRole="button" accessibilityLabel={`Dopisz ${s.name}`}>
                <Icon source="plus" size={18} color={t.colors.primary} />
                <Text variant="bodyLarge">{s.name}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <TextInput
          mode="outlined"
          value={newItem}
          onChangeText={setNewItem}
          placeholder="+ Dopisz produkt…"
          onSubmitEditing={() => newItem.trim() && add.mutate(newItem.trim())}
          returnKeyType="done"
          right={newItem.trim() ? <TextInput.Icon icon="plus-circle" onPress={() => add.mutate(newItem.trim())} accessibilityLabel="Dopisz" /> : undefined}
          accessibilityLabel="Dopisz produkt"
          testID="input-new-item"
        />
      </View>

      <Portal>
        <Dialog visible={confirmClear} onDismiss={() => setConfirmClear(false)}>
          <Dialog.Title>Wyczyścić listę?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyLarge">Usuniesz {count(data.items.length, 'produkt', 'produkty', 'produktów')} z listy.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirmClear(false)}>Anuluj</Button>
            <Button mode="contained" onPress={() => { setConfirmClear(false); clear.mutate(); }} testID="btn-confirm-clear">
              Wyczyść
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 24 },
  info: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  counter: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hide: { flexDirection: 'row', alignItems: 'center', minHeight: 48, marginTop: 4 },
  group: { marginTop: 10 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  groupTitle: { fontWeight: '700' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 60 },
  qty: { textAlign: 'right', maxWidth: 110 },
  strike: { textDecorationLine: 'line-through' },
  done: { textAlign: 'center', marginTop: 20 },
  basket: { marginTop: 16, borderRadius: 10 },
  addBox: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16, paddingVertical: 10 },
  suggest: { borderWidth: 1, borderRadius: 10, marginBottom: 8 },
  suggestRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 12 },
  btn: { minHeight: 52 },
});
