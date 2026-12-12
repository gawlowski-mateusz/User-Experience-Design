import { Image, StyleSheet, View } from 'react-native';
import { Icon } from 'react-native-paper';
import { recipeApi } from '../api/endpoints';
import type { Category } from '../api/types';
import { useAuth } from '../store/auth';
import { useAppTheme } from '../theme/theme';

export const CATEGORY_ICON: Record<Category, string> = {
  SNIADANIE: 'coffee-outline',
  ZUPA: 'pot-steam-outline',
  OBIAD: 'silverware-fork-knife',
  DESER: 'cupcake',
  KOLACJA: 'food-variant',
};

interface Props {
  recipe: { id: number; category: Category; hasPhoto: boolean; photoVersion: number };
  size?: number;
  height?: number;
  radius?: number;
}

/** Zdjęcie dania albo kolorowa miniatura z ikoną rodzaju dania (kolor zawsze z nazwą na karcie). */
export function RecipeThumb({ recipe, size = 56, height, radius = 10 }: Props) {
  const t = useAppTheme();
  const token = useAuth((s) => s.token);
  const h = height ?? size;
  const style = { width: height ? '100%' as const : size, height: h, borderRadius: radius };
  if (recipe.hasPhoto && token) {
    return (
      <Image
        accessibilityIgnoresInvertColors
        style={[style, styles.img]}
        source={{
          uri: recipeApi.photoUrl(recipe.id, recipe.photoVersion),
          headers: { Authorization: `Bearer ${token}` },
        }}
      />
    );
  }
  return (
    <View style={[style, styles.box, { backgroundColor: t.custom.categories[recipe.category] }]}>
      <Icon source={CATEGORY_ICON[recipe.category]} size={Math.round(Math.min(size, h) * 0.5)} color={t.custom.thumbIcon} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  img: { resizeMode: 'cover' },
});
