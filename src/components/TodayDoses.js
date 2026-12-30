import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { ClayButton, GlassPanel, StatusPill } from "../../ui/components.js";
import { colors } from "../../ui/theme.js";
import { dosesOnDate, formatTime, timeToMinutes } from "../../utils/medicine";
import { useItems } from "../hooks/useItems";

// "Today's doses": every dose that is due today, with a button to mark it taken.
// Pressing the button lowers the pack count by 1 (done by the database).
export default function TodayDoses() {
  const { items, takeDose, isDoseTaken } = useItems();
  const [busyKey, setBusyKey] = useState(null);

  const today = new Date();
  const slots = [];

  items.forEach((item) => {
    if (item.category !== "medicine") return;
    dosesOnDate(item.doses, today).forEach((time) =>
      slots.push({ item, time }),
    );
  });

  if (slots.length === 0) return null; // nothing to show today

  slots.sort(
    (a, b) =>
      timeToMinutes(a.time) - timeToMinutes(b.time) ||
      a.item.name.localeCompare(b.item.name),
  );

  async function handleTake(item, time) {
    if (busyKey) return; // ignore double taps

    setBusyKey(`${item.id}|${time}`);
    try {
      await takeDose(item.id, time);
    } catch (error) {
      Alert.alert("Could not save", error.message);
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <GlassPanel style={styles.panel}>
      <Text style={styles.title}>Today's doses</Text>

      {slots.map(({ item, time }, index) => {
        const taken = isDoseTaken(item.id, time);

        return (
          <View
            key={`${item.id}-${time}`}
            style={[styles.row, index < slots.length - 1 && styles.rowBorder]}
          >
            <View style={styles.info}>
              <Text style={styles.time}>{formatTime(time)}</Text>
              <Text style={styles.name} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.left}>{item.quantity} left</Text>
            </View>

            {taken ? (
              <StatusPill status="green" label="Taken ✓" />
            ) : item.quantity <= 0 ? (
              <StatusPill status="red" label="Out of stock" />
            ) : (
              <ClayButton
                title={busyKey === `${item.id}|${time}` ? "..." : "Taken"}
                variant="green"
                onPress={() => handleTake(item, time)}
                style={styles.takeButton}
              />
            )}
          </View>
        );
      })}
    </GlassPanel>
  );
}

const styles = StyleSheet.create({
  panel: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(107,116,148,0.18)",
  },
  info: {
    flex: 1,
    marginRight: 10,
  },
  time: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.primary,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  left: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 1,
  },
  takeButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
});
