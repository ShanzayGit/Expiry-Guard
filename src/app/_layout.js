import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import LoadingScreen from "../components/LoadingScreen";
import { AuthProvider, useAuth } from "../context/AuthContext";
// If your own hooks/useItems does NOT need a provider, delete this import
// and the <ItemsProvider> lines at the bottom.
import { colors } from "../../ui/theme";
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
