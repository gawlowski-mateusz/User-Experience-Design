import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppStackParams } from '../navigation/types';
import { HeaderButton, HeaderButtons } from './HeaderButton';

/** Podpisany przycisk „Profil” w nagłówku wszystkich czterech zakładek (poprawka R02). */
export function ProfileHeaderButton({ extra }: { extra?: React.ReactNode }) {
  const nav = useNavigation<NativeStackNavigationProp<AppStackParams>>();
  return (
    <HeaderButtons>
      {extra}
      <HeaderButton icon="account-circle-outline" label="Profil" onPress={() => nav.navigate('Profile')} testID="btn-profile" />
    </HeaderButtons>
  );
}
