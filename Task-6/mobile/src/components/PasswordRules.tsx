import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useAppTheme } from '../theme/theme';

export const passwordOk = (p: string) => p.length >= 8 && /\d/.test(p);

/** Wymagania hasła widoczne od początku i odhaczane podczas pisania (W1a). */
export function PasswordRules({ password }: { password: string }) {
  const t = useAppTheme();
  const rules: [boolean, string][] = [
    [password.length >= 8, 'co najmniej 8 znaków'],
    [/\d/.test(password), 'co najmniej jedna cyfra'],
  ];
  return (
    <View style={styles.box}>
      {rules.map(([ok, label]) => (
        <View key={label} style={styles.row} accessibilityLabel={`${label}: ${ok ? 'spełnione' : 'niespełnione'}`}>
          <Icon source={ok ? 'check-circle' : 'circle-outline'} size={18} color={ok ? t.custom.success : t.colors.onSurfaceVariant} />
          <Text variant="bodyMedium" style={{ color: ok ? t.custom.success : t.colors.onSurfaceVariant }}>
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 6, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
