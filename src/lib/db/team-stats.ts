import { prisma } from '@/lib/prisma'

export type UpsertTeamStatInput = {
  team_id: number
  fixture_id: number
  is_home: boolean
  goals_scored: number
  goals_conceded: number
  xg_for: number | null
  xg_against: number | null
  shots_on_target: number
  possession_pct: number | null
  result: 'W' | 'D' | 'L' | null
}

export async function upsertTeamStat(data: UpsertTeamStatInput): Promise<any> {
  return prisma.teamStat.upsert({
    where: {
      team_id_fixture_id_is_home: {
        team_id: data.team_id,
        fixture_id: data.fixture_id,
        is_home: data.is_home
      }
    },
    update: data,
    create: data
  })
}