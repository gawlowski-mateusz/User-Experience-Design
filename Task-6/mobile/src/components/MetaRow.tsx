import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useAppTheme } from '../theme/theme';
import { plural } from '../utils/plural';

interface Props {
  timeMinutes?: number;
  kcal?: number;
  protein?: number;
  servings?: number;
  large?: boolean;
}

/** Czas (minutnik), kalorie na porcję (płomień) i białko – liczby, które użytkownicy chcą widzieć od razu (R07). */
export function MetaRow({ timeMinutes, kcal, protein, servings, large }: Props) {
  const t = useAppTheme();
  const color = large ? t.colors.onSurface : t.colors.onSurfaceVariant;
  const size = large ? 20 : 16;
  const variant = large ? 'bodyLarge' : 'bodyMedium';
  const parts: React.ReactNode[] = [];
  if (timeMinutes) {
    parts.push(
      <View key="t" style={styles.item} accessibilityLabel={`Czas ${timeMinutes} minut`}>
        <Icon source="timer-outline" size={size} color={color} />
        <Text variant={variant} style={{ color }}>{timeMinutes} min</Text>
      </View>,
    );
  }
  if (kcal) {
    parts.push(
      <View key="k" style={styles.item} accessibilityLabel={`${kcal} kilokalorii na porcję`}>
        <Icon source="fire" size={size} color={color} />
        <Text variant={variant} style={{ color }}>{kcal} kcal/porcja</Text>
      </View>,
    );
  }
  if (protein && !large) {
    parts.push(
      <Text key="b" variant={variant} style={{ color }} accessibilityLabel={`białko ${protein} gramów`}>
        B {protein} g
      </Text>,
    );
  }
  if (servings && large) {
    parts.push(
      <View key="s" style={styles.item}>
        <Icon source="account-multiple-outline" size={size} color={color} />
        <Text variant={variant} style={{ color }}>
          {servings} {plural(servings, 'porcja', 'porcje', 'porcji')}
        </Text>
      </View>,
    );
  }
  return <View style={[styles.row, large && { gap: 16 }]}>{parts}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
