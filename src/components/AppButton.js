import { ClayButton } from "../../ui/components.js";
import { colors } from "../../ui/theme.js";

// Thin wrapper around your ClayButton so old code keeps working.
// variant: "primary" | "green" | "outline" (soft clay) | "danger" (soft clay, red edge)
export default function AppButton({
  title,
  onPress,
  variant = "primary",
  style,
}) {
  if (variant === "danger") {
    return (
      <ClayButton
        title={title}
        onPress={onPress}
        variant="soft"
        style={[{ borderWidth: 2, borderColor: colors.red }, style]}
      />
    );
  }

  const clayVariant = variant === "outline" ? "soft" : variant;

  return (
    <ClayButton
      title={title}
      onPress={onPress}
      variant={clayVariant}
      style={style}
    />
  );
}
