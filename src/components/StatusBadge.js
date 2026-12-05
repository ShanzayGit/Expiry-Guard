import { StyleSheet, Text, View } from "react-native";

// All status colors and labels live here, so one edit changes everywhere.
export const STATUS_STYLES = {
  expired: { label: "Expired", color: "#C62828", background: "#FDECEA" },
  soon: { label: "Expiring soon", color: "#E65100", background: "#FFF3E0" },
  safe: { label: "Safe", color: "#2E7D32", background: "#E8F5E9" },
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.safe;

  return (
    <View style={[styles.badge, { backgroundColor: style.background }]}>
      <Text style={[styles.text, { color: style.color }]}>{style.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
