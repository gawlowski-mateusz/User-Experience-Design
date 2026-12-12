import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useAppTheme } from '../theme/theme';

interface Props {
  icon: string;
  label: string;
  onPress: () => void;
  active?: boolean;
  testID?: string;
}

/** Ikona w nagłówku zawsze z podpisem (zasada z zadania 4, poprawka R09). */
export function HeaderButton({ icon, label, onPress, active, testID }: Props) {
  const t = useAppTheme();
  const color = active ? t.colors.primary : t.colors.onSurface;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      style={({ pressed }) => [styles.btn, pressed && { backgroundColor: t.colors.surfaceVariant }]}
      hitSlop={4}
    >
      <Icon source={icon} size={24} color={color} />
      <Text style={[styles.label, { color, fontSize: 11 * t.scale }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export function HeaderButtons({ children }: { children: React.ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginRight: 4 },
  btn: { minWidth: 52, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, paddingHorizontal: 4 },
  label: { marginTop: 1, fontWeight: '600' },
});
