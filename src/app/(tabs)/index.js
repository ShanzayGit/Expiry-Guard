import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { Background, ClayButton, GlassPanel } from "../../../ui/components.js";
import { clay, colors } from "../../../ui/theme.js";
import ItemCard from "../../components/ItemCard";
import LoadingScreen from "../../components/LoadingScreen";
import OfflineBanner from "../../components/OfflineBanner";
import SummaryCard from "../../components/SummaryCard";
import TodayDoses from "../../components/TodayDoses";
import { useAuth } from "../../context/AuthContext";
import { useItems } from "../../hooks/useItems";

export default function HomeScreen() {
  const { items, loading, error, refresh } = useItems();
  const { profile } = useAuth();
  const user = profile?.name || "there";

  if (loading || error)
    return <LoadingScreen error={error} onRetry={refresh} />;

  // Copy the list first ([...items]). sort() and splice() change the array
  // they are called on, which would change your real items list.
  const soretedList = [...items].sort((a, b) => {
    return new Date(a.expiryDate) - new Date(b.expiryDate);
  });

  // slice() takes the first 4 without removing anything
  const newSlicedList = soretedList.slice(0, 4);

  function openItem(id) {
    router.push({ pathname: "/Details/[id]", params: { id } });
  }

  return (
    <Background>
      <ScrollView contentContainerStyle={styles.content}>
        <OfflineBanner />

        <GlassPanel style={styles.header}>
          <Text style={styles.greeting}>Hello {user}!</Text>
          <Text style={styles.subtitle}>Here is your expiry overview</Text>
        </GlassPanel>

        <SummaryCard />

        <TodayDoses />

        <Text style={styles.sectionTitle}>Closest to expiry</Text>

        {/* Only 4 cards, so a plain map is enough (no FlatList inside ScrollView) */}
        {newSlicedList.length === 0 ? (
          <Text style={styles.empty}>No items yet. Add your first one.</Text>
        ) : (
          newSlicedList.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onPress={() => openItem(item.id)}
            />
          ))
        )}

        {newSlicedList.length > 0 && (
          <ClayButton
            title="View All Items"
            onPress={() => router.push("/item")}
            style={styles.viewAll}
          />
        )}
      </ScrollView>

      {/* Floating + button: the way to reach Add item */}
      <Pressable
        onPress={() => router.push("/AddItem")}
        style={({ pressed }) => [
          styles.fab,
          { boxShadow: pressed ? clay.pressed : clay.raised },
        ]}
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </Background>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 110, // space so the + button never covers the last card
  },
  header: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  greeting: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 2,
  },
  sectionTitle: {
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 4,
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  empty: {
    textAlign: "center",
    color: colors.muted,
    marginVertical: 24,
  },
  viewAll: {
    marginHorizontal: 16,
    marginTop: 14,
  },
  fab: {
    position: "absolute",
    right: 22,
    bottom: 24,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  fabText: {
    color: "#FFFFFF",
    fontSize: 34,
    lineHeight: 38,
  },
});
