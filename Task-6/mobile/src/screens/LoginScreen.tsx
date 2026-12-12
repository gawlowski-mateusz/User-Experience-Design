import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText } from 'react-native-paper';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { errorMessage } from '../api/client';
import { authApi } from '../api/endpoints';
import { FormField } from '../components/FormField';
import type { AuthScreenProps } from '../navigation/types';
import { useAuth } from '../store/auth';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';

const schema = z.object({
  email: z.string().trim().min(1, 'Wpisz adres e-mail.'),
  password: z.string().min(1, 'Wpisz hasło.'),
});
type Form = z.infer<typeof schema>;

export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const signIn = useAuth((s) => s.signIn);
  useSnackOffset(SNACK.none);
  const [busy, setBusy] = useState(false);
  const [error, setErrorText] = useState<string | null>(null);
  const { control, handleSubmit, getValues, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { email: route.params?.email ?? '', password: '' },
  });

  const submit = handleSubmit(async ({ email, password }) => {
    setBusy(true);
    setErrorText(null);
    try {
      const res = await authApi.login(email.trim(), password);
      await signIn(res);
      showSnack('Witaj ponownie!');
    } catch (e) {
      setErrorText(errorMessage(e));
    } finally {
      setBusy(false);
    }
  });

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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
              autoComplete="current-password"
              onSubmitEditing={() => submit()}
              testID="input-password"
            />
          )}
        />
        {error ? (
          <HelperText type="error" visible style={styles.error}>
            {error}
          </HelperText>
        ) : null}
        <Button mode="contained" onPress={() => submit()} loading={busy} disabled={busy} contentStyle={styles.btn} style={styles.submit} testID="btn-submit">
          Zaloguj się
        </Button>
        <View style={styles.links}>
          <Button mode="text" onPress={() => navigation.navigate('ForgotPassword', { email: getValues('email') })} testID="btn-forgot">
            Nie pamiętam hasła
          </Button>
          <Button mode="text" onPress={() => navigation.replace('Register')}>
            Nie mam konta – utwórz konto
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  btn: { minHeight: 52 },
  submit: { marginTop: 12 },
  error: { fontSize: 15 },
  links: { marginTop: 12, alignItems: 'center' },
});
