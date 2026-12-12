import { StyleSheet, View } from 'react-native';
import { IconButton, SegmentedButtons, Text } from 'react-native-paper';
import { useAppTheme } from '../theme/theme';
import { rangeLabel, weekDays, weekName } from '../utils/dates';

interface Props {
  offset: number;
  onChange: (offset: number) => void;
}

/** Tydzień kalendarzowy pn–nd z przełącznikiem „Ten tydzień / Następny tydzień” (poprawka R13). */
export function WeekSwitcher({ offset, onChange }: Props) {
  const t = useAppTheme();
  const days = weekDays(offset);
  return (
    <View>
      <SegmentedButtons
        value={offset === 0 || offset === 1 ? String(offset) : ''}
        onValueChange={(v) => onChange(Number(v))}
        buttons={[
          { value: '0', label: 'Ten tydzień', style: styles.seg },
          { value: '1', label: 'Następny tydzień', style: styles.seg },
        ]}
        style={styles.segments}
      />
      <View style={styles.row}>
        <IconButton icon="chevron-left" onPress={() => onChange(offset - 1)} accessibilityLabel="Poprzedni tydzień" />
        <View style={styles.center} accessibilityLiveRegion="polite">
          <Text variant="titleMedium" style={styles.range}>
            {rangeLabel(days[0], days[6])}
          </Text>
          <Text variant="bodySmall" style={{ color: t.colors.onSurfaceVariant }}>
            {weekName(offset)}
          </Text>
        </View>
        <IconButton icon="chevron-right" onPress={() => onChange(offset + 1)} accessibilityLabel="Następny tydzień" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  segments: { marginBottom: 4 },
  seg: { minHeight: 44 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  center: { alignItems: 'center', flex: 1 },
  range: { fontWeight: '700' },
});
