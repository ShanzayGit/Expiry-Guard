import { useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from "react-native";

import AppButton from "../../components/AppButton";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../ui/theme.js";

const REMIND_OPTIONS = [3, 7, 14];

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  // Settings are kept in state only for now (they reset when the app reloads).
  const [reminderDays, setReminderDays] = useState(7);
  const [notificationsOn, setNotificationsOn] = useState(true);

  const initial = (user?.name || "?").charAt(0).toUpperCase();

  function confirmLogout() {
    Alert.alert("Log out?", "You will need to log in again.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: logout },
    ]);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Account */}
      <View style={styles.account}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Settings */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Reminders</Text>

        <View style={styles.row}>
          <Text style={styles.rowText}>Notifications</Text>
          <Switch
            value={notificationsOn}
            onValueChange={setNotificationsOn}
            trackColor={{ true: colors.primary }}
          />
        </View>

        <Text style={[styles.rowText, styles.remindLabel]}>
          Remind me before expiry
        </Text>
        <View style={styles.optionRow}>
          {REMIND_OPTIONS.map((days) => (
            <Pressable
              key={days}
              onPress={() => setReminderDays(days)}
              style={[styles.option, reminderDays === days && styles.optionOn]}
            >
              <Text
                style={[
                  styles.optionText,
                  reminderDays === days && styles.optionTextOn,
                ]}
              >
                {days} days
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <AppButton
        title="Log out"
        variant="danger"
        onPress={confirmLogout}
        style={styles.logout}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  account: {
    alignItems: "center",
    marginTop: 16,
    marginBottom: 24,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "800",
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
  email: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 2,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  rowText: {
    fontSize: 16,
    color: colors.text,
  },
  remindLabel: {
    marginTop: 14,
    marginBottom: 10,
  },
  optionRow: {
    flexDirection: "row",
    gap: 10,
  },
  option: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
    alignItems: "center",
  },
  optionOn: {
    borderColor: colors.primary,
    backgroundColor: "#EEF2FF",
  },
  optionText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.muted,
  },
  optionTextOn: {
    color: colors.primary,
  },
  logout: {
    marginTop: 24,
  },
});
