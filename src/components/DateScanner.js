import { useState } from "react";

import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { ClayButton, ClayCard, GlassPanel } from "../../ui/components.js";

import { colors } from "../../ui/theme.js";

import { findExpiryCandidates, formatInWords } from "../../utils/expiry.js";

import { pickFromGallery, readText, takePhoto } from "../../utils/scanner.js";

export default function DateScanner({ onConfirm, onCancel }) {
  const [step, setStep] = useState("start");
  const [uri, setUri] = useState(null);
  const [rawText, setRawText] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");
  const [showText, setShowText] = useState(false);

  async function run(getPhoto) {
    setMessage("");
    setRawText("");
    setCandidates([]);
    setSelected(null);
    setShowText(false);

    try {
      const photo = await getPhoto();

      if (photo?.error) {
        setMessage(photo.error);
        return;
      }

      if (photo?.canceled) return;

      if (!photo?.uri) {
        setMessage("Could not get the selected image.");
        return;
      }

      setUri(photo.uri);
      setStep("reading");

      // Step 1: Read text from the image.
      const text = await readText(photo.uri);

      console.log("DATE SCANNER OCR TEXT:", text);

      setRawText(text);

      if (!text.trim()) {
        setMessage(
          "No text was recognized. Try a clearer, closer photo with better lighting.",
        );
        setStep("result");
        return;
      }

      // Step 2: Extract possible expiry dates.
      const found = findExpiryCandidates(text);

      console.log("DATE SCANNER CANDIDATES:", found);

      setCandidates(found);

      if (found.length > 0) {
        // Don't automatically assume the first date is correct.
        setSelected(null);
        setMessage("Select the correct expiry date below.");
      } else {
        setMessage(
          "Text was read, but no supported date format was found. Check the text below.",
        );
      }

      setStep("result");
    } catch (error) {
      console.error("DATE SCANNER ERROR:", error);

      setMessage(
        error?.message || "Scanning failed. Please try another photo.",
      );

      setStep("result");
    }
  }

  function confirmDate() {
    if (!selected) {
      setMessage("Please select an expiry date first.");
      return;
    }

    onConfirm?.(selected);
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <GlassPanel style={styles.header}>
        <Text style={styles.title}>Scan expiry date</Text>

        {step === "start" && (
          <Text style={styles.tip}>
            Take a clear photo of the printed expiry date. Keep the text inside
            the camera frame.
          </Text>
        )}
      </GlassPanel>

      {step === "reading" && (
        <GlassPanel style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />

          <Text style={styles.tip}>Reading product information...</Text>
        </GlassPanel>
      )}

      {uri && step === "result" && (
        <ClayCard style={styles.photoCard}>
          <Image source={{ uri }} style={styles.photo} resizeMode="contain" />
        </ClayCard>
      )}

      {step === "result" && candidates.length > 0 && (
        <GlassPanel>
          <Text style={styles.label}>Select the expiry date</Text>

          {candidates.map((candidate, index) => (
            <ClayButton
              key={`${candidate.iso}-${index}`}
              title={`${formatInWords(candidate.iso)}${
                candidate.score > 0 ? " • Label match" : ""
              }`}
              selected={selected === candidate.iso}
              onPress={() => {
                setSelected(candidate.iso);
                setMessage("");
              }}
              style={styles.gap}
            />
          ))}
        </GlassPanel>
      )}

      {message !== "" && <Text style={styles.error}>{message}</Text>}

      {step === "result" && (
        <TouchableOpacity onPress={() => setShowText((previous) => !previous)}>
          <Text style={styles.link}>
            {showText ? "Hide recognized text" : "Show recognized text"}
          </Text>
        </TouchableOpacity>
      )}

      {showText && (
        <ClayCard>
          <Text style={styles.raw}>{rawText || "(No text recognized)"}</Text>
        </ClayCard>
      )}

      {step !== "reading" && (
        <View style={styles.buttons}>
          <ClayButton
            variant="primary"
            title={step === "start" ? "Take photo" : "Retake photo"}
            onPress={() => run(takePhoto)}
          />

          <ClayButton
            title="Choose from gallery"
            onPress={() => run(pickFromGallery)}
          />

          {selected && (
            <ClayButton
              variant="green"
              title="Use this date"
              onPress={confirmDate}
            />
          )}

          <ClayButton title="Type it myself" onPress={() => onCancel?.()} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingTop: 56,
    paddingBottom: 48,
    gap: 20,
  },

  header: {
    gap: 6,
  },

  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
  },

  tip: {
    color: colors.muted,
    fontSize: 14,
  },

  center: {
    alignItems: "center",
    gap: 10,
  },

  photoCard: {
    padding: 10,
  },

  photo: {
    width: "100%",
    height: 220,
    borderRadius: 18,
  },

  label: {
    fontWeight: "700",
    color: colors.text,
    marginBottom: 10,
    fontSize: 16,
  },

  gap: {
    marginBottom: 12,
  },

  error: {
    color: "#C0392B",
    fontWeight: "600",
  },

  link: {
    color: colors.primary,
    fontWeight: "600",
  },

  raw: {
    color: colors.text,
    fontFamily: "monospace",
  },

  buttons: {
    gap: 16,
  },
});
