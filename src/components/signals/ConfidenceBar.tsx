interface ConfidenceBarProps {
  score: number // 0-100
}

export function ConfidenceBar({ score }: ConfidenceBarProps) {
  let barColor = 'bg-slate-400'
  
  if (score >= 75) {
    barColor = 'bg-emerald-500'
  } else if (score >= 60) {
    barColor = 'bg-amber-500'
  }
  
  return (
    <div className="w-full bg-slate-700 rounded-full h-2">
      <div 
        className={`h-2 rounded-full ${barColor}`}
        style={{ width: `${score}%` }}
      ></div>
    </div>
  )
}