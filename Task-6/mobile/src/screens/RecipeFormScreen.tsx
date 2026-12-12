import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { ActivityIndicator, Button, Chip, Dialog, HelperText, IconButton, Portal, RadioButton, Text, TextInput } from 'react-native-paper';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as ImagePicker from 'expo-image-picker';
import { ApiError, errorMessage } from '../api/client';
import { recipeApi } from '../api/endpoints';
import { invalidateRecipes, qk, queryClient, useRecipe } from '../api/queries';
import { CATEGORIES, CATEGORY_LABEL, type Category, type Recipe, type RecipeInput } from '../api/types';
import { RecipeThumb } from '../components/RecipeThumb';
import { TipCard } from '../components/TipCard';
import type { AppScreenProps } from '../navigation/types';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';
import { formatQuantity, ingredientToLine, parseIngredientLine } from '../utils/ingredients';
import { plural } from '../utils/plural';

const optionalInt = (min: number, max: number, msg: string) =>
  z.string().trim().refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) >= min && Number(v) <= max), msg);

const schema = z.object({
  name: z.string().trim().min(1, 'Wpisz nazwę przepisu.').max(120, 'Nazwa jest za długa (najwyżej 120 znaków).'),
  category: z.string().min(1, 'Wybierz rodzaj dania.'),
  timeMinutes: optionalInt(1, 1440, 'Wpisz liczbę minut, np. 40.'),
  servings: optionalInt(1, 100, 'Wpisz liczbę porcji, np. 4.'),
  kcal: optionalInt(0, 5000, 'Wpisz liczbę kalorii na porcję, np. 450.'),
  protein: optionalInt(0, 1000, 'Wpisz liczbę gramów.'),
  fat: optionalInt(0, 1000, 'Wpisz liczbę gramów.'),
  carbs: optionalInt(0, 1000, 'Wpisz liczbę gramów.'),
  visibility: z.enum(['PRIVATE', 'PUBLIC']),
  ingredients: z
    .array(z.object({ text: z.string() }))
    .refine((a) => a.some((x) => x.text.trim()), 'Dodaj co najmniej jeden składnik.'),
  steps: z.string().refine((s) => s.split('\n').some((x) => x.trim()), 'Dodaj co najmniej jeden krok.'),
});
type Form = z.infer<typeof schema>;

/** Pole tekstowe, któremu można przenieść fokus (pasuje do TextInput z React Native i Paper). */
type Focusable = { focus: unknown };

const toStr = (n?: number | null) => (n === null || n === undefined ? '' : String(n));
const toNum = (s: string) => (s.trim() === '' ? null : Number(s));

function fromRecipe(r: Recipe): Form {
  return {
    name: r.name,
    category: r.category,
    timeMinutes: toStr(r.timeMinutes),
    servings: toStr(r.servings),
    kcal: toStr(r.kcal),
    protein: toStr(r.protein),
    fat: toStr(r.fat),
    carbs: toStr(r.carbs),
    visibility: r.visibility,
    ingredients: r.ingredients.map((i) => ({ text: ingredientToLine(i) })),
    steps: r.steps.map((s) => s.text).join('\n'),
  };
}

const EMPTY: Form = {
  name: '', category: '', timeMinutes: '', servings: '', kcal: '', protein: '', fat: '', carbs: '',
  visibility: 'PRIVATE', ingredients: [{ text: '' }], steps: '',
};

/** W4 „Dopisz przepis” / „Edytuj przepis” – przeniesienie przepisu z zeszytu (PU1). */
export function RecipeFormScreen({ navigation, route }: AppScreenProps<'RecipeForm'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.actions1);
  const editId = route.params?.id;
  const existing = useRecipe(editId ?? 0, !!editId);
  const original = editId ? existing.data : undefined;
  const scroll = useRef<ScrollViewInstance>(null);
  const inputs = useRef<(Focusable | null)[]>([]);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const [photo, setPhoto] = useState<{ uri: string; mime: string } | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [leaveAction, setLeaveAction] = useState<null | (() => void)>(null);
  const saved = useRef(false);

  const { control, handleSubmit, reset, watch, setError, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });
  const { fields, insert, remove } = useFieldArray({ control, name: 'ingredients' });

  useEffect(() => {
    if (original) reset(fromRecipe(original));
  }, [original, reset]);

  useEffect(() => {
    if (focusIndex !== null) {
      const el = inputs.current[focusIndex];
      if (el && typeof el.focus === 'function') el.focus.call(el);
      setFocusIndex(null);
    }
  }, [fields.length, focusIndex]);

  useLayoutEffect(() => {
    navigation.setOptions({ title: editId ? 'Edytuj przepis' : 'Dopisz przepis' });
  }, [navigation, editId]);

  // Pytanie przed wyjściem z niezapisanymi zmianami (kontrola i swoboda użytkownika).
  useEffect(
    () =>
      navigation.addListener('beforeRemove', (e) => {
        if (saved.current || (!formState.isDirty && !photo)) return;
        e.preventDefault();
        setLeaveAction(() => () => navigation.dispatch(e.data.action));
      }),
    [navigation, formState.isDirty, photo],
  );

  const pickPhoto = async (camera: boolean) => {
    const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showSnack(camera ? 'Brak dostępu do aparatu. Zmień to w ustawieniach telefonu.' : 'Brak dostępu do zdjęć. Zmień to w ustawieniach telefonu.');
      return;
    }
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.6 };
    const res = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (!res.canceled && res.assets[0]) {
      setPhoto({ uri: res.assets[0].uri, mime: res.assets[0].mimeType ?? 'image/jpeg' });
      setRemovePhoto(false);
    }
  };

  const submit = handleSubmit(
    async (f) => {
      const stepLines = f.steps.split('\n').map((s) => s.trim()).filter(Boolean);
      const input: RecipeInput = {
        name: f.name.trim(),
        category: f.category as Category,
        timeMinutes: toNum(f.timeMinutes),
        servings: toNum(f.servings),
        kcal: toNum(f.kcal),
        protein: toNum(f.protein),
        fat: toNum(f.fat),
        carbs: toNum(f.carbs),
        visibility: f.visibility,
        ingredients: f.ingredients
          .map((x) => parseIngredientLine(x.text))
          .filter((p): p is NonNullable<typeof p> => !!p)
          .map((p) => {
            const same = original?.ingredients.find((o) => o.name === p.name);
            return { quantity: p.quantity, unit: p.unit, name: p.name, department: same?.department ?? null };
          }),
        // Kroki, których treść się nie zmieniła, zachowują minutnik i powiązane składniki.
        steps: stepLines.map((text, i) => {
          const o = original?.steps[i];
          return o && o.text === text ? o : { text };
        }),
      };
      setSaving(true);
      try {
        let rec = editId ? await recipeApi.update(editId, input) : await recipeApi.create(input);
        if (photo) rec = await recipeApi.uploadPhoto(rec.id, photo.uri, photo.mime);
        else if (removePhoto && rec.hasPhoto) rec = await recipeApi.deletePhoto(rec.id);
        queryClient.setQueryData(qk.recipe(rec.id), rec);
        await invalidateRecipes();
        saved.current = true;
        showSnack(`Zapisano przepis „${rec.name}”`);
        if (editId) navigation.goBack();
        else navigation.replace('Recipe', { id: rec.id });
      } catch (e) {
        if (e instanceof ApiError && Object.keys(e.fields).length) {
          Object.entries(e.fields).forEach(([k, v]) => {
            const key = k.split(/[.[]/)[0] as keyof Form;
            if (key in EMPTY) setError(key, { message: v });
          });
          showSnack('Popraw pola zaznaczone na czerwono.');
        } else showSnack(errorMessage(e));
      } finally {
        setSaving(false);
      }
    },
    () => {
      showSnack('Uzupełnij pola zaznaczone na czerwono.');
      scroll.current?.scrollTo({ y: 0, animated: true });
    },
  );

  if (editId && existing.isLoading) return <ActivityIndicator style={{ marginTop: 48 }} size="large" />;

  const steps = watch('steps');
  const stepCount = steps.split('\n').filter((x) => x.trim()).length;
  const visibility = watch('visibility');
  const errs = formState.errors;
  const ingredientsError = errs.ingredients?.root?.message ?? errs.ingredients?.message;
  const showExistingPhoto = !photo && !removePhoto && original?.hasPhoto;

  const numField = (name: 'timeMinutes' | 'servings' | 'kcal' | 'protein' | 'fat' | 'carbs', label: string) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <View style={styles.half}>
          <TextInput
            mode="outlined"
            label={label}
            value={field.value}
            onChangeText={(v) => field.onChange(v.replace(/[^\d]/g, ''))}
            onBlur={field.onBlur}
            keyboardType="number-pad"
            error={!!errs[name]}
            testID={`input-${name}`}
          />
          {errs[name] ? <HelperText type="error">{errs[name]?.message}</HelperText> : null}
        </View>
      )}
    />
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TipCard tip="form" />
        <Text variant="bodyMedium" style={[styles.legend, { color: t.colors.onSurfaceVariant }]}>
          * – pole obowiązkowe
        </Text>

        <Controller
          control={control}
          name="name"
          render={({ field }) => (
            <View>
              <TextInput mode="outlined" label="Nazwa *" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={!!errs.name} testID="input-name" />
              {errs.name ? <HelperText type="error">{errs.name.message}</HelperText> : null}
            </View>
          )}
        />

        <Text variant="titleSmall" style={styles.section}>Rodzaj dania *</Text>
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <View style={styles.chips}>
              {CATEGORIES.map((c) => (
                <Chip mode="outlined"
                  key={c}
                  selected={field.value === c}
                  showSelectedOverlay
                  onPress={() => field.onChange(c)}
                  style={[styles.chip, { borderLeftWidth: 6, borderLeftColor: t.custom.categories[c] }]}
                  testID={`chip-${c}`}
                >
                  {CATEGORY_LABEL[c]}
                </Chip>
              ))}
            </View>
          )}
        />
        {errs.category ? <HelperText type="error">{errs.category.message}</HelperText> : null}

        <View style={styles.row}>
          {numField('timeMinutes', 'Czas, min (opcjonalnie)')}
          {numField('servings', 'Porcje (opcjonalnie)')}
        </View>

        <Text variant="titleSmall" style={styles.section}>Składniki * – pisz jak w zeszycie, jeden w linijce</Text>
        {fields.map((f, i) => (
          <Controller
            key={f.id}
            control={control}
            name={`ingredients.${i}.text`}
            render={({ field }) => {
              const p = parseIngredientLine(field.value);
              const q = p ? formatQuantity(p) : '';
              return (
                <View>
                  <View style={styles.ingRow}>
                    <TextInput
                      ref={(el: Focusable | null) => {
                        inputs.current[i] = el;
                      }}
                      mode="outlined"
                      dense
                      value={field.value}
                      onChangeText={field.onChange}
                      placeholder={i === 0 ? 'np. 3 łyżki mąki' : 'kolejny składnik'}
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onSubmitEditing={() => {
                        insert(i + 1, { text: '' }, { shouldFocus: false });
                        setFocusIndex(i + 1);
                      }}
                      style={[styles.ingInput, { backgroundColor: t.custom.note }]}
                      outlineColor={t.custom.noteBorder}
                      textColor={t.custom.onNote}
                      accessibilityLabel={`Składnik ${i + 1}`}
                      testID={`input-ingredient-${i}`}
                    />
                    {fields.length > 1 && (
                      <IconButton icon="close" onPress={() => remove(i)} accessibilityLabel={`Usuń składnik ${i + 1}`} />
                    )}
                  </View>
                  {p ? (
                    <Text variant="bodySmall" style={[styles.parsed, { color: t.colors.onSurfaceVariant }]}>
                      {q ? (
                        <>ilość: <Text style={styles.bold}>{q}</Text> · </>
                      ) : null}
                      produkt: <Text style={styles.bold}>{p.name}</Text>
                    </Text>
                  ) : (
                    <View style={{ height: 6 }} />
                  )}
                </View>
              );
            }}
          />
        ))}
        <Button
          mode="text"
          icon="plus"
          onPress={() => {
            insert(fields.length, { text: '' }, { shouldFocus: false });
            setFocusIndex(fields.length);
          }}
          style={styles.left}
        >
          Kolejny składnik
        </Button>
        {ingredientsError ? <HelperText type="error">{ingredientsError}</HelperText> : null}

        <Text variant="titleSmall" style={styles.section}>Kroki * – każdy krok w nowej linijce (Enter)</Text>
        <Controller
          control={control}
          name="steps"
          render={({ field }) => (
            <TextInput
              mode="outlined"
              multiline
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              placeholder={'np. Ugotuj ziemniaki do miękkości.\nZeszklij cebulę.'}
              style={styles.steps}
              error={!!errs.steps}
              testID="input-steps"
            />
          )}
        />
        <HelperText type={errs.steps ? 'error' : 'info'}>
          {errs.steps?.message ?? `${stepCount} ${plural(stepCount, 'krok', 'kroki', 'kroków')}`}
        </HelperText>

        <Text variant="titleSmall" style={styles.section}>Wartości odżywcze na porcję (opcjonalnie)</Text>
        <View style={styles.row}>
          {numField('kcal', 'kcal')}
          {numField('protein', 'Białko, g')}
        </View>
        <View style={styles.row}>
          {numField('fat', 'Tłuszcze, g')}
          {numField('carbs', 'Węglowodany, g')}
        </View>

        <Text variant="titleSmall" style={styles.section}>Zdjęcie (opcjonalnie)</Text>
        {photo ? (
          <Image source={{ uri: photo.uri }} style={styles.photo} accessibilityLabel="Wybrane zdjęcie" />
        ) : showExistingPhoto && original ? (
          <RecipeThumb recipe={original} height={160} size={160} radius={12} />
        ) : null}
        <View style={styles.row}>
          <Button mode="outlined" icon="image-outline" onPress={() => pickPhoto(false)} style={styles.half}>
            {photo || showExistingPhoto ? 'Zmień zdjęcie' : 'Dodaj zdjęcie'}
          </Button>
          {Platform.OS !== 'web' && (
            <Button mode="outlined" icon="camera-outline" onPress={() => pickPhoto(true)} style={styles.half}>
              Zrób zdjęcie
            </Button>
          )}
        </View>
        {(photo || showExistingPhoto) && (
          <Button mode="text" icon="trash-can-outline" textColor={t.colors.error} onPress={() => { setPhoto(null); setRemovePhoto(true); }} style={styles.left}>
            Usuń zdjęcie
          </Button>
        )}

        <Text variant="titleSmall" style={styles.section}>Kto widzi przepis?</Text>
        <Controller
          control={control}
          name="visibility"
          render={({ field }) => (
            <RadioButton.Group value={field.value} onValueChange={field.onChange}>
              <RadioButton.Item label="Tylko ja" value="PRIVATE" position="leading" labelStyle={styles.radioLabel} style={styles.radio} />
              <RadioButton.Item label="Wszyscy użytkownicy RecipeBox" value="PUBLIC" position="leading" labelStyle={styles.radioLabel} style={styles.radio} testID="radio-public" />
            </RadioButton.Group>
          )}
        />
        <Text variant="bodyMedium" style={[styles.explain, { backgroundColor: t.custom.infoBg, color: t.custom.info }]}>
          {visibility === 'PUBLIC'
            ? 'Przepis zobaczą wszyscy użytkownicy aplikacji w wyszukiwarce, w sekcji „Od innych”. Możesz go w każdej chwili ukryć, wybierając „Tylko ja”.'
            : 'Przepis zobaczysz tylko Ty. Nie trafi do wyszukiwarki innych osób.'}
        </Text>
      </ScrollView>

      <View style={[styles.actions, { backgroundColor: t.colors.background, borderTopColor: t.colors.outlineVariant }]}>
        <Button mode="contained" onPress={() => submit()} loading={saving} disabled={saving} contentStyle={styles.btn} testID="btn-save">
          Zapisz przepis
        </Button>
      </View>

      <Portal>
        <Dialog visible={!!leaveAction} onDismiss={() => setLeaveAction(null)}>
          <Dialog.Title>Odrzucić zmiany?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyLarge">Przepis nie został zapisany. Jeśli wyjdziesz, wpisane dane przepadną.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLeaveAction(null)}>Zostań</Button>
            <Button
              textColor={t.colors.error}
              onPress={() => {
                const a = leaveAction;
                saved.current = true;
                setLeaveAction(null);
                a?.();
              }}
            >
              Odrzuć
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  legend: { marginBottom: 8 },
  section: { fontWeight: '700', marginTop: 18, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 40, justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 10, marginTop: 8 },
  half: { flex: 1 },
  ingRow: { flexDirection: 'row', alignItems: 'center' },
  ingInput: { flex: 1 },
  parsed: { marginLeft: 4, marginTop: 2, marginBottom: 6 },
  bold: { fontWeight: '700' },
  left: { alignSelf: 'flex-start' },
  steps: { minHeight: 140 },
  photo: { width: '100%', height: 160, borderRadius: 12 },
  radio: { paddingHorizontal: 0 },
  radioLabel: { textAlign: 'left' },
  explain: { padding: 10, borderRadius: 10, overflow: 'hidden', marginTop: 4 },
  actions: { borderTopWidth: StyleSheet.hairlineWidth, padding: 12 },
  btn: { minHeight: 52 },
});
