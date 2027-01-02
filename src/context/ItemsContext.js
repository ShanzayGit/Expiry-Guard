import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import { supabase } from "../../lib/supabase";
import { clearCache, loadCache, saveCache } from "../../utils/cache";
import { friendlyError, isNetworkError } from "../../utils/error";
import { todayKey } from "../../utils/medicine";
import {
  cancelAllMedicineNotifications,
  syncMedicineNotifications,
} from "../../utils/notifications";
import { useAuth } from "./AuthContext";

const ItemsContext = createContext(null);

// Ask only for the columns the app needs (never "*").
// medicine_doses(...) brings each item's dose times in the same request.
const COLUMNS = "id, name, category, expiry_date, quantity, notes, added_on";
const COLUMNS_WITH_DOSES = `${COLUMNS}, medicine_doses(weekday, dose_time)`;

// [{ weekday, time }] -> unique, with "HH:MM" times
function normalizeDoses(doses) {
  const seen = new Set();
  const result = [];

  for (const dose of doses || []) {
    const time = String(dose.time).slice(0, 5);
    const key = `${dose.weekday}|${time}`;

    if (!seen.has(key)) {
      seen.add(key);
      result.push({ weekday: Number(dose.weekday), time });
    }
  }
  return result;
}

// database row (snake_case) -> app item (camelCase)
function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    expiryDate: row.expiry_date, // "YYYY-MM-DD"
    quantity: row.quantity,
    notes: row.notes,
    addedOn: row.added_on,
    doses: normalizeDoses(
      (row.medicine_doses || []).map((dose) => ({
        weekday: dose.weekday,
        time: dose.dose_time,
      })),
    ),
  };
}

// app values -> database row. Only the fields the app is allowed to send.
// user_id is NOT sent: the database sets it from the login token.
function toRow(values) {
  const row = {};
  if (values.name !== undefined) row.name = values.name;
  if (values.category !== undefined) row.category = values.category;
  if (values.expiryDate !== undefined) row.expiry_date = values.expiryDate;
  if (values.quantity !== undefined) row.quantity = values.quantity;
  if (values.notes !== undefined) row.notes = values.notes;
  return row;
}

function sortByExpiry(list) {
  return [...list].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
}

// "which dose was taken": date + item + time
function doseKey(date, itemId, time) {
  return `${date}|${itemId}|${time}`;
}

export function ItemsProvider({ children }) {
  const { user, profile, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const notificationsOn = profile?.notificationsOn ?? true;

  const [items, setItems] = useState([]);
  const [takenKeys, setTakenKeys] = useState([]); // doses taken today
  const [loadedFor, setLoadedFor] = useState(null); // which user's items are in state
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false); // true = showing the saved copy
  const [cachedAt, setCachedAt] = useState(null); // when that copy was saved
  const requestRef = useRef(0);
  const lastUserRef = useRef(null);

  // silent = a background retry while offline: it changes nothing on screen
  // unless it succeeds.
  const refresh = useCallback(
    async ({ silent = false } = {}) => {
      const requestId = silent ? requestRef.current : ++requestRef.current;

      // Logged out: forget everything
      if (!userId) {
        setItems([]);
        setTakenKeys([]);
        setLoadedFor(null);
        setError("");
        setOffline(false);
        setCachedAt(null);
        return;
      }

      if (!silent) {
        setLoadedFor(null);
        setError("");
      }

      // RLS makes the database return only this user's rows
      const [itemsResult, takenResult] = await Promise.all([
        supabase
          .from("items")
          .select(COLUMNS_WITH_DOSES)
          .order("expiry_date", { ascending: true }),
        supabase
          .from("dose_log")
          .select("item_id, slot_date, slot_time")
          .eq("slot_date", todayKey()),
      ]);

      // A newer request or a logout happened while waiting: ignore this answer
      if (requestId !== requestRef.current) return;

      if (itemsResult.error) {
        if (silent) return; // still offline: leave the screen as it is

        // No internet: show the copy saved on this phone, if there is one
        if (isNetworkError(itemsResult.error)) {
          const cached = await loadCache("items", userId);
          if (requestId !== requestRef.current) return;

          if (cached?.data) {
            setItems(cached.data.items || []);
            setTakenKeys(cached.data.takenKeys || []);
            setOffline(true);
            setCachedAt(cached.savedAt);
            setLoadedFor(userId);
            return;
          }
        }

        setError(friendlyError(itemsResult.error));
        setItems([]);
        setTakenKeys([]);
        setOffline(false);
        setLoadedFor(userId);
        return;
      }

      setItems(itemsResult.data.map(fromRow));

      // If the dose log cannot be read, the app still works (no "taken" marks)
      const taken = takenResult.error ? [] : takenResult.data || [];
      setTakenKeys(
        taken
          .filter((row) => row.slot_time)
          .map((row) =>
            doseKey(
              row.slot_date,
              row.item_id,
              String(row.slot_time).slice(0, 5),
            ),
          ),
      );

      setOffline(false);
      setCachedAt(null);
      setLoadedFor(userId);
    },
    [userId],
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Save an encrypted copy after every successful load or change,
  // so the app has something to show when there is no internet
  useEffect(() => {
    if (!userId || loadedFor !== userId || error || offline) return;
    saveCache("items", userId, { items, takenKeys });
  }, [userId, loadedFor, error, offline, items, takenKeys]);

  // While showing the saved copy, keep trying to reach the server
  useEffect(() => {
    if (!offline) return;

    const timer = setInterval(() => refresh({ silent: true }), 20000);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh({ silent: true });
    });

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [offline, refresh]);

  // Logout: delete the saved copy, so the next person on this phone cannot see it
  useEffect(() => {
    if (authLoading) return;

    if (userId) {
      lastUserRef.current = userId;
    } else if (lastUserRef.current) {
      clearCache(lastUserRef.current);
      lastUserRef.current = null;
    }
  }, [authLoading, userId]);

  const loading = Boolean(userId) && loadedFor !== userId;

  // Never expose items that belong to a previous user
  const visibleItems = loadedFor === userId ? items : [];

  // Keep the phone's reminders in step with the data.
  // Runs after loading, and again whenever a medicine, a dose or the setting changes.
  useEffect(() => {
    // Still reading the saved login: do nothing yet (otherwise every app start
    // would look like "logged out" and wipe the reminders)
    if (authLoading) return;

    if (!userId) {
      cancelAllMedicineNotifications(); // logout: nothing stays on this phone
      return;
    }

    // Items not loaded yet, or loading FAILED (for example no internet):
    // keep the reminders that are already on the phone
    if (loadedFor !== userId || error) return;

    const today = todayKey();
    const takenToday = {};
    for (const key of takenKeys) {
      const [date, itemId, time] = key.split("|");
      if (date === today) {
        if (!takenToday[itemId]) takenToday[itemId] = [];
        takenToday[itemId].push(time);
      }
    }

    syncMedicineNotifications({
      medicines: items.filter((item) => item.category === "medicine"),
      enabled: notificationsOn,
      takenToday,
    });
  }, [
    authLoading,
    userId,
    loadedFor,
    error,
    items,
    takenKeys,
    notificationsOn,
  ]);

  async function addItem(values) {
    if (!userId) throw new Error("Please log in again.");

    const { data, error: dbError } = await supabase
      .from("items")
      .insert(toRow(values))
      .select(COLUMNS)
      .single();

    if (dbError) throw new Error(friendlyError(dbError));

    let doses = [];

    if (
      values.category === "medicine" &&
      values.doses &&
      values.doses.length > 0
    ) {
      doses = normalizeDoses(values.doses);

      const { error: doseError } = await supabase.rpc("set_item_doses", {
        p_item_id: data.id,
        p_doses: doses,
      });

      if (doseError) {
        // Undo, so a medicine is never saved without the reminders the user asked for
        await supabase.from("items").delete().eq("id", data.id);
        throw new Error(friendlyError(doseError));
      }
    }

    const item = { ...fromRow(data), doses };
    setItems((previous) => sortByExpiry([...previous, item]));
    return item;
  }

  // changes = only the fields that changed, e.g. { quantity: 3 }
  async function updateItem(id, changes) {
    const existing = items.find((item) => item.id === id);
    const row = toRow(changes);
    let updated = existing;

    if (Object.keys(row).length > 0) {
      const { data, error: dbError } = await supabase
        .from("items")
        .update(row)
        .eq("id", id)
        .select(COLUMNS);

      if (dbError) throw new Error(friendlyError(dbError));

      // RLS hides other people's rows: an item that is not yours returns 0 rows
      if (!data || data.length === 0) throw new Error("Item not found.");

      updated = { ...fromRow(data[0]), doses: existing?.doses ?? [] };
    }

    if (changes.doses !== undefined) {
      const doses = normalizeDoses(changes.doses);

      // Skip the call when there is nothing to save and nothing to clear
      if (doses.length > 0 || (existing?.doses?.length ?? 0) > 0) {
        const { error: doseError } = await supabase.rpc("set_item_doses", {
          p_item_id: id,
          p_doses: doses,
        });
        if (doseError) throw new Error(friendlyError(doseError));
      }

      if (updated) updated = { ...updated, doses };
    }

    if (!updated) throw new Error("Item not found.");

    setItems((previous) =>
      sortByExpiry(previous.map((item) => (item.id === id ? updated : item))),
    );
    return updated;
  }

  async function deleteItem(id) {
    const { data, error: dbError } = await supabase
      .from("items")
      .delete()
      .eq("id", id)
      .select("id");

    if (dbError) throw new Error(friendlyError(dbError));
    if (!data || data.length === 0) throw new Error("Item not found.");

    setItems((previous) => previous.filter((item) => item.id !== id));
  }

  // "I took a dose". The database lowers the count by 1 and writes the log in
  // ONE step, so the two can never get out of step.
  //  time = the scheduled slot ("08:00"), or leave it out for an extra dose
  async function takeDose(id, time = null) {
    const slotDate = time ? todayKey() : null;

    const { data, error: dbError } = await supabase.rpc("take_dose", {
      p_item_id: id,
      p_slot_date: slotDate,
      p_slot_time: time,
    });

    if (dbError) throw new Error(friendlyError(dbError));

    // data = the new count of doses left
    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, quantity: data } : item,
      ),
    );
    if (time)
      setTakenKeys((previous) => [...previous, doseKey(slotDate, id, time)]);

    return data;
  }

  function isDoseTaken(itemId, time) {
    return takenKeys.includes(doseKey(todayKey(), itemId, time));
  }

  // Today's slots already taken for one medicine: ["08:00", ...]
  function takenTodayFor(itemId) {
    const today = todayKey();
    return takenKeys
      .map((key) => key.split("|"))
      .filter(([date, id]) => date === today && id === itemId)
      .map(([, , time]) => time);
  }

  // Returns the item, or undefined if it does not exist
  function getItemById(id) {
    return visibleItems.find((item) => item.id === id);
  }

  const value = {
    items: visibleItems,
    loading,
    error,
    offline,
    cachedAt,
    refresh,
    addItem,
    updateItem,
    deleteItem,
    getItemById,
    takeDose,
    isDoseTaken,
    takenTodayFor,
  };

  return (
    <ItemsContext.Provider value={value}>{children}</ItemsContext.Provider>
  );
}

// In a screen: const { items, addItem, takeDose } = useItems();
export function useItems() {
  const context = useContext(ItemsContext);

  if (!context) {
    throw new Error("useItems must be used inside <ItemsProvider>");
  }

  return context;
}
