import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "../../../ui/theme.js";
import AppButton from "../../components/AppButton";
import ItemForm from "../../components/ItemForm";
import { useItems } from "../../hooks/useItems";

export default function EditItemScreen() {
  const { id } = useLocalSearchParams(); // always a string
  const { items, updateItem } = useItems();

  const item = items.find((i) => i.id === id);

  if (!item) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Item not found</Text>
        <AppButton title="Go back" onPress={() => router.back()} />
      </View>
    );
  }

  function handleUpdate(values) {
    updateItem(item.id, values);
    router.back();
  }

  return (
    <ItemForm
      initialValues={item}
      submitLabel="Update item"
      onSubmit={handleUpdate}
    />
  );
}

const styles = StyleSheet.create({
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  notFoundText: {
    fontSize: 18,
    color: colors.muted,
  },
});
