import { router } from "expo-router";
import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";

import { Background, ClayCard } from "../../../ui/components.js";
import { clay, colors } from "../../../ui/theme.js";
import { daysLeft, expiryStatus } from "../../../utils/expiry";
import { computeRunOut, runOutLabel } from "../../../utils/medicine";
import LoadingScreen from "../../components/LoadingScreen";
import OfflineBanner from "../../components/OfflineBanner";
import { STATUS_STYLES } from "../../components/StatusBadge";
import { useItems } from "../../hooks/useItems";

const CATEGORY_ICONS = {
  food: "🍎",
  medicine: "💊",
};

// "Expired 3 days ago", "Expires today", "Expires tomorrow", "Expires in 5 days"
function alertText(days) {
  if (days < 0) {
    const ago = Math.abs(days);
    return `Expired ${ago} day${ago === 1 ? "" : "s"} ago`;
  }
  if (days === 0) return "Expires today";
  if (days === 1) return "Expires tomorrow";
  return `Expires in ${days} days`;
}

export default function AlertsScreen() {
  const { items, loading, error, refresh, takenTodayFor } = useItems();

  if (loading || error)
    return <LoadingScreen error={error} onRetry={refresh} />;

  // Only items that need attention, nearest date first
  const needsAttention = [...items]
    .filter((item) => {
      const status = expiryStatus(item.expiryDate);
      return status === "expired" || status === "soon";
    })
    .sort((a, b) => daysLeft(a.expiryDate) - daysLeft(b.expiryDate));

  const expired = needsAttention.filter(
    (item) => expiryStatus(item.expiryDate) === "expired",
  );
  const soon = needsAttention.filter(
    (item) => expiryStatus(item.expiryDate) === "soon",
  );

  // Only sections that have items
  const sections = [];
  if (expired.length > 0) {
    sections.push({ status: "expired", title: "Expired", data: expired });
  }
  if (soon.length > 0) {
    sections.push({ status: "soon", title: "Expiring soon", data: soon });
  }

  // Medicines that are almost used up: out of stock, or the last dose is today or tomorrow
  const now = new Date();
  const lowStock = [];

  items.forEach((item) => {
    if (item.category !== "medicine") return;

    if (item.quantity <= 0) {
      lowStock.push({ ...item, lowStock: true, alertMessage: "Out of stock" });
      return;
    }

    const runOut = computeRunOut(
      item.doses,
      item.quantity,
      now,
      takenTodayFor(item.id),
    );
    if (!runOut) return;

    const label = runOutLabel(runOut, now);
    if (label === "today" || label === "tomorrow") {
      lowStock.push({
        ...item,
        lowStock: true,
        alertMessage: `Runs out ${label}`,
      });
    }
  });

  if (lowStock.length > 0) {
    sections.push({ status: "soon", title: "Running low", data: lowStock });
  }

  function openItem(id) {
    router.push({ pathname: "/Details/[id]", params: { id } });
  }

  return (
    <Background>
      <OfflineBanner />

      <SectionList
        sections={sections}
        keyExtractor={(item) => `${item.lowStock ? "low" : "date"}-${item.id}`}
        contentContainerStyle={styles.content}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.sectionDot,
                { backgroundColor: STATUS_STYLES[section.status].color },
              ]}
            />
            <Text style={styles.sectionTitle}>
              {section.title} ({section.data.length})
            </Text>
          </View>
        )}
        renderItem={({ item, section }) => (
          <Pressable
            onPress={() => openItem(item.id)}
            style={({ pressed }) => [styles.wrapper, pressed && styles.pressed]}
          >
            <ClayCard style={styles.card}>
              <View style={styles.iconBubble}>
                <Text style={styles.icon}>
                  {CATEGORY_ICONS[item.category] || "📦"}
                </Text>
              </View>

              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.message}>
                  {item.alertMessage ?? alertText(daysLeft(item.expiryDate))}
                </Text>
              </View>

              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: STATUS_STYLES[section.status].color },
                ]}
              />
            </ClayCard>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🎉</Text>
            <Text style={styles.emptyTitle}>All good!</Text>
            <Text style={styles.emptyText}>
              Nothing is expired or expiring soon.
            </Text>
          </View>
        }
      />
    </Background>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
    flexGrow: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 6,
    gap: 10,
  },
  sectionDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  wrapper: {
    marginHorizontal: 16,
    marginVertical: 7,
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
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    boxShadow: clay.pressed,
  },
  icon: {
    fontSize: 22,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  message: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.muted,
    marginTop: 2,
  },
  statusDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    boxShadow: clay.raised,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 120,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 15,
    color: colors.muted,
    marginTop: 4,
  },
});
