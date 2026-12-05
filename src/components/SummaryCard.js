import { Text, View } from "react-native";
import { expiryStatus } from "../../utils/expiry";
import { useItems } from "../hooks/useItems";

export default function SummaryCard() {
  const { items } = useItems();
  const expCount = items.filter(
    (item) => expiryStatus(item.expiryDate) == "expired",
  ).length;
  const soonCount = items.filter(
    (item) => expiryStatus(item.expiryDate) == "soon",
  ).length;
  const safeCount = items.filter(
    (item) => expiryStatus(item.expiryDate) == "safe",
  ).length;
  return (
    <View>
      <View>
        <Text>Expired Items : </Text>
        <Text>{expCount}</Text>
        <Text>Soon to be Expired Items : </Text>
        <Text>{soonCount}</Text>
        <Text>Safe Items : </Text>
        <Text>{safeCount}</Text>
      </View>
    </View>
  );
}
