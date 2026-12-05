import { router } from "expo-router";
import { useState } from "react";
import { Modal, StyleSheet, View } from "react-native";

import DateScanner from "../components/DateScanner";
import ItemForm from "../components/ItemForm";
import { useItems } from "../hooks/useItems";
import { colors } from "../ui/theme.js";

export default function AddItem() {
  const { addItem } = useItems();

  const [showScanner, setShowScanner] = useState(false);
  const [scannedDate, setScannedDate] = useState(""); // 'YYYY-MM-DD' from the scanner

  function openScanner() {
    // Clear first, so scanning the same date twice still fills the field
    setScannedDate("");
    setShowScanner(true);
  }

  function handleSave(values) {
    // values = { name, category, expiryDate, quantity, notes }
    // ItemForm only calls this when the name and the date are valid.
    addItem(values); // id and addedOn are created inside addItem
    router.back();
  }

  return (
    <View style={styles.screen}>
      {/* Name, category, date, quantity and notes all live inside ItemForm.
          It stays mounted under the scanner, so nothing typed is lost. */}
      <ItemForm
        submitLabel="Save item"
        onSubmit={handleSave}
        onScanPress={openScanner}
        scannedDate={scannedDate}
      />

      <Modal
        visible={showScanner}
        animationType="slide"
        onRequestClose={() => setShowScanner(false)} // Android back button
      >
        <View style={styles.scannerScreen}>
          <DateScanner
            onConfirm={(iso) => {
              setScannedDate(iso);
              setShowScanner(false);
            }}
            onCancel={() => setShowScanner(false)} // "Type it myself"
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scannerScreen: {
    flex: 1,
    backgroundColor: colors.bg ?? "#F5F5F5", // your theme calls it "bg"
  },
});
