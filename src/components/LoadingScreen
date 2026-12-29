import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Background, ClayButton } from "../../ui/components.js";
import { colors } from "../../ui/theme.js";

export default function LoadingScreen({ error, onRetry }) {
  return (
    <Background>
      <View style={styles.center}>
        {error ? (
          <>
            <Text style={styles.message}>{error}</Text>
            {onRetry && (
              <ClayButton
                title="Try again"
                onPress={onRetry}
                style={styles.button}
              />
            )}
          </>
        ) : (
          <ActivityIndicator size="large" color={colors.primary} />
        )}
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  message: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
  },
  button: {
    marginTop: 18,
    minWidth: 160,
  },
});
