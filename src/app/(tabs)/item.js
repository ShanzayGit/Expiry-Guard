import { router } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput } from "react-native";
import { Background, GlassPanel } from "../../../ui/components.js";
import { colors } from "../../../ui/theme.js";
import ItemCard from "../../components/ItemCard";
import LoadingScreen from "../../components/LoadingScreen";
import OfflineBanner from "../../components/OfflineBanner";
import { useItems } from "../../hooks/useItems";

export default function ItemsScreen() {
  const { items, loading, error, refresh } = useItems();
  const [searchText, setSearchText] = useState("");

  if (loading || error)
    return <LoadingScreen error={error} onRetry={refresh} />;

  // Search by name OR category (food / medicine)
  const query = searchText.trim().toLowerCase();
  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query),
  );

  function openItem(id) {
    router.push({ pathname: "/Details/[id]", params: { id } });
  }

  return (
    <Background>
      <OfflineBanner />

      {/* frosted glass search bar */}
      <GlassPanel style={styles.searchPanel}>
        <TextInput
          style={styles.search}
          placeholder="🔍  Search by name or category"
          placeholderTextColor={colors.muted}
          value={searchText}
          onChangeText={setSearchText}
          autoCorrect={false}
        />
      </GlassPanel>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ItemCard item={item} onPress={() => openItem(item.id)} />
        )}
        ListHeaderComponent={
          <Text style={styles.count}>
            Available items: {filteredItems.length}
          </Text>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {items.length === 0
              ? "No items yet. Add your first one."
              : "No items match your search."}
          </Text>
        }
        contentContainerStyle={styles.list}
      />
    </Background>
  );
}

const styles = StyleSheet.create({
  searchPanel: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    padding: 6,
  },
  search: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  count: {
    marginHorizontal: 20,
    marginVertical: 8,
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  empty: {
    textAlign: "center",
    color: colors.muted,
    marginTop: 40,
  },
  list: {
    paddingBottom: 24,
  },
});
