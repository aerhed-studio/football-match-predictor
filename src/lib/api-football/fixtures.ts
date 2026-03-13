import { apiFetch } from './client'

export interface ApiFixture {
  fixture: {
    id: number
    date: string
    timestamp: number
    timezone: string
    periods: {
      first: number | null
      second: number | null
    }
    venue: {
      id: number
      name: string
      city: string
    }
    status: {
      long: string
      short: string
      elapsed: number | null
    }
  }
  league: {
    id: number
    name: string
    country: string
    logo: string
    flag: string
    season: number
  }
  teams: {
    home: {
      id: number
      name: string
      logo: string
      winner: boolean | null
    }
    away: {
      id: number
      name: string
      logo: string
      winner: boolean | null
    }
  }
  goals: {
    home: number | null
    away: number | null
  }
  score: {
    halftime: {
      home: number | null
      away: number | null
    }
    fulltime: {
      home: number | null
      away: number | null
    }
    extratime: {
      home: number | null
      away: number | null
    }
    penalty: {
      home: number | null
      away: number | null
    }
  }
}

export async function fetchUpcomingFixtures(leagueId: number, season: number): Promise<ApiFixture[]> {
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 7)
  
  const from = today.toISOString().split('T')[0]
  const to = tomorrow.toISOString().split('T')[0]

  return apiFetch<ApiFixture[]>('/fixtures', {
    league: leagueId.toString(),
    season: season.toString(),
    from,
    to
  })
}