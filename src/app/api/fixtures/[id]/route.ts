import { NextResponse } from 'next/server'
import { getFixtureById } from '@/lib/db/fixtures'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const fixture = await getFixtureById(parseInt(id))
    
    if (!fixture) {
      return NextResponse.json(
        { error: 'Fixture not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ fixture })
  } catch (error) {
    console.error('Error fetching fixture:', error)
    return NextResponse.json(
      { error: 'Failed to fetch fixture' },
      { status: 500 }
    )
  }
}