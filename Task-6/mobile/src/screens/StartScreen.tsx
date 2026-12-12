import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AuthScreenProps } from '../navigation/types';
import { useAuth } from '../store/auth';
import { useAppTheme } from '../theme/theme';
import { SNACK, useSnackOffset } from '../store/snackbar';

/** W1 Start – nazwa i opis aplikacji, dwa równorzędne, opisane przyciski. */
export function StartScreen({ navigation }: AuthScreenProps<'Start'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.actions2);
  const notice = useAuth((s) => s.notice);
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.colors.background }]}>
      <View style={styles.top}>
        <View style={[styles.logo, { backgroundColor: t.colors.primaryContainer, borderColor: t.colors.primary }]}>
          <Icon source="book-open-variant" size={56} color={t.colors.primary} />
        </View>
        <Text variant="displaySmall" style={styles.title} accessibilityRole="header">
          RecipeBox
        </Text>
        <Text variant="bodyLarge" style={[styles.sub, { color: t.colors.onSurfaceVariant }]}>
          Twoja książka kucharska,{'\n'}plan obiadów i lista zakupów
        </Text>
        {notice ? (
          <Text variant="bodyMedium" style={[styles.notice, { backgroundColor: t.custom.infoBg, color: t.custom.info }]}>
            {notice}
          </Text>
        ) : null}
      </View>
      <View style={styles.bottom}>
        <Button mode="contained" onPress={() => navigation.navigate('Register')} contentStyle={styles.btn} testID="btn-register">
          Utwórz konto
        </Button>
        <Button mode="outlined" onPress={() => navigation.navigate('Login')} contentStyle={styles.btn} style={{ borderColor: t.colors.primary }} testID="btn-login">
          Mam konto – zaloguj się
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24, paddingBottom: 24 },
  top: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 112, height: 112, borderRadius: 56, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  title: { fontWeight: '800' },
  sub: { textAlign: 'center', marginTop: 8 },
  notice: { marginTop: 20, padding: 12, borderRadius: 10, overflow: 'hidden', textAlign: 'center' },
  bottom: { gap: 12 },
  btn: { minHeight: 52 },
});
