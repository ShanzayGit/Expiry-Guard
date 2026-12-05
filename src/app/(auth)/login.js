import { router } from "expo-router";
import { Button, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../context/AuthContext";

// PLACEHOLDER: replace with your real Login form.
export default function LoginScreen() {
  const { login } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <Text style={styles.text}>Placeholder screen</Text>

      {/* login() sets the user; the root layout then moves you to Home */}
      <View style={styles.gap}>
        <Button title="Login (pretend)" onPress={() => login()} />
      </View>
      <View style={styles.gap}>
        <Button title="Go to Sign up" onPress={() => router.push("/signup")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24 },
  title: { fontSize: 26, fontWeight: "800", textAlign: "center" },
  text: { textAlign: "center", color: "#757575", marginBottom: 16 },
  gap: { marginBottom: 12 },
});
