import { createContext, useState } from "react";
import { dummyItems } from "../data/dummyData";

export const ItemsContext = createContext(null);

function todayIso() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function ItemsProvider({ children }) {
  const [items, setItems] = useState(dummyItems);
  function addItem(item) {
    const newItem = {
      ...item,
      id: String(Date.now()),
      addedOn: todayIso(),
    };
    setItems((prev) => [...prev, newItem]);
    return newItem;
  }

  function updateItem(id, change) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...change } : item)),
    );
  }

  function deleteItem(id) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function getItemById(id) {
    return items.find((item) => item.id === id);
  }

  return (
    <ItemsContext.Provider
      value={{ items, addItem, updateItem, deleteItem, getItemById }}
    >
      {children}
    </ItemsContext.Provider>
  );
}
