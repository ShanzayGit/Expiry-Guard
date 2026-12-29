import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { Background, ClayButton, GlassPanel } from "../../../ui/components.js";
import { clay, colors } from "../../../ui/theme.js";
import AppButton from "../../components/AppButton";
import { useAuth } from "../../context/AuthContext";

const REMIND_OPTIONS = [3, 7, 14];

export default function ProfileScreen() {
  const { user, profile, updateProfile, signOut } = useAuth();

  // Settings are saved in the database (profiles table)
  const reminderDays = profile?.reminderDays ?? 7;
  const notificationsOn = profile?.notificationsOn ?? true;

  const displayName = profile?.name || "Your account";
  const initial = (profile?.name || user?.email || "?").charAt(0).toUpperCase();

  async function change(changes) {
    try {
      await updateProfile(changes);
    } catch (error) {
      Alert.alert("Could not save", error.message);
    }
  }

  function confirmLogout() {
    Alert.alert("Log out?", "You will need to log in again.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: signOut },
    ]);
  }

  return (
    <Background>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Account */}
        <GlassPanel style={styles.account}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </GlassPanel>

        {/* Settings */}
        <GlassPanel style={styles.settings}>
          <Text style={styles.cardTitle}>Reminders</Text>

          <View style={styles.row}>
            <Text style={styles.rowText}>Notifications</Text>
            <Switch
              value={notificationsOn}
              onValueChange={(value) => change({ notificationsOn: value })}
              trackColor={{ false: colors.bg, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <Text style={[styles.rowText, styles.remindLabel]}>
            Remind me before expiry
          </Text>
          <View style={styles.optionRow}>
            {REMIND_OPTIONS.map((days) => (
              <ClayButton
                key={days}
                title={`${days} days`}
                selected={reminderDays === days}
                onPress={() => change({ reminderDays: days })}
                style={styles.option}
              />
            ))}
          </View>
        </GlassPanel>

        <AppButton
          title="Log out"
          variant="danger"
          onPress={confirmLogout}
          style={styles.logout}
        />
      </ScrollView>
    </Background>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  account: {
    alignItems: "center",
    marginTop: 8,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    boxShadow: clay.raised,
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 38,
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
  settings: {
    marginTop: 18,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.6,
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
    fontWeight: "600",
    color: colors.text,
  },
  remindLabel: {
    marginTop: 16,
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: "row",
    gap: 10,
  },
  option: {
    flex: 1,
    paddingHorizontal: 4,
  },
  logout: {
    marginTop: 24,
  },
});
