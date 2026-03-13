import { NextResponse } from 'next/server'
import { getTopSignals } from '@/lib/db/signals'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const minConfidence = parseFloat(searchParams.get('minConfidence') || '55')
    
    const signals = await getTopSignals(limit, minConfidence)
    
    const session = await getServerSession(authOptions)
    
    // If user is free tier, cap result at 3 and add truncated flag
    if (session?.user?.tier === 'free' && signals.length > 3) {
      return NextResponse.json({
        signals: signals.slice(0, 3),
        total: signals.length,
        truncated: true
      })
    }
    
    return NextResponse.json({
      signals,
      total: signals.length,
      truncated: false
    })
  } catch (error) {
    console.error('Error fetching top signals:', error)
    return NextResponse.json(
      { error: 'Failed to fetch signals' },
      { status: 500 }
    )
  }
}