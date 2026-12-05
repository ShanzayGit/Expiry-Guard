import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";
// If your own hooks/useItems does NOT need a provider, delete this import
// and the <ItemsProvider> lines at the bottom.
import { ItemsProvider } from "../context/ItemsContext";

function RootNavigator() {
  const { user } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();

  // Login guard:
  //  - not logged in and not on an auth screen -> go to /login
  //  - logged in but still on an auth screen   -> go to Home
  useEffect(() => {
    if (!navigationState?.key) return; // navigator is not ready yet

    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      router.replace("/login");
    } else if (user && inAuthGroup) {
      router.replace("/");
    }
  }, [user, segments, navigationState?.key]);

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="screens/[id]" options={{ title: "Item details" }} />
      <Stack.Screen name="add-item" options={{ title: "Add item" }} />
      <Stack.Screen name="edit/[id]" options={{ title: "Edit item" }} />
    </Stack>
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
  splash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  logo: { fontSize: 64 },
  name: { fontSize: 28, fontWeight: "800", marginTop: 12 },
  tagline: { fontSize: 14, color: "#757575", marginTop: 6 },
});
