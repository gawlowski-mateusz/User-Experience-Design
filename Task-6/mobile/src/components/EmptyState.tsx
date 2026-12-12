import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useAppTheme } from '../theme/theme';

interface Props {
  icon: string;
  title: string;
  text?: string;
  children?: React.ReactNode;
}

/** Pusty stan zawsze mówi, co zrobić dalej (wnioski z przeglądu kognitywnego, problem P05). */
export function EmptyState({ icon, title, text, children }: Props) {
  const t = useAppTheme();
  return (
    <View style={styles.box}>
      <View style={[styles.circle, { backgroundColor: t.custom.card }]}>
        <Icon source={icon} size={44} color={t.colors.primary} />
      </View>
      <Text variant="titleLarge" style={styles.title}>
        {title}
      </Text>
      {text ? (
        <Text variant="bodyLarge" style={[styles.text, { color: t.colors.onSurfaceVariant }]}>
          {text}
        </Text>
      ) : null}
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 8 },
  circle: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title: { fontWeight: '700', textAlign: 'center' },
  text: { textAlign: 'center', marginTop: 6 },
  actions: { alignSelf: 'stretch', gap: 10, marginTop: 16 },
});
