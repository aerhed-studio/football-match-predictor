export function computeEV(modelProbability: number, decimalOdds: number): number {
  return (modelProbability * decimalOdds) - 1
}