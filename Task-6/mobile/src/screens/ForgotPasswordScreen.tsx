import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { errorMessage } from '../api/client';
import { authApi } from '../api/endpoints';
import { FormField } from '../components/FormField';
import type { AuthScreenProps } from '../navigation/types';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';

/** Odzyskanie konta bez pomocy (poprawka R03): kod wysyłany e-mailem, ważny 30 minut. */
export function ForgotPasswordScreen({ navigation, route }: AuthScreenProps<'ForgotPassword'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.none);
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const e = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) {
      setError('Wpisz adres e-mail, np. jan@poczta.pl.');
      return;
    }
    setBusy(true);
    try {
      const res = await authApi.forgotPassword(e);
      showSnack(res.message);
      navigation.navigate('ResetPassword', { email: e });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text variant="bodyLarge" style={[styles.lead, { color: t.colors.onSurfaceVariant }]}>
        Wpisz adres e-mail konta. Wyślemy na niego 6-cyfrowy kod, którym ustawisz nowe hasło.
      </Text>
      <FormField
        label="E-mail"
        value={email}
        onChangeText={(v) => { setEmail(v); setError(undefined); }}
        error={error}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        onSubmitEditing={send}
        testID="input-forgot-email"
      />
      <Button mode="contained" onPress={send} loading={busy} disabled={busy} contentStyle={styles.btn} style={styles.submit}>
        Wyślij kod
      </Button>
      <Button mode="text" onPress={() => navigation.navigate('ResetPassword', { email: email.trim() })} disabled={!email.trim()}>
        Mam już kod
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  lead: { marginBottom: 14 },
  btn: { minHeight: 52 },
  submit: { marginTop: 8, marginBottom: 8 },
});
