import { Stack, router, useLocalSearchParams } from "expo-router";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors } from "../../../ui/theme.js";
import { formatInWords } from "../../../utils/expiry.js";
import ItemCard from "../../components/ItemCard";
import { useItems } from "../../hooks/useItems";

// One row inside the details box: small label + value
function DetailRow({ label, value, last }) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

// One button. variant = "primary" | "green" | "danger"
function ActionButton({ title, onPress, variant }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={variant === "danger" ? styles.dangerText : styles.buttonText}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export default function ItemDetailsScreen() {
  const { id } = useLocalSearchParams(); // always a string
  const { items, deleteItem } = useItems();

  const item = items.find((i) => i.id === id);

  // The item may not exist (wrong id, or just deleted)
  if (!item) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Item not found</Text>
        <ActionButton
          title="Go back"
          variant="primary"
          onPress={() => router.back()}
        />
      </View>
    );
  }

  // function confirmRemove(title, message, buttonText) {
  //   Alert.alert(title, message, [
  //     { text: "Cancel", style: "cancel" },
  //     {
  //       text: buttonText,
  //       style: "destructive",
  //       onPress: () => {
  //         router.back(); // leave first, so "Item not found" never flashes
  //         deleteItem(item.id);
  //       },
  //     },
  //   ]);
  // }
  function confirmRemove(title, message, buttonText) {
    const remove = () => {
      deleteItem(item.id);
      router.replace("/(tabs)");
    };

    if (Platform.OS === "web") {
      const confirmed = window.confirm(`${title}\n\n${message}`);

      if (confirmed) {
        remove();
      }
    } else {
      Alert.alert(title, message, [
        { text: "Cancel", style: "cancel" },
        {
          text: buttonText,
          style: "destructive",
          onPress: remove,
        },
      ]);
    }
  }
  const categoryText =
    item.category.charAt(0).toUpperCase() + item.category.slice(1);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Header title = item name */}
      <Stack.Screen options={{ title: item.name }} />

      {/* Summary card (not pressable: no onPress) */}
      <ItemCard item={item} />

      {/* Extra details */}
      <View style={styles.box}>
        <DetailRow label="Category" value={categoryText} />
        <DetailRow label="Quantity" value={String(item.quantity)} />
        <DetailRow label="Notes" value={item.notes ? item.notes : "No notes"} />
        <DetailRow
          label="Added on"
          value={item.addedOn ? formatInWords(item.addedOn) : "-"}
          last
        />
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <ActionButton
          title="Edit"
          variant="primary"
          onPress={() =>
            router.push({ pathname: "/edit/[id]", params: { id: item.id } })
          }
        />

        <ActionButton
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

        <ActionButton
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
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  content: {
    paddingTop: 12,
    paddingBottom: 32,
  },

  // details box
  box: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 8,
    paddingHorizontal: 16,
    elevation: 2,
  },
  row: {
    paddingVertical: 14,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E0E0E0",
  },
  rowLabel: {
    fontSize: 12,
    color: colors.muted,
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  rowValue: {
    fontSize: 16,
    color: colors.text,
  },

  // buttons
  actions: {
    marginHorizontal: 16,
    marginTop: 20,
    gap: 12,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  pressed: {
    opacity: 0.75, // look while the finger is down
  },
  primary: {
    backgroundColor: colors.primary,
  },
  green: {
    backgroundColor: "#2E7D32",
  },
  danger: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#C62828",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  dangerText: {
    color: "#C62828",
    fontSize: 16,
    fontWeight: "700",
  },

  // not found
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
