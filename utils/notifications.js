import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { planLowStockAlerts } from "./lowStock";
import { runOutLabel } from "./medicine";

const CHANNEL_ID = "medicine";
const STATE_KEY = "expiry-guard-low-stock-state";
const MAX_SCHEDULED = 400; // stay well below the Android alarm limit

const supported = Platform.OS === "android" || Platform.OS === "ios";

// Show notifications even while the app is open
if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

function log(...args) {
  if (__DEV__) console.log(...args);
}

async function loadState() {
  try {
    const text = await AsyncStorage.getItem(STATE_KEY);
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

async function saveState(state) {
  try {
    await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // not important: worst case an alert is repeated
  }
}

async function ensurePermission() {
  if (Platform.OS === "android") {
    // Android 13+ needs a channel before it shows the permission prompt
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Medicine reminders",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;

  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

// Rebuilds ALL reminders from the current data:
//  - a weekly reminder for every dose time of every medicine
//  - one "running out" alert per medicine
// Cancelling everything first means it can never create duplicates.
async function runSync({ medicines, enabled, takenToday }) {
  if (!supported) return;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const active = enabled
      ? medicines.filter(
          (medicine) => medicine.doses.length > 0 && medicine.quantity > 0,
        )
      : [];

    if (active.length === 0) {
      await saveState({});
      return;
    }

    if (!(await ensurePermission())) {
      log("NOTIFICATIONS: permission not granted");
      return;
    }

    const now = new Date();
    let scheduled = 0;

    // 1. "Running out" alerts first (they matter most)
    const { alerts, nextState } = planLowStockAlerts({
      medicines: active,
      state: await loadState(),
      now,
      takenToday,
    });

    for (const alert of alerts) {
      const label = runOutLabel(alert.runOut, alert.at);

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Medicine running out 💊",
          body: `${alert.name} will run out ${label}. Time to get more.`,
          data: { itemId: alert.itemId, type: "low-stock" },
        },
        trigger:
          alert.when === "now"
            ? {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: 5,
                channelId: CHANNEL_ID,
              }
            : {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: alert.at,
                channelId: CHANNEL_ID,
              },
      });
      scheduled += 1;
    }

    await saveState(nextState);

    // 2. Weekly dose reminders
    for (const medicine of active) {
      for (const dose of medicine.doses) {
        if (scheduled >= MAX_SCHEDULED) return;

        const [hour, minute] = dose.time.split(":").map(Number);

        await Notifications.scheduleNotificationAsync({
          content: {
            title: "Time for your medicine 💊",
            body: `${medicine.name}: take 1 dose`,
            data: { itemId: medicine.id, type: "dose" },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: dose.weekday, // 1 = Sunday
            hour,
            minute,
            channelId: CHANNEL_ID,
          },
        });
        scheduled += 1;
      }
    }

    log("NOTIFICATIONS: scheduled", scheduled);
  } catch (error) {
    log("NOTIFICATIONS ERROR:", error?.message);
  }
}

// Runs one sync at a time, in order
let chain = Promise.resolve();

export function syncMedicineNotifications(args) {
  chain = chain.then(() => runSync(args));
  return chain;
}

// Used on logout: nothing from this account may stay on the phone
export function cancelAllMedicineNotifications() {
  chain = chain.then(async () => {
    if (!supported) return;
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await saveState({});
    } catch (error) {
      log("NOTIFICATIONS ERROR:", error?.message);
    }
  });
  return chain;
}
