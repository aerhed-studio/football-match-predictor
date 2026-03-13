import { apiFetch } from './client'

export interface ApiTeamStats {
  team: {
    id: number
    name: string
    logo: string
  }
  fixtures: {
    played: {
      home: number
      away: number
      total: number
    }
    wins: {
      home: number
      away: number
      total: number
    }
    draws: {
      home: number
      away: number
      total: number
    }
    loses: {
      home: number
      away: number
      total: number
    }
  }
  goals: {
    for: {
      home: number
      away: number
      total: number
    }
    against: {
      home: number
      away: number
      total: number
    }
  }
  points: {
    home: number
    away: number
    total: number
  }
  xg: {
    for: {
      home: number
      away: number
      total: number
    }
    against: {
      home: number
      away: number
      total: number
    }
  }
  clean_sheet: {
    home: number
    away: number
    total: number
  }
  failed_to_score: {
    home: number
    away: number
    total: number
  }
  penalty: {
    scored: {
      home: number
      away: number
      total: number
    }
    missed: {
      home: number
      away: number
      total: number
    }
  }
}

export async function fetchTeamStats(teamId: number, leagueId: number, season: number): Promise<ApiTeamStats> {
  return apiFetch<ApiTeamStats>('/teams/statistics', {
    team: teamId.toString(),
    league: leagueId.toString(),
    season: season.toString()
  })
}