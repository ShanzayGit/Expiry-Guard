import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { colors } from "../../../ui/theme.js";
// import { ItemsProvider } from "../../context/ItemsContext.js";

const ICONS = {
  index: ["home", "home-outline"],
  items: ["list", "list-outline"],
  alerts: ["notifications", "notifications-outline"],
  profile: ["person", "person-outline"],
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.primary,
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
      {/* file name -> tab. "index" is the first tab (Home). */}
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="item" options={{ title: "Items" }} />
      <Tabs.Screen name="alert" options={{ title: "Alerts" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
