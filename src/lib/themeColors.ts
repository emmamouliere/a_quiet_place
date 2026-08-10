// Color per theme, for the calendar view's bubbles and legend.
//
// Colors are assigned by each theme's position in creation order (not hashed from its id),
// drawn from a small curated set chosen for maximum pairwise contrast — unlike a hash-derived
// hue, this guarantees the first ~8 themes are all clearly distinguishable from each other,
// rather than clustering by chance into a narrow band of similar hues.
const CATEGORICAL_COLORS = [
  '#A44A3F', // terracotta
  '#3F7D6B', // teal
  '#C9A227', // ochre
  '#6B5CA5', // plum
  '#7DA35C', // olive
  '#D46A8F', // rose
  '#4C7FA6', // slate blue
  '#B5651D', // burnt orange
];

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function themeHex(themes: { id: string; createdAt: number }[], themeId: string): string {
  const sorted = [...themes].sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
  const index = sorted.findIndex((t) => t.id === themeId);
  if (index === -1) return '#9A8F82'; // neutral fallback for an untagged/unknown theme
  return CATEGORICAL_COLORS[index % CATEGORICAL_COLORS.length];
}

export function themeColor(themes: { id: string; createdAt: number }[], themeId: string, opacity = 1): string {
  return hexToRgba(themeHex(themes, themeId), opacity);
}
