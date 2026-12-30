import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Background, ClayButton, GlassPanel } from "../../ui/components.js";
import { colors } from "../../ui/theme.js";
import { formatInWords, validIso } from "../../utils/expiry";
import {
  rowsToSchedule,
  scheduleToRows,
  validateSchedule,
} from "../../utils/medicine";
import DoseScheduleEditor from "./DoseScheduleEditor";
import FormField from "./FormField";

const CATEGORIES = [
  ["food", "🍎 Food"],
  ["medicine", "💊 Medicine"],
];

// One form for Add AND Edit.
//  initialValues : {} for Add, the item for Edit
//  onSubmit      : called with { name, category, expiryDate, quantity, notes, doses }
//                  doses = [{ weekday, time }]  (empty unless the category is medicine)
//  submitLabel   : "Save item" / "Update item"
//  onScanPress   : optional, shows the "Scan expiry date" button
//  scannedDate   : optional "YYYY-MM-DD" from the scanner, fills the date
export default function ItemForm({
  initialValues = {},
  onSubmit,
  submitLabel = "Save item",
  onScanPress,
  scannedDate,
}) {
  const [name, setName] = useState(initialValues.name || "");
  const [category, setCategory] = useState(initialValues.category || "food");
  const [expiryDate, setExpiryDate] = useState(initialValues.expiryDate || "");
  const [quantityText, setQuantityText] = useState(
    String(initialValues.quantity ?? 1),
  );
  const [notes, setNotes] = useState(initialValues.notes || "");
  const [schedule, setSchedule] = useState(() =>
    rowsToSchedule(initialValues.doses || []),
  );
  const [errors, setErrors] = useState({});

  const isMedicine = category === "medicine";

  // When the scanner returns a date, put it in the date field
  useEffect(() => {
    if (scannedDate) {
      setExpiryDate(scannedDate);
      setErrors((previous) => ({ ...previous, expiryDate: undefined }));
    }
  }, [scannedDate]);

  function step(change) {
    const current = Number.parseInt(quantityText, 10) || 1;
    setQuantityText(String(Math.min(99, Math.max(1, current + change))));
  }

  // Builds the errors from the CURRENT values, shows them, and returns them
  function validate() {
    const found = {};

    if (!name.trim()) found.name = "Name is required";

    if (!validIso(expiryDate.trim())) {
      found.expiryDate = "Enter a valid date like 2027-03-15";
    }

    // food: 1 to 99.  medicine: 0 to 999 (the number of doses in the pack)
    const min = isMedicine ? 0 : 1;
    const max = isMedicine ? 999 : 99;
    if (!/^\d+$/.test(quantityText.trim())) {
      found.quantity = "Enter a whole number";
    } else if (Number(quantityText) < min || Number(quantityText) > max) {
      found.quantity = `Use a number from ${min} to ${max}`;
    }

    if (isMedicine) {
      const scheduleError = validateSchedule(schedule);
      if (scheduleError) found.schedule = scheduleError;
    }

    setErrors(found);
    return found;
  }

  function handleSubmit() {
    const found = validate();
    if (Object.keys(found).length > 0) return; // check the local object

    onSubmit({
      name: name.trim(),
      category,
      expiryDate: expiryDate.trim(),
      quantity: Number(quantityText.trim()),
      notes: notes.trim(),
      doses: isMedicine ? scheduleToRows(schedule) : [],
    });
  }

  return (
    <Background>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <GlassPanel>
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
              <ClayButton
                key={value}
                title={label}
                selected={category === value}
                onPress={() => setCategory(value)}
                style={styles.toggle}
              />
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
            <ClayButton
              title="📷 Scan expiry date"
              onPress={onScanPress}
              style={styles.scanButton}
            />
          )}

          {/* Quantity: a stepper for food, the number of doses for medicine */}
          {isMedicine ? (
            <FormField
              label="Doses in the pack (pills, tablets, ml)"
              value={quantityText}
              onChangeText={setQuantityText}
              placeholder="e.g. 30"
              keyboardType="number-pad"
              error={errors.quantity}
            />
          ) : (
            <>
              <Text style={styles.label}>Quantity</Text>
              <View style={styles.stepper}>
                <ClayButton
                  title="−"
                  onPress={() => step(-1)}
                  style={styles.stepButton}
                />
                <Text style={styles.quantity}>{quantityText}</Text>
                <ClayButton
                  title="+"
                  onPress={() => step(1)}
                  style={styles.stepButton}
                />
              </View>
              {!!errors.quantity && (
                <Text style={styles.error}>{errors.quantity}</Text>
              )}
            </>
          )}

          {/* Dose reminders: only for medicine */}
          {isMedicine && (
            <DoseScheduleEditor
              value={schedule}
              onChange={setSchedule}
              error={errors.schedule}
            />
          )}

          <FormField
            label="Notes (optional)"
            value={notes}
            onChangeText={setNotes}
            placeholder="e.g. Fridge, top shelf"
            multiline
            style={styles.notes}
          />
        </GlassPanel>

        <ClayButton
          variant="primary"
          title={submitLabel}
          onPress={handleSubmit}
          style={styles.submit}
        />
      </ScrollView>
    </Background>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  toggleRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  toggle: {
    flex: 1,
    paddingHorizontal: 8,
  },
  hint: {
    marginTop: -6,
    marginBottom: 12,
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  scanButton: {
    marginBottom: 18,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 18,
    marginBottom: 18,
  },
  stepButton: {
    width: 56,
    paddingHorizontal: 0,
    paddingVertical: 10,
  },
  quantity: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    minWidth: 30,
    textAlign: "center",
  },
  error: {
    color: "#D64545",
    fontSize: 13,
    fontWeight: "600",
    marginTop: -8,
    marginBottom: 12,
  },
  notes: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  submit: {
    marginTop: 20,
  },
});
