import { StatusPill } from "../../ui/components.js";
import { colors } from "../../ui/theme.js";

// expired -> red, soon (0 to 7 days) -> yellow, safe -> green
// "key" is the name of the color in ui/theme.js
export const STATUS_STYLES = {
  expired: { label: "Expired", key: "red", color: colors.red },
  soon: { label: "Expiring soon", key: "yellow", color: colors.yellow },
  safe: { label: "Safe", key: "green", color: colors.green },
};

// Your StatusPill, fed from the status name
export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.safe;
  return <StatusPill status={style.key} label={style.label} />;
}
