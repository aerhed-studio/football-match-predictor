export function computeModelProbability(
  formScore: number,    // 0–1
  h2hBias: number,      // 0–1
  statAlignment: number // 0–1
): number {
  return (formScore * 0.4) + (h2hBias * 0.3) + (statAlignment * 0.3)
}