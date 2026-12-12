import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { errorMessage } from '../api/client';
import { recipeApi } from '../api/endpoints';
import { qk, queryClient, useRecipe } from '../api/queries';
import type { AppScreenProps } from '../navigation/types';
import { SNACK, showSnack, useSnackOffset } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';

/** Ekran końcowy gotowania z dodaniem przepisu do ulubionych (prototyp U4). */
export function CookingDoneScreen({ navigation, route }: AppScreenProps<'CookingDone'>) {
  const t = useAppTheme();
  useSnackOffset(SNACK.actions2);
  const { data: r } = useRecipe(route.params.id);
  const fav = useMutation({
    mutationFn: () => recipeApi.favorite(route.params.id, true),
    onSuccess: (res) => {
      queryClient.setQueryData(qk.recipe(res.id), res);
      queryClient.invalidateQueries({ queryKey: qk.mine });
      showSnack('Dodano do ulubionych');
    },
    onError: (e) => showSnack(errorMessage(e)),
  });
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.colors.background }]}>
      <View style={styles.center}>
        <View style={[styles.circle, { backgroundColor: t.colors.primaryContainer }]}>
          <Icon source="silverware-fork-knife" size={56} color={t.colors.primary} />
        </View>
        <Text variant="displaySmall" style={styles.title}>Smacznego!</Text>
        <Text variant="bodyLarge" style={{ color: t.colors.onSurfaceVariant, textAlign: 'center' }}>Ugotowano: {r?.name}</Text>
      </View>
      <View style={styles.actions}>
        {r?.mine && !r.favorite && (
          <Button mode="outlined" icon="heart-outline" onPress={() => fav.mutate()} loading={fav.isPending} contentStyle={styles.btn}>
            Dodaj do ulubionych
          </Button>
        )}
        <Button mode="contained" onPress={() => navigation.goBack()} contentStyle={styles.btn}>
          Wróć do przepisu
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  circle: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title: { fontWeight: '800' },
  actions: { gap: 12 },
  btn: { minHeight: 52 },
});
