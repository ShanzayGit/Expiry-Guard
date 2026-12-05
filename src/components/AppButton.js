import { Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../../ui/theme.js";

// variant: "primary" (filled) | "green" (filled) | "outline" | "danger"
export default function AppButton({
  title,
  onPress,
  variant = "primary",
  style,
}) {
  const textColor =
    variant === "outline"
      ? colors.primary
      : variant === "danger"
        ? "#C62828"
        : "#FFFFFF";

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text style={[styles.text, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  pressed: {
    opacity: 0.75,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  green: {
    backgroundColor: "#2E7D32",
  },
  outline: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  danger: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#C62828",
  },
  text: {
    fontSize: 16,
    fontWeight: "700",
  },
});
