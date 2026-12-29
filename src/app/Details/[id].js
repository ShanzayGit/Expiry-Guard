import { Stack, router, useLocalSearchParams } from "expo-router";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";

import { Background, GlassPanel } from "../../../ui/components.js";
import { colors } from "../../../ui/theme.js";
import { formatInWords } from "../../../utils/expiry";
import AppButton from "../../components/AppButton";
import ItemCard from "../../components/ItemCard";
import { useItems } from "../../hooks/useItems";

// One row inside the details panel: small label + value
function DetailRow({ label, value, last }) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export default function ItemDetailsScreen() {
  const { id } = useLocalSearchParams(); // always a string
  const { items, deleteItem } = useItems();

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

  function confirmRemove(title, message, buttonText) {
    Alert.alert(title, message, [
      { text: "Cancel", style: "cancel" },
      {
        text: buttonText,
        style: "destructive",
        onPress: async () => {
          router.back();

          try {
            await deleteItem(item.id);
          } catch (error) {
            Alert.alert(
              "Could not delete",
              error?.message || "Something went wrong. Please try again.",
            );
          }
        },
      },
    ]);
  }

  const categoryText =
    item.category.charAt(0).toUpperCase() + item.category.slice(1);

  return (
    <Background>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header title = item name */}
        <Stack.Screen options={{ title: item.name }} />

        {/* Summary card (not pressable: no onPress) */}
        <ItemCard item={item} />

        {/* Extra details on a glass panel */}
        <GlassPanel style={styles.panel}>
          <DetailRow label="Category" value={categoryText} />
          <DetailRow label="Quantity" value={String(item.quantity)} />
          <DetailRow
            label="Notes"
            value={item.notes ? item.notes : "No notes"}
          />
          <DetailRow
            label="Added on"
            value={item.addedOn ? formatInWords(item.addedOn) : "-"}
            last
          />
        </GlassPanel>

        {/* Actions */}
        <View style={styles.actions}>
          <AppButton
            title="Edit"
            variant="primary"
            onPress={() =>
              router.push({ pathname: "/edit/[id]", params: { id: item.id } })
            }
          />
          <AppButton
            title="Mark as used"
            variant="green"
            onPress={() =>
              confirmRemove(
                "Mark as used?",
                `${item.name} will be removed from your list.`,
                "Mark as used",
              )
            }
          />
          <AppButton
            title="Delete"
            variant="danger"
            onPress={() =>
              confirmRemove(
                "Delete item?",
                `Delete ${item.name}? This cannot be undone.`,
                "Delete",
              )
            }
          />
        </View>
      </ScrollView>
    </Background>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 12,
    paddingBottom: 40,
  },
  panel: {
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 6,
  },
  row: {
    paddingVertical: 14,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(107,116,148,0.18)",
  },
  rowLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  rowValue: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  actions: {
    marginHorizontal: 16,
    marginTop: 22,
    gap: 14,
  },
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
