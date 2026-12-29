import { router, useLocalSearchParams } from "expo-router";
import { Alert, StyleSheet, Text, View } from "react-native";

import { useState } from "react";
import { Background } from "../../../ui/components.js";
import { colors } from "../../../ui/theme.js";
import AppButton from "../../components/AppButton";
import ItemForm from "../../components/ItemForm";
import { useItems } from "../../hooks/useItems";
export default function EditItemScreen() {
  const { id } = useLocalSearchParams(); // always a string
  const { items, updateItem } = useItems();
  const [saving, setSaving] = useState(false);

  const item = items.find((i) => i.id === id);

  // The item may not exist (wrong id, or just deleted)
  if (!item) {
    return (
      <Background>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Item not found</Text>
          <AppButton title="Go back" onPress={() => router.back()} />
        </View>
      </Background>
    );
  }

  async function handleUpdate(values) {
    if (saving) return;
    setSaving(true);
    try {
      await updateItem(item.id, values); // only the changed fields are needed
      router.back();
    } catch (error) {
      Alert.alert("Could not update", error.message);
      setSaving(false);
    }
  }

  // ItemForm already draws the Background
  return (
    <ItemForm
      initialValues={item}
      submitLabel={saving ? "Updating..." : "Update item"}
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
