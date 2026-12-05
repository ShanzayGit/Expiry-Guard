import { StyleSheet, Text, View } from "react-native";
import { ClayCard } from "../../ui/components.js";
import { clay, colors } from "../../ui/theme.js";
import { expiryStatus } from "../../utils/expiry";
import { useItems } from "../hooks/useItems";
import { STATUS_STYLES } from "./StatusBadge";

// One clay tile: colored bubble with the number + label
function SummaryBox({ status, label, count }) {
  return (
    <ClayCard style={styles.box}>
      <View
        style={[
          styles.bubble,
          { backgroundColor: STATUS_STYLES[status].color },
        ]}
      >
        <Text style={styles.count}>{count}</Text>
      </View>
      <Text style={styles.label}>{label}</Text>
    </ClayCard>
  );
}

export default function SummaryCard() {
  const { items } = useItems();

  // Count everything in a single pass
  const counts = { expired: 0, soon: 0, safe: 0 };

  items.forEach((item) => {
    const status = expiryStatus(item.expiryDate);
    if (status in counts) counts[status] += 1; // ignores "unknown" dates
  });

  return (
    <View style={styles.row}>
      <SummaryBox status="expired" label="Expired" count={counts.expired} />
      <SummaryBox status="soon" label="Expiring soon" count={counts.soon} />
      <SummaryBox status="safe" label="Safe" count={counts.safe} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
    marginHorizontal: 16,
    marginVertical: 12,
  },
  box: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 6,
  },
  bubble: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: clay.raised,
  },
  count: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
  },
  label: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
    textAlign: "center",
  },
});
