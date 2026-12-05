import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors } from "../../ui/theme.js";

// Label + input + red error text.
// Any TextInput prop (value, onChangeText, placeholder, secureTextEntry,
// keyboardType, multiline...) is passed straight through.
export default function FormField({ label, error, style, ...inputProps }) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, !!error && styles.inputError, style]}
        placeholderTextColor="#9E9E9E"
        {...inputProps}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  inputError: {
    borderColor: "#C62828",
  },
  error: {
    color: "#C62828",
    fontSize: 13,
    marginTop: 4,
  },
});
