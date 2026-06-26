/**
 * Utility for dynamic game difficulty scaling.
 * Replaces linear progression with logarithmic growth based on score and placed count,
 * preventing sudden acceleration and allowing more reaction time in early zones.
 */

export interface DifficultyParams {
  horizontalSpeed: number;
  perfectWindow: number;
}

/**
 * Calculates horizontal block velocity using logarithmic progression.
 * Gentle growth early on, tapering off smoothly at higher scores.
 */
export function calculateLogarithmicSpeed(score: number, placedCount: number, zoneBonus: number = 0): number {
  // Base starting speed (2.2)
  // Logarithmic growth: Math.log2(1 + score / 40)
  const scoreGrowth = Math.log2(1 + Math.max(0, score) / 40) * 0.45;
  const countGrowth = Math.log2(1 + Math.max(0, placedCount) / 8) * 0.2;

  let speed = 2.2 + scoreGrowth + countGrowth + zoneBonus;
  return Math.min(9.5, Math.max(2.0, speed));
}

/**
 * Calculates the tolerance (in pixels) of the 'perfect' landing window dynamically.
 * Starts generous (~7px) and tapers logarithmically down to a floor of 3px.
 */
export function calculateLogarithmicPerfectWindow(score: number, placedCount: number): number {
  const decay = Math.log2(1 + Math.max(0, score) / 60) * 0.45;
  const window = 7.5 - decay;
  return Math.max(3.0, Math.round(window));
}

export function getDifficultyParams(score: number, placedCount: number, zoneBonus: number = 0): DifficultyParams {
  return {
    horizontalSpeed: calculateLogarithmicSpeed(score, placedCount, zoneBonus),
    perfectWindow: calculateLogarithmicPerfectWindow(score, placedCount)
  };
}
