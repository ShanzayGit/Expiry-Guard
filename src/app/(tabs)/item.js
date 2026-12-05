import { router } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import ItemCard from "../../components/ItemCard";
import { useItems } from "../../hooks/useItems";

export default function ItemsScreen() {
  const { items } = useItems();
  const [searchText, setSearchText] = useState("");

  // Search by name OR category (food / medicine)
  const query = searchText.trim().toLowerCase();
  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query),
  );

  function openItem(id) {
    router.push({ pathname: "/screens/[id]", params: { id } });
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search by name or category"
        value={searchText}
        onChangeText={setSearchText}
        autoCorrect={false}
      />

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  search: {
    backgroundColor: "#FFFFFF",
    margin: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    fontSize: 16,
    elevation: 1,
  },
  count: {
    marginHorizontal: 16,
    marginVertical: 6,
    color: "#757575",
    fontSize: 13,
  },
  empty: {
    textAlign: "center",
    color: "#757575",
    marginTop: 40,
  },
  list: {
    paddingBottom: 24,
  },
});
