import { Text, TextInput, TextInputProps, View, StyleSheet } from "react-native";
import { useSettings } from "../../store/settings";
import { fonts } from "../../lib/constants/fonts";

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export const TextField = ({ label, error, style, ...props }: Props) => {
  const { theme } = useSettings();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <TextInput
        placeholderTextColor={theme.muted}
        style={[styles.input, { backgroundColor: theme.surface, borderColor: error ? theme.danger : theme.border, color: theme.text }, style]}
        {...props}
      />
      {error ? <Text style={[styles.error, { color: theme.danger }]}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 7 },
  label: { fontFamily: fonts.extrabold, fontSize: 13 },
  input: { borderRadius: 18, borderWidth: 1, fontFamily: fonts.semibold, fontSize: 16, minHeight: 52, paddingHorizontal: 16 },
  error: { fontFamily: fonts.bold, fontSize: 12 },
});
