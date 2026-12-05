import { Pressable, StyleSheet, Text, View } from "react-native";
import { ClayCard } from "../../ui/components.js";
import { clay, colors } from "../../ui/theme.js";
import { daysLeft, expiryStatus, formatInWords } from "../../utils/expiry.js";
import StatusBadge from "./StatusBadge";

const CATEGORY_ICONS = {
  food: "🍎",
  medicine: "💊",
};

// onPress is OPTIONAL:
//  - in lists:    <ItemCard item={item} onPress={() => openItem(item.id)} />
//  - in details:  <ItemCard item={item} />   (not pressable)
export default function ItemCard({ item, onPress }) {
  const status = expiryStatus(item.expiryDate);

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.wrapper, pressed && styles.pressed]}
    >
      <ClayCard style={styles.card}>
        {/* icon sits in a sunk-in clay circle */}
        <View style={styles.iconBubble}>
          <Text style={styles.icon}>
            {CATEGORY_ICONS[item.category] || "📦"}
          </Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.date}>
            Expires: {formatInWords(item.expiryDate)}
          </Text>
          <Text style={styles.daysLeft}>{daysLeft(item.expiryDate)}</Text>
        </View>

        <StatusBadge status={status} />
      </ClayCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
  },
  iconBubble: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    boxShadow: clay.pressed,
  },
  icon: {
    fontSize: 24,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  date: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  daysLeft: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    marginTop: 2,
  },
});
