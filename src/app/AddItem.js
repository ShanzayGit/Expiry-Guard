import { router } from "expo-router";
import { useState } from "react";
import { Alert, Modal } from "react-native";

import { Background } from "../../ui/components.js";
import DateScanner from "../components/DateScanner";
import ItemForm from "../components/ItemForm";
import { useItems } from "../hooks/useItems";

export default function AddItem() {
  const { addItem } = useItems();

  const [showScanner, setShowScanner] = useState(false);
  const [scannedDate, setScannedDate] = useState(""); // 'YYYY-MM-DD' from the scanner
  const [saving, setSaving] = useState(false);

  function openScanner() {
    // Clear first, so scanning the same date twice still fills the field
    setScannedDate("");
    setShowScanner(true);
  }

  async function handleSave(values) {
    if (saving) return;
    setSaving(true);
    try {
      await addItem(values);
      router.back();
    } catch (error) {
      Alert.alert("Could not save", error.message);
      setSaving(false);
    }
  }

  // ItemForm draws its own Background and stays mounted under the scanner,
  // so nothing typed is lost.
  return (
    <>
      <ItemForm
        submitLabel={saving ? "Saving..." : "Save item"}
        onSubmit={handleSave}
        onScanPress={openScanner}
        scannedDate={scannedDate}
      />

      <Modal
        visible={showScanner}
        animationType="slide"
        onRequestClose={() => setShowScanner(false)} // Android back button
      >
        <Background>
          <DateScanner
            onConfirm={(iso) => {
              setScannedDate(iso);
              setShowScanner(false);
            }}
            onCancel={() => setShowScanner(false)} // "Type it myself"
          />
        </Background>
      </Modal>
    </>
  );
}
