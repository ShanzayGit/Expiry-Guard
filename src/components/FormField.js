import { StyleSheet, Text, TextInput, View } from "react-native";
import { clay, colors, radius } from "../../ui/theme.js";

const ERROR_COLOR = "#D64545"; // darker than colors.red so the text is readable

// Label + soft "pressed-in" clay input + error text.
// Any TextInput prop (value, onChangeText, placeholder, secureTextEntry...)
// is passed straight through.
export default function FormField({ label, error, style, ...inputProps }) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, !!error && styles.inputError, style]}
        placeholderTextColor={colors.muted}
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
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.bg,
    borderRadius: radius.button,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
    color: colors.text,
    boxShadow: clay.pressed, // sunk-in look
  },
  inputError: {
    borderWidth: 2,
    borderColor: colors.red,
  },
  error: {
    color: ERROR_COLOR,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
  },
});
