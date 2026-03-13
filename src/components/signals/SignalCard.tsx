import { ConfidenceBar } from './ConfidenceBar'
import { Button } from '@/components/ui/button'

interface SignalCardProps {
  market: string
  selection: string
  confidenceScore: number  // 0–100
  expectedValue: number
  decimalOdds: number
  homeTeam: string
  awayTeam: string
  kickoffAt: Date
  isLocked?: boolean       // free tier blurs this card
}

export function SignalCard({
  market,
  selection,
  confidenceScore,
  expectedValue,
  decimalOdds,
  homeTeam,
  awayTeam,
  kickoffAt,
  isLocked = false
}: SignalCardProps) {
  const formattedDate = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(kickoffAt)
  
  const isPositiveEV = expectedValue > 0
  const evColor = isPositiveEV ? 'bg-emerald-500' : 'bg-slate-600'
  
  return (
    <div className={`bg-slate-800 rounded-xl border border-slate-700 p-4 ${isLocked ? 'opacity-70' : ''}`}>
      {isLocked && (
        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl flex items-center justify-center">
          <span className="text-white font-bold">Upgrade to Pro</span>
        </div>
      )}
      
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-lg">{homeTeam} vs {awayTeam}</h3>
          <p className="text-sm text-slate-400">{formattedDate}</p>
        </div>
        <div className="text-right">
          <p className="font-bold">{decimalOdds.toFixed(2)}</p>
          <p className="text-xs text-slate-400">Odds</p>
        </div>
      </div>
      
      <div className="flex justify-between items-center mb-3">
        <div>
          <p className="font-semibold">{market}</p>
          <p className="text-sm">{selection}</p>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-bold ${evColor}`}>
          {isPositiveEV ? '+' : ''}{expectedValue.toFixed(4)}
        </div>
      </div>
      
      <div className="mb-3">
        <div className="flex justify-between text-sm mb-1">
          <span>Confidence</span>
          <span>{confidenceScore.toFixed(2)}%</span>
        </div>
        <ConfidenceBar score={confidenceScore} />
      </div>
      
      <Button variant="outline" className="w-full">View Details</Button>
    </div>
  )
}