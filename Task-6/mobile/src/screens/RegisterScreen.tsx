import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ApiError, errorMessage } from '../api/client';
import { authApi } from '../api/endpoints';
import { FormField } from '../components/FormField';
import { PasswordRules } from '../components/PasswordRules';
import type { AuthScreenProps } from '../navigation/types';
import { useAuth } from '../store/auth';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';

const schema = z.object({
  email: z.email('Wpisz adres e-mail, np. jan@poczta.pl.'),
  password: z
    .string()
    .min(8, 'Hasło nie spełnia wymagań wypisanych poniżej.')
    .regex(/\d/, 'Hasło nie spełnia wymagań wypisanych poniżej.'),
});
type Form = z.infer<typeof schema>;

/** Rejestracja – tylko dwa pola (miara z QFD: ≤ 2 pola), komunikat błędu przy polu. */
export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.none);
  const signIn = useAuth((s) => s.signIn);
  const [busy, setBusy] = useState(false);
  const { control, handleSubmit, setError, watch, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async ({ email, password }) => {
    setBusy(true);
    try {
      const res = await authApi.register(email.trim(), password);
      await signIn(res);
      showSnack('Konto utworzone. Witaj w RecipeBox!');
    } catch (e) {
      if (e instanceof ApiError && e.fields.email) setError('email', { message: e.fields.email });
      else if (e instanceof ApiError && e.fields.password) setError('password', { message: e.fields.password });
      else showSnack(errorMessage(e));
    } finally {
      setBusy(false);
    }
  });

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="bodyLarge" style={[styles.lead, { color: t.colors.onSurfaceVariant }]}>
          Wystarczą adres e-mail i hasło. Przepisy, plan i lista zapiszą się na Twoim koncie.
        </Text>
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <FormField
              label="E-mail"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={formState.errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              placeholder="np. jan@poczta.pl"
              testID="input-email"
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <FormField
              label="Hasło"
              password
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={formState.errors.password?.message}
              autoCapitalize="none"
              autoComplete="new-password"
              testID="input-password"
            />
          )}
        />
        <PasswordRules password={watch('password')} />
        <Button mode="contained" onPress={() => submit()} loading={busy} disabled={busy} contentStyle={styles.btn} style={styles.submit} testID="btn-submit">
          Utwórz konto
        </Button>
        <Button mode="text" onPress={() => navigation.replace('Login')}>
          Mam już konto – zaloguj się
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  lead: { marginBottom: 14 },
  btn: { minHeight: 52 },
  submit: { marginTop: 20, marginBottom: 8 },
});
