import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../../ui/theme.js";
import ItemCard from "../../components/ItemCard.js";
import SummaryCard from "../../components/SummaryCard";
import { dummyUser } from "../../data/dummyData";
import { useItems } from "../../hooks/useItems";

export default function HomeScreen() {
  const { items } = useItems();
  const user = dummyUser.id ? dummyUser.name : "User";

  const soretedList = [...items].sort((a, b) => {
    return new Date(a.expiryDate) - new Date(b.expiryDate);
  });

  // slice() takes the first 4 without removing anything
  const newSlicedList = soretedList.slice(0, 4);

  function openItem(id) {
    router.push({ pathname: "/screens/[id]", params: { id } });
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Hello {user}!</Text>
          <Text style={styles.subtitle}>Here is your expiry overview</Text>
        </View>

        <View>
          <SummaryCard />
        </View>

        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>Closest to expiry</Text>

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
        </View>

        {newSlicedList.length > 0 && (
          <Pressable
            style={({ pressed }) => [styles.viewAll, pressed && styles.pressed]}
            onPress={() => router.push("/items")}
          >
            <Text style={styles.viewAllText}>View All Items</Text>
          </Pressable>
        )}
      </ScrollView>

      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
        onPress={() => router.push("/add-item")}
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  content: {
    paddingBottom: 100, // space so the + button never covers the last card
  },
  header: {
    marginHorizontal: 16,
    marginTop: 20,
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
  listSection: {
    marginTop: 4,
  },
  sectionTitle: {
    marginHorizontal: 16,
    marginBottom: 6,
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  empty: {
    textAlign: "center",
    color: colors.muted,
    marginVertical: 24,
  },
  viewAll: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: "center",
  },
  viewAllText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.75,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
  },
  fabText: {
    color: "#FFFFFF",
    fontSize: 32,
    lineHeight: 36,
    fontWeight: "400",
  },
});
