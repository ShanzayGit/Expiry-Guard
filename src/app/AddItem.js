import { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";
import { formatInWords, validIso } from "../../utils/expiry";
import DateScanner from "../components/DateScanner";

export default function AddItem() {
  const [showScanner, setShowScanner] = useState(false);
  const [expiry, setExpiry] = useState(""); // 'YYYY-MM-DD'

  if (showScanner) {
    return (
      <DateScanner
        onConfirm={(iso) => {
          setExpiry(iso);
          setShowScanner(false);
        }}
        onCancel={() => setShowScanner(false)}
      />
    );
  }

  const iso = validIso(expiry);

  return (
    <View style={{ padding: 16 }}>
      {/* name, quantity, category, notes fields go here */}
      <Button title="Scan expiry date" onPress={() => setShowScanner(true)} />
      <TextInput
        value={expiry}
        onChangeText={setExpiry}
        placeholder="Expiry date (YYYY-MM-DD)"
        style={{ borderWidth: 1, padding: 10, marginVertical: 8 }}
      />
      {iso && <Text>{formatInWords(iso)}</Text>}
      {expiry !== "" && !iso && (
        <Text style={{ color: "red" }}>Enter a real date like 2026-12-25</Text>
      )}
      {/* Save button: only allow saving when iso is not null */}
    </View>
  );
}
