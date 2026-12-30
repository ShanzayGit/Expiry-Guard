import { Platform, StyleSheet, Text, View } from "react-native";
import { ClayButton } from "../../ui/components.js";
import { colors } from "../../ui/theme.js";
import {
    DEFAULT_TIME,
    MAX_TIMES_PER_DAY,
    WEEKDAYS,
    dateToTime,
    formatTime,
    nextFreeTime,
    sortTimes,
} from "../../utils/medicine";

const ERROR_COLOR = "#D64545";

// Opens the Android clock dialog and returns the chosen "HH:MM"
function pickTime(current, onPicked) {
  if (Platform.OS !== "android") return;

  // Loaded only here, so the app does not need this module on other platforms
  const {
    DateTimePickerAndroid,
  } = require("@react-native-community/datetimepicker");

  const [hours, minutes] = current.split(":").map(Number);
  const value = new Date();
  value.setHours(hours, minutes, 0, 0);

  DateTimePickerAndroid.open({
    value,
    mode: "time",
    is24Hour: false,
    onChange: (event, date) => {
      if (event.type === "set" && date) onPicked(dateToTime(date));
    },
  });
}

// A list of dose times: tap a time to change it, + to add, x to remove
function TimeList({ times, onChange }) {
  function change(index, time) {
    const next = [...times];
    next[index] = time;
    onChange(sortTimes(next)); // sorts and removes duplicates
  }

  return (
    <View>
      {times.map((time, index) => (
        <View key={`${time}-${index}`} style={styles.timeRow}>
          <ClayButton
            title={`🕐  ${formatTime(time)}`}
            onPress={() => pickTime(time, (picked) => change(index, picked))}
            style={styles.timeButton}
          />
          {times.length > 1 && (
            <ClayButton
              title="✕"
              onPress={() => onChange(times.filter((_, i) => i !== index))}
              style={styles.removeButton}
            />
          )}
        </View>
      ))}

      {times.length < MAX_TIMES_PER_DAY && (
        <ClayButton
          title="+ Add another time"
          onPress={() => onChange(sortTimes([...times, nextFreeTime(times)]))}
          style={styles.addButton}
        />
      )}
    </View>
  );
}

// value = { days, mode, sharedTimes, customTimes }  (see utils/medicine.js)
export default function DoseScheduleEditor({ value, onChange, error }) {
  const { days, mode, sharedTimes, customTimes } = value;
  const selectedDays = WEEKDAYS.filter((day) => days.includes(day.id));

  function toggleDay(id) {
    if (days.includes(id)) {
      const nextCustom = { ...customTimes };
      delete nextCustom[id];
      onChange({
        ...value,
        days: days.filter((day) => day !== id),
        customTimes: nextCustom,
      });
    } else {
      onChange({
        ...value,
        days: [...days, id],
        // a newly added day starts with the shared times
        customTimes: {
          ...customTimes,
          [id]: customTimes[id] ?? [...sharedTimes],
        },
      });
    }
  }

  function changeMode(newMode) {
    if (newMode === mode) return;

    if (newMode === "custom") {
      const next = {};
      for (const day of days) {
        next[day] = customTimes[day]?.length
          ? customTimes[day]
          : [...sharedTimes];
      }
      onChange({ ...value, mode: "custom", customTimes: next });
    } else {
      const firstDay = selectedDays[0]?.id;
      const first = firstDay ? customTimes[firstDay] : null;
      onChange({
        ...value,
        mode: "same",
        sharedTimes: first?.length
          ? first
          : sharedTimes.length
            ? sharedTimes
            : [DEFAULT_TIME],
      });
    }
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>Dose reminders</Text>
      <Text style={styles.hint}>Pick the days you take this medicine.</Text>

      <View style={styles.dayRow}>
        {WEEKDAYS.map((day) => (
          <ClayButton
            key={day.id}
            title={day.label}
            selected={days.includes(day.id)}
            onPress={() => toggleDay(day.id)}
            style={styles.dayButton}
          />
        ))}
      </View>

      {days.length > 0 && (
        <>
          <View style={styles.modeRow}>
            <ClayButton
              title="Same time every day"
              selected={mode === "same"}
              onPress={() => changeMode("same")}
              style={styles.modeButton}
            />
            <ClayButton
              title="Custom time per day"
              selected={mode === "custom"}
              onPress={() => changeMode("custom")}
              style={styles.modeButton}
            />
          </View>

          {mode === "same" ? (
            <TimeList
              times={sharedTimes}
              onChange={(times) => onChange({ ...value, sharedTimes: times })}
            />
          ) : (
            selectedDays.map((day) => (
              <View key={day.id} style={styles.dayBlock}>
                <Text style={styles.dayLabel}>{day.label}</Text>
                <TimeList
                  times={customTimes[day.id] || []}
                  onChange={(times) =>
                    onChange({
                      ...value,
                      customTimes: { ...customTimes, [day.id]: times },
                    })
                  }
                />
              </View>
            ))
          )}
        </>
      )}

      {days.length === 0 && (
        <Text style={styles.hint}>
          No days selected, so there will be no reminders.
        </Text>
      )}

      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 18,
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
    marginBottom: 10,
  },
  dayRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  dayButton: {
    minWidth: 60,
    paddingHorizontal: 0,
    paddingVertical: 10,
  },
  modeRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  modeButton: {
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 12,
  },
  dayBlock: {
    marginBottom: 12,
  },
  dayLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 6,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  timeButton: {
    flex: 1,
    paddingVertical: 12,
  },
  removeButton: {
    width: 52,
    paddingHorizontal: 0,
    paddingVertical: 12,
  },
  addButton: {
    paddingVertical: 10,
  },
  error: {
    color: ERROR_COLOR,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
  },
});
