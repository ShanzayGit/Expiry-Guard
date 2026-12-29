import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { supabase } from "../../lib/supabase";
import { friendlyError } from "../../utils/error";
import { useAuth } from "./AuthContext";

const ItemsContext = createContext(null);

// Ask only for the columns the app needs (never "*")
const COLUMNS = "id, name, category, expiry_date, quantity, notes, added_on";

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

export function ItemsProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [items, setItems] = useState([]);
  const [loadedFor, setLoadedFor] = useState(null); // which user's items are in state
  const [error, setError] = useState("");
  const requestRef = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++requestRef.current;

    // Logged out: forget everything
    if (!userId) {
      setItems([]);
      setLoadedFor(null);
      setError("");
      return;
    }

    setLoadedFor(null);
    setError("");

    // RLS makes the database return only this user's rows
    const { data, error: dbError } = await supabase
      .from("items")
      .select(COLUMNS)
      .order("expiry_date", { ascending: true });

    // A newer request or a logout happened while waiting: ignore this answer
    if (requestId !== requestRef.current) return;

    if (dbError) {
      setError(friendlyError(dbError));
      setItems([]);
    } else {
      setItems(data.map(fromRow));
    }
    setLoadedFor(userId);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const loading = Boolean(userId) && loadedFor !== userId;

  // Never expose items that belong to a previous user
  const visibleItems = loadedFor === userId ? items : [];

  async function addItem(values) {
    if (!userId) throw new Error("Please log in again.");

    const { data, error: dbError } = await supabase
      .from("items")
      .insert(toRow(values))
      .select(COLUMNS)
      .single();

    if (dbError) throw new Error(friendlyError(dbError));

    const item = fromRow(data);
    setItems((previous) => sortByExpiry([...previous, item]));
    return item;
  }

  // changes = only the fields that changed, e.g. { quantity: 3 }
  async function updateItem(id, changes) {
    const row = toRow(changes);
    if (Object.keys(row).length === 0) return;

    const { data, error: dbError } = await supabase
      .from("items")
      .update(row)
      .eq("id", id)
      .select(COLUMNS);

    if (dbError) throw new Error(friendlyError(dbError));

    // RLS hides other people's rows: an item that is not yours returns 0 rows
    if (!data || data.length === 0) throw new Error("Item not found.");

    const updated = fromRow(data[0]);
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

  // Returns the item, or undefined if it does not exist
  function getItemById(id) {
    return visibleItems.find((item) => item.id === id);
  }

  const value = {
    items: visibleItems,
    loading,
    error,
    refresh,
    addItem,
    updateItem,
    deleteItem,
    getItemById,
  };

  return (
    <ItemsContext.Provider value={value}>{children}</ItemsContext.Provider>
  );
}

// In a screen: const { items, addItem } = useItems();
export function useItems() {
  const context = useContext(ItemsContext);

  if (!context) {
    throw new Error("useItems must be used inside <ItemsProvider>");
  }

  return context;
}
