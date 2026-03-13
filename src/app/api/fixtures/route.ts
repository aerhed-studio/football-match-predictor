import { NextResponse } from 'next/server'
import { getUpcomingFixtures } from '@/lib/db/fixtures'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const leagueId = searchParams.get('leagueId') ? parseInt(searchParams.get('leagueId')!) : undefined
    
    const session = await getServerSession(authOptions)
    
    const fixtures = await getUpcomingFixtures(leagueId)
    
    // If user is free tier, strip signal data
    if (session?.user?.tier === 'free') {
      return NextResponse.json({
        fixtures: fixtures.map(f => ({
          ...f,
          signals: f.signals.length
        }))
      })
    }
    
    return NextResponse.json({ fixtures })
  } catch (error) {
    console.error('Error fetching fixtures:', error)
    return NextResponse.json(
      { error: 'Failed to fetch fixtures' },
      { status: 500 }
    )
  }
}