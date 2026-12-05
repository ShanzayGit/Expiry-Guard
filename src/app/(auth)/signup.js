import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Background, ClayButton, GlassPanel } from "../../../ui/components.js";
import { colors } from "../../../ui/theme.js";
import FormField from "../../components/FormField";
import { useAuth } from "../../context/AuthContext";

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export default function SignupScreen() {
  const { signup } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});

  function handleSignup() {
    const found = {};

    if (!name.trim()) {
      found.name = "Name is required";
    }

    if (!email.trim()) {
      found.email = "Email is required";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      found.email = "Enter a valid email address";
    }

    if (!password) {
      found.password = "Password is required";
    } else if (password.length < 6) {
      found.password = "Use at least 6 characters";
    }

    if (confirmPassword !== password) {
      found.confirmPassword = "Passwords do not match";
    }

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    signup(name.trim(), email.trim());
  }

  return (
    <Background>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Start tracking expiry dates</Text>

          <GlassPanel>
            <FormField
              label="Name"
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              error={errors.name}
            />

            <FormField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.email}
            />

            <FormField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              secureTextEntry
              autoCapitalize="none"
              error={errors.password}
            />

            <FormField
              label="Confirm password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Type the password again"
              secureTextEntry
              autoCapitalize="none"
              error={errors.confirmPassword}
            />

            <ClayButton
              variant="primary"
              title="Sign up"
              onPress={handleSignup}
              style={styles.button}
            />
          </GlassPanel>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable onPress={() => router.replace("/login")}>
              <Text style={styles.link}>Log in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Background>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 22,
  },
  button: {
    marginTop: 8,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 22,
  },
  footerText: {
    color: colors.muted,
    fontSize: 15,
  },
  link: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "800",
  },
});
