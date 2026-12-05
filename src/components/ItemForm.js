import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../ui/theme.js";
import { formatInWords, validIso } from "../../utils/expiry";
import AppButton from "./AppButton";
import FormField from "./FormField";
const CATEGORIES = [
  ["food", "🍎 Food"],
  ["medicine", "💊 Medicine"],
];
export default function ItemForm({
  initialValues = {},
  onSubmit,
  submitLabel = "Save item",
  onScanPress,
  scannedDate,
}) {
  const [name, setName] = useState(initialValues.name || "");
  const [category, setCategory] = useState(initialValues.category || "");
  const [quantity, setQuantity] = useState(initialValues.quantity || "");
  const [expiryDate, setExpiryDate] = useState(initialValues.expiryDate || "");
  const [notes, setNotes] = useState(initialValues.notes || "");
  const [errors, setErrors] = useState({});
  useEffect(() => {
    if (scannedDate) {
      setExpiryDate(scannedDate);
      setErrors((previous) => ({ ...previous, expiryDate: undefined }));
    }
  }, [[scannedDate]]);

  function validate() {
    const found = {};
    if (!name.trim()) found.name = "name is required";
    if (!expiryDate.trim()) found.expiryDate = "Enter a valid expiry date";

    setErrors(found);
    return found;
  }
  function handleSubmit() {
    const error = validate();
    if (error.name || error.expiryDate) return;
    onSubmit({
      name: name.trim(),
      category,
      expiryDate: expiryDate.trim(),
      quantity,
      notes: notes.trim(),
    });
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <FormField
        label="Name"
        value={name}
        onChangeText={setName}
        placeholder="e.g. Milk"
        error={errors.name}
      />

      {/* Category toggle */}
      <Text style={styles.label}>Category</Text>
      <View style={styles.toggleRow}>
        {CATEGORIES.map(([value, label]) => (
          <Pressable
            key={value}
            onPress={() => setCategory(value)}
            style={[styles.toggle, category === value && styles.toggleOn]}
          >
            <Text
              style={[
                styles.toggleText,
                category === value && styles.toggleTextOn,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Expiry date (+ scanner) */}
      <FormField
        label="Expiry date"
        value={expiryDate}
        onChangeText={setExpiryDate}
        placeholder="YYYY-MM-DD"
        keyboardType="numbers-and-punctuation"
        autoCorrect={false}
        error={errors.expiryDate}
      />
      {validIso(expiryDate.trim()) && (
        <Text style={styles.hint}>{formatInWords(expiryDate.trim())}</Text>
      )}
      {onScanPress && (
        <AppButton
          title="📷 Scan expiry date"
          variant="outline"
          onPress={onScanPress}
          style={styles.scanButton}
        />
      )}

      {/* Quantity stepper */}
      <Text style={styles.label}>Quantity</Text>
      <View style={styles.stepper}>
        <Pressable
          style={styles.stepButton}
          onPress={() => setQuantity((q) => Math.max(1, q - 1))}
        >
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <Text style={styles.quantity}>{quantity}</Text>
        <Pressable
          style={styles.stepButton}
          onPress={() => setQuantity((q) => Math.min(99, q + 1))}
        >
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>

      <FormField
        label="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
        placeholder="e.g. Fridge, top shelf"
        multiline
        style={styles.notes}
      />

      <AppButton
        title={submitLabel}
        onPress={handleSubmit}
        style={styles.submit}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 6,
  },
  toggleRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  toggle: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  toggleOn: {
    borderColor: colors.primary,
    backgroundColor: "#EEF2FF",
  },
  toggleText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.muted,
  },
  toggleTextOn: {
    color: colors.primary,
  },
  hint: {
    marginTop: -8,
    marginBottom: 10,
    color: colors.muted,
    fontSize: 13,
  },
  scanButton: {
    marginBottom: 16,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 18,
    marginBottom: 16,
  },
  stepButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
    alignItems: "center",
    justifyContent: "center",
  },
  stepText: {
    fontSize: 24,
    color: colors.text,
    lineHeight: 28,
  },
  quantity: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    minWidth: 28,
    textAlign: "center",
  },
  notes: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  submit: {
    marginTop: 8,
  },
});
