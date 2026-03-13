export function computeFormScore(results: Array<{ result: 'W' | 'D' | 'L' }>): number {
  if (results.length === 0) return 0
  
  const points = results.reduce((sum, r) => {
    if (r.result === 'W') return sum + 3
    if (r.result === 'D') return sum + 1
    return sum
  }, 0)
  
  const maxPoints = results.length * 3
  return points / maxPoints
}