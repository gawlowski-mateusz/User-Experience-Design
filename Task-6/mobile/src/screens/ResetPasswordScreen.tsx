import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { ApiError, errorMessage } from '../api/client';
import { authApi } from '../api/endpoints';
import { FormField } from '../components/FormField';
import { PasswordRules, passwordOk } from '../components/PasswordRules';
import type { AuthScreenProps } from '../navigation/types';
import { useAuth } from '../store/auth';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';

export function ResetPasswordScreen({ route }: AuthScreenProps<'ResetPassword'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.none);
  const signIn = useAuth((s) => s.signIn);
  const { email } = route.params;
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ code?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const e: typeof errors = {};
    if (!/^\d{6}$/.test(code.trim())) e.code = 'Kod ma 6 cyfr – przepisz go z e-maila.';
    if (!passwordOk(password)) e.password = 'Hasło nie spełnia wymagań wypisanych poniżej.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const res = await authApi.resetPassword(email, code.trim(), password);
      await signIn(res);
      showSnack('Hasło zmienione. Jesteś zalogowany.');
    } catch (err) {
      if (err instanceof ApiError && err.fields.code) setErrors({ code: err.fields.code });
      else showSnack(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    try {
      await authApi.forgotPassword(email);
      showSnack('Wysłaliśmy nowy kod. Poprzedni kod przestał działać.');
    } catch (err) {
      showSnack(errorMessage(err));
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text variant="bodyLarge" style={[styles.lead, { color: t.colors.onSurfaceVariant }]}>
        Sprawdź skrzynkę {email}. Wpisz kod z wiadomości i nowe hasło.
      </Text>
      <FormField
        label="Kod z e-maila"
        value={code}
        onChangeText={(v) => setCode(v.replace(/[^\d]/g, '').slice(0, 6))}
        error={errors.code}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        hint="6 cyfr, ważny 30 minut"
        testID="input-code"
      />
      <FormField
        label="Nowe hasło"
        password
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        autoCapitalize="none"
        autoComplete="new-password"
        testID="input-new-password"
      />
      <PasswordRules password={password} />
      <Button mode="contained" onPress={submit} loading={busy} disabled={busy} contentStyle={styles.btn} style={styles.submit}>
        Ustaw nowe hasło
      </Button>
      <Button mode="text" onPress={resend}>
        Nie dostałem kodu – wyślij ponownie
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  lead: { marginBottom: 14 },
  btn: { minHeight: 52 },
  submit: { marginTop: 20, marginBottom: 8 },
});
