import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { daysLeft, expiryStatus, formatInWords } from "../../utils/expiry";
import StatusBadge, { STATUS_STYLES } from "./StatusBadge";

const CATEGORY_ICONS = {
  food: "🍎",
  medicine: "💊",
};

// onPress is OPTIONAL:
//  - in lists:       <ItemCard item={item} onPress={() => openItem(item.id)} />
//  - in details:     <ItemCard item={item} />   (plain card, not tappable)
export default function ItemCard({ item, onPress }) {
  const status = expiryStatus(item.expiryDate);
  console.log("status" + status);
  const statusColor = STATUS_STYLES[status].color;

  // Tappable card if onPress is given, otherwise a plain View
  const Wrapper = onPress ? TouchableOpacity : View;
  const wrapperProps = onPress ? { onPress, activeOpacity: 0.7 } : {};

  return (
    <Wrapper style={styles.card} {...wrapperProps}>
      {/* Colored strip on the left shows the status at a glance */}
      <View style={[styles.strip, { backgroundColor: statusColor }]} />

      <Text style={styles.icon}>{CATEGORY_ICONS[item.category] || "📦"}</Text>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.date}>
          Expires: {formatInWords(item.expiryDate)}
        </Text>
        <Text style={[styles.daysLeft, { color: statusColor }]}>
          {daysLeft(item.expiryDate)}
        </Text>
      </View>

      <StatusBadge status={status} />
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    elevation: 2, // Android shadow
    overflow: "hidden",
  },
  strip: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  icon: {
    fontSize: 28,
    marginLeft: 8,
    marginRight: 12,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#212121",
  },
  date: {
    fontSize: 13,
    color: "#757575",
    marginTop: 2,
  },
  daysLeft: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2,
  },
});
