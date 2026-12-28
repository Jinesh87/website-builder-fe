/** Names for font weights, as the Languages page shows them. */
export const WEIGHT_NAMES: Record<number, string> = {
  100: "Thin",
  200: "Extra light",
  300: "Light",
  400: "Normal",
  500: "Medium",
  600: "Semi bold",
  700: "Bold",
  800: "Extra bold",
  900: "Black",
};

/** The weight nearest to `wanted` that the font has (the lighter one on a tie); keep in step with the backend. */
export function nearestWeight(weights: number[], wanted: number): number {
  return [...weights].sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted) || a - b)[0];
}
