import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { clay, colors } from "../../../ui/theme.js";

const ICONS = {
  index: ["home", "home-outline"],
  item: ["list", "list-outline"],
  alerts: ["notifications", "notifications-outline"],
  profile: ["person", "person-outline"],
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.bg },
        headerShadowVisible: false,
        headerTitleStyle: { color: colors.text, fontWeight: "800" },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontWeight: "700" },
        // puffy clay bar
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          height: 66,
          paddingTop: 6,
          paddingBottom: 10,
          boxShadow: clay.raised,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const [filled, outline] = ICONS[route.name] || ICONS.index;
          return (
            <Ionicons
              name={focused ? filled : outline}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="item" options={{ title: "Items" }} />
      <Tabs.Screen name="alerts" options={{ title: "Alerts" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
