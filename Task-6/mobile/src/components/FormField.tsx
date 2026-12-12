import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { HelperText, TextInput, type TextInputProps } from 'react-native-paper';

type Props = Omit<TextInputProps, 'error' | 'ref'> & {
  label: string;
  error?: string;
  hint?: string;
  password?: boolean;
};

/** Pole formularza z etykietą, komunikatem błędu przy polu i opcjonalnym „Pokaż hasło”. */
export function FormField({ label, error, hint, password, style, ...rest }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.box}>
      <TextInput
        mode="outlined"
        label={label}
        error={!!error}
        secureTextEntry={password && !visible}
        right={
          password ? (
            <TextInput.Icon
              icon={visible ? 'eye-off-outline' : 'eye-outline'}
              onPress={() => setVisible((v) => !v)}
              accessibilityLabel={visible ? 'Ukryj hasło' : 'Pokaż hasło'}
            />
          ) : undefined
        }
        style={[styles.input, style]}
        {...rest}
      />
      {error ? (
        <HelperText type="error" visible style={styles.helper}>
          {error}
        </HelperText>
      ) : hint ? (
        <HelperText type="info" visible style={styles.helper}>
          {hint}
        </HelperText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginBottom: 10 },
  input: { fontSize: 16 },
  helper: { paddingHorizontal: 2 },
});
