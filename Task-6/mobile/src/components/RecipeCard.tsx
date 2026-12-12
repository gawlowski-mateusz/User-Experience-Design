import { Pressable, StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';
import type { RecipeSummary } from '../api/types';
import { useAppTheme } from '../theme/theme';
import { MetaRow } from './MetaRow';
import { RecipeThumb } from './RecipeThumb';

interface Props {
  recipe: RecipeSummary;
  onPress: () => void;
  onToggleFavorite?: () => void;
  /** Oznaczenie źródła „Moje” / „Od innych · autor” w wynikach wyszukiwania. */
  showSource?: boolean;
}

/** Karta przepisu (metafora M3): miniatura, nazwa, czas, kalorie na porcję. */
export function RecipeCard({ recipe, onPress, onToggleFavorite, showSource }: Props) {
  const t = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Przepis ${recipe.name}`}
      style={({ pressed }) => [styles.card, { backgroundColor: t.custom.card, opacity: pressed ? 0.85 : 1 }]}
    >
      <RecipeThumb recipe={recipe} />
      <View style={styles.body}>
        <Text variant="titleMedium" numberOfLines={2} style={styles.name}>
          {recipe.name}
        </Text>
        <MetaRow timeMinutes={recipe.timeMinutes} kcal={recipe.kcal} protein={showSource ? recipe.protein : undefined} />
        {showSource && (
          <View style={styles.badges}>
            <Text
              variant="labelMedium"
              style={[
                styles.badge,
                recipe.mine
                  ? { backgroundColor: t.colors.primaryContainer, color: t.colors.onPrimaryContainer }
                  : { backgroundColor: t.custom.infoBg, color: t.custom.info },
              ]}
            >
              {recipe.mine ? 'Moje' : `Od innych · ${recipe.author}`}
            </Text>
          </View>
        )}
      </View>
      {onToggleFavorite && (
        <IconButton
          icon={recipe.favorite ? 'heart' : 'heart-outline'}
          iconColor={recipe.favorite ? t.colors.primary : t.colors.onSurfaceVariant}
          onPress={onToggleFavorite}
          accessibilityLabel={recipe.favorite ? `Usuń ${recipe.name} z ulubionych` : `Dodaj ${recipe.name} do ulubionych`}
          size={24}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12, marginBottom: 10, minHeight: 76 },
  body: { flex: 1, minWidth: 0 },
  name: { fontWeight: '700' },
  badges: { flexDirection: 'row', marginTop: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, overflow: 'hidden' },
});
