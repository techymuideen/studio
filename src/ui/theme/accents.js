/** Accent colours offered by the colour picker. The first is the default. */
export const ACCENTS = [
  { name: "Pink", hex: "#E91E63" },
  { name: "Purple", hex: "#9C27B0" },
  { name: "Indigo", hex: "#3F51B5" },
  { name: "Blue", hex: "#1E88E5" },
  { name: "Teal", hex: "#00897B" },
  { name: "Green", hex: "#43A047" },
  { name: "Orange", hex: "#F4511E" },
  { name: "Red", hex: "#E53935" },
];

const STORAGE_KEY = "studio-accent";

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (rgb, target, amount) =>
  rgb.map((c, i) => Math.round(c + (target[i] - c) * amount));
const asVar = (rgb) => rgb.join(" ");

/** Sets the CSS variables Tailwind's pink / lightpink / lightpink-dark read. */
export function applyAccent(hex) {
  const rgb = toRgb(hex);
  const root = document.documentElement.style;
  root.setProperty("--accent", asVar(rgb));
  root.setProperty("--accent-light", asVar(mix(rgb, [255, 255, 255], 0.78)));
  root.setProperty("--accent-dark", asVar(mix(rgb, [18, 18, 18], 0.75)));
}

export function savedAccent() {
  try {
    const hex = localStorage.getItem(STORAGE_KEY);
    return ACCENTS.some((accent) => accent.hex === hex) ? hex : ACCENTS[0].hex;
  } catch {
    return ACCENTS[0].hex;
  }
}

export function saveAccent(hex) {
  try {
    localStorage.setItem(STORAGE_KEY, hex);
  } catch {
    // Private mode or storage disabled: the choice just won't persist.
  }
}
