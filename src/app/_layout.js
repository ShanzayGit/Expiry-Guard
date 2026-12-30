import * as Notifications from "expo-notifications";
import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { useEffect, useRef } from "react";
import { Platform, StyleSheet, View } from "react-native";

import { colors } from "../../ui/theme.js";
import LoadingScreen from "../components/LoadingScreen";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { ItemsProvider } from "../context/ItemsContext";

function RootNavigator() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();

  // Login guard:
  //  - not logged in and not on an auth screen -> go to /login
  //  - logged in but still on an auth screen   -> go to Home
  useEffect(() => {
    if (loading) return; // still reading the saved session
    if (!navigationState?.key) return; // navigator is not ready yet

    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      router.replace("/login");
    } else if (user && inAuthGroup) {
      router.replace("/");
    }
  }, [user, loading, segments, navigationState?.key]);

  // Tapping a reminder opens that medicine. The same repeating reminder can be
  // tapped on different days, so a tap is remembered by id + time.
  const handledRef = useRef(new Set());

  useEffect(() => {
    if (!user || Platform.OS === "web") return;
    if (!navigationState?.key) return;

    function open(response) {
      const notification = response?.notification;
      if (!notification) return;

      const tapKey = `${notification.request.identifier}-${notification.date}`;
      if (handledRef.current.has(tapKey)) return;
      handledRef.current.add(tapKey);

      const itemId = notification.request.content.data?.itemId;
      if (typeof itemId === "string") {
        router.push({ pathname: "/Details/[id]", params: { id: itemId } });
      }
    }

    // The app was closed and opened by tapping a reminder
    open(Notifications.getLastNotificationResponse?.());

    // The app was already running
    const subscription =
      Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, [user, navigationState?.key]);

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: "800" },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="Details/[id]" options={{ title: "Item details" }} />
        <Stack.Screen name="AddItem" options={{ title: "Add item" }} />
        <Stack.Screen name="edit/[id]" options={{ title: "Edit item" }} />
      </Stack>

      {/* Covers the app while the saved session is being checked, so
          protected screens never flash for a logged-out user */}
      {loading && (
        <View style={styles.cover}>
          <LoadingScreen />
        </View>
      )}
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ItemsProvider>
        <RootNavigator />
      </ItemsProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
});
