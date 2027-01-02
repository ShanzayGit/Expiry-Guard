import { StyleSheet, Text, View } from "react-native";
import { ClayButton, GlassPanel } from "../../ui/components.js";
import { colors } from "../../ui/theme.js";
import { useItems } from "../hooks/useItems";

// Shown at the top of a screen while the app is showing the saved offline copy
export default function OfflineBanner() {
  const { offline, cachedAt, refresh } = useItems();

  if (!offline) return null;

  const when = cachedAt
    ? new Date(cachedAt).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      })
    : "earlier";

  return (
    <GlassPanel style={styles.banner}>
      <View style={styles.text}>
        <Text style={styles.title}>You're offline</Text>
        <Text style={styles.subtitle}>
          Showing data saved on {when}. Changes need internet.
        </Text>
      </View>
      <ClayButton
        title="Retry"
        onPress={() => refresh()}
        style={styles.button}
      />
    </GlassPanel>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
  },
  text: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
});
