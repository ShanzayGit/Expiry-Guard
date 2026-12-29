import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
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
const ERROR_COLOR = "#D64545";

export default function SignupScreen() {
  const { signUp } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSignup() {
    if (submitting) return; // ignore double taps

    const found = {};

    if (!name.trim()) {
      found.name = "Name is required";
    } else if (name.trim().length > 60) {
      found.name = "Use at most 60 characters";
    }

    if (!email.trim()) {
      found.email = "Email is required";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      found.email = "Enter a valid email address";
    }

    if (!password) {
      found.password = "Password is required";
    } else if (password.length < 8) {
      found.password = "Use at least 8 characters";
    } else if (password.length > 72) {
      found.password = "Use at most 72 characters";
    } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      found.password = "Use letters and numbers";
    }

    if (confirmPassword !== password) {
      found.confirmPassword = "Passwords do not match";
    }

    setErrors(found);
    setFormError("");
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const { needsEmailConfirmation } = await signUp(
        name.trim(),
        email.trim().toLowerCase(),
        password,
      );

      if (needsEmailConfirmation) {
        // Only happens while "Confirm email" is ON in Supabase
        Alert.alert(
          "Check your email",
          "We sent you a confirmation link. Confirm your email, then log in.",
        );
        router.replace("/login");
      }
      // Otherwise the root layout moves you to Home by itself.
    } catch (error) {
      setFormError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <Background>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Start tracking expiry dates</Text>

          <GlassPanel>
            <FormField
              label="Name"
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              autoComplete="name"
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
              autoComplete="email"
              error={errors.email}
            />
            <FormField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="8+ characters, letters and numbers"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              error={errors.password}
            />
            <FormField
              label="Confirm password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Type the password again"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              error={errors.confirmPassword}
            />

            {!!formError && <Text style={styles.formError}>{formError}</Text>}

            <ClayButton
              variant="primary"
              title={submitting ? "Creating account..." : "Sign up"}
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
      </Background>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
  formError: {
    color: ERROR_COLOR,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 6,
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
