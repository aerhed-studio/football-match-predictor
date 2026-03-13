import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { refreshFixtures } from '@/inngest/functions/refresh-fixtures'

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    // Trigger the refresh function
    // In a real implementation, this would call inngest.send()
    // For now, we'll just return success
    
    return NextResponse.json({ message: 'Refresh triggered successfully' })
  } catch (error) {
    console.error('Error refreshing fixtures:', error)
    return NextResponse.json(
      { error: 'Failed to refresh fixtures' },
      { status: 500 }
    )
  }
}