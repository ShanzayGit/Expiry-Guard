import { Pressable, StyleSheet, Text, View } from "react-native";
import { clay, colors, glassShadow, radius } from "./theme.js";
console.log("COMPONENTS COLORS:", colors);
// Soft glowing colour blobs behind everything, so the glass has something to show through
const blob = (color) =>
  `radial-gradient(circle closest-side, rgba(${color},0.85), rgba(${color},0))`;

export function Background({ children }) {
  return (
    <View style={styles.root}>
      <View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            top: -90,
            left: -70,
            width: 320,
            height: 320,
            experimental_backgroundImage: blob("255,170,205"),
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            top: 260,
            right: -120,
            width: 360,
            height: 360,
            experimental_backgroundImage: blob("150,190,255"),
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            bottom: -100,
            left: -40,
            width: 320,
            height: 320,
            experimental_backgroundImage: blob("160,235,200"),
          },
        ]}
      />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

// A puffy clay card
export function ClayCard({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// A clay button that sinks in when pressed. variant: 'soft' | 'primary' | 'green'
export function ClayButton({
  title,
  onPress,
  variant = "soft",
  selected = false,
  style,
}) {
  const filled = variant !== "soft";
  const bg =
    variant === "primary"
      ? colors.primary
      : variant === "green"
        ? colors.green
        : colors.surface;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          boxShadow: pressed || selected ? clay.pressed : clay.raised,
        },
        selected && { borderWidth: 2, borderColor: colors.green },
        style,
      ]}
    >
      <Text
        style={[styles.buttonText, { color: filled ? "#fff" : colors.text }]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

// A frosted glass panel for headers, sheets, and bars
export function GlassPanel({ children, style }) {
  return <View style={[styles.glass, style]}>{children}</View>;
}

// A small colour pill for expiry status: green, yellow, or red
export function StatusPill({ status, label }) {
  return (
    <View style={[styles.pill, { backgroundColor: colors[status] }]}>
      <Text style={styles.pillText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: "hidden" },
  content: { flex: 1 },
  blob: { position: "absolute" },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    boxShadow: clay.raised,
  },
  button: {
    borderRadius: radius.button,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  buttonText: { fontSize: 16, fontWeight: "700" },
  glass: {
    backgroundColor: "rgba(255,255,255,0.38)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.75)",
    borderRadius: radius.card,
    padding: 18,
    boxShadow: glassShadow,
    experimental_backgroundImage:
      "linear-gradient(135deg, rgba(255,255,255,0.55), rgba(255,255,255,0.10))",
  },
  pill: {
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 14,
    alignSelf: "flex-start",
  },
  pillText: { color: colors.text, fontWeight: "700", fontSize: 13 },
});
