export const colors = {
  bg: "#E9EFFA",
  surface: "#F2F6FD",
  text: "#2B3350",
  muted: "#6B7494",
  primary: "#6C8CFF",
  green: "#6FD3A5",
  yellow: "#FFD36E",
  red: "#FF8F8F",
};

export const radius = { card: 28, button: 22, pill: 999 };

const dark = "rgba(150,165,205,0.55)";
const light = "rgba(255,255,255,0.95)";

// Clay: soft outer shadows in two directions, plus inner highlights that make it look puffy
export const clay = {
  raised: `10px 10px 22px ${dark}, -8px -8px 18px ${light}, inset 3px 3px 6px rgba(255,255,255,0.7), inset -4px -4px 8px rgba(150,165,205,0.25)`,
  pressed: `inset 6px 6px 12px ${dark}, inset -6px -6px 12px ${light}`,
};

// Glass: soft drop shadow plus a bright inner edge on top
export const glassShadow =
  "0px 12px 32px rgba(70,85,140,0.18), inset 0px 1px 1px rgba(255,255,255,0.95)";

console.log("ROOT UI THEME FILE LOADED");
