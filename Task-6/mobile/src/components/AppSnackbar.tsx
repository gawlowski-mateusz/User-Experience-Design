import { Snackbar } from 'react-native-paper';
import { useSnackbar } from '../store/snackbar';
import { useAppTheme } from '../theme/theme';

/** Jeden komunikat na raz, 6 sekund – tyle samo co w makiecie z zadania 5. */
export function AppSnackbar() {
  const t = useAppTheme();
  const { id, text, action, hide, bottom } = useSnackbar();
  return (
    <Snackbar
      key={id}
      visible={!!text}
      onDismiss={hide}
      duration={6000}
      wrapperStyle={{ bottom }}
      action={action ? { label: action.label, onPress: action.onPress, textColor: t.dark ? t.colors.onPrimary : '#FFB59C' } : undefined}
    >
      {text ?? ''}
    </Snackbar>
  );
}
