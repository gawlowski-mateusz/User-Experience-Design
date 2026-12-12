import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useAuth } from '../store/auth';
import { usePrefs } from '../store/prefs';
import { useAppTheme } from '../theme/theme';
import { TIPS, type TipKey } from '../help/content';

interface Props {
  tip: TipKey;
  onMore?: () => void;
}

/**
 * Wskazówka kontekstowa pokazywana przy pierwszej wizycie na ekranie.
 * Znika po „Rozumiem”; można ją przywrócić w Profilu („Pokaż ponownie wskazówki”).
 */
export function TipCard({ tip, onMore }: Props) {
  const t = useAppTheme();
  const email = useAuth((s) => s.email) ?? '';
  const seen = usePrefs((s) => s.seenTips[`${email}:${tip}`]);
  const dismiss = usePrefs((s) => s.dismissTip);
  if (seen) return null;
  const c = TIPS[tip];
  return (
    <View
      style={[styles.box, { backgroundColor: t.custom.infoBg, borderColor: t.custom.info }]}
      accessibilityRole="summary"
      testID={`tip-${tip}`}
    >
      <View style={styles.head}>
        <Icon source="lightbulb-on-outline" size={22} color={t.custom.info} />
        <Text variant="titleSmall" style={[styles.title, { color: t.custom.info }]}>
          Wskazówka: {c.title}
        </Text>
      </View>
      {c.lines.map((l) => (
        <Text key={l} variant="bodyMedium" style={styles.line}>
          • {l}
        </Text>
      ))}
      <View style={styles.actions}>
        {onMore && (
          <Button mode="text" onPress={onMore} textColor={t.custom.info} compact>
            Więcej w Pomocy
          </Button>
        )}
        <Button mode="contained-tonal" onPress={() => dismiss(email, tip)} compact style={styles.ok}>
          Rozumiem
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 12, borderLeftWidth: 4, padding: 12, marginBottom: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  title: { fontWeight: '700', flex: 1 },
  line: { marginTop: 2 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 6 },
  ok: { minWidth: 110 },
});
