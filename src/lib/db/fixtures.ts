import { prisma } from "@/lib/prisma";

export type Fixture = {
  id: number;
  api_id: number;
  league_id: number;
  home_team_id: number;
  away_team_id: number;
  homeTeam: string;
  awayTeam: string;
  kickoff_at: Date;
  venue: string | null;
  status: string;
  home_goals: number | null;
  away_goals: number | null;
  fetched_at: Date;
  signals: Array<{
    id: string;
    market: string;
    selection: string;
    confidence_score: number;
    expected_value: number;
  }>;
};

export type UpsertFixtureInput = {
  api_id: number;
  league_id: number;
  home_team_id: number;
  away_team_id: number;
  kickoff_at: Date;
  venue?: string | null;
  status: string;
  home_goals?: number | null;
  away_goals?: number | null;
};

export async function getUpcomingFixtures(leagueId?: number): Promise<Fixture[]> {
  return [];
}

export async function getFinishedFixturesWithOpenSignals(): Promise<Fixture[]> {
  return [];
}

export async function getFixtureById(id: number): Promise<Fixture | null> {
  return null;
}

export async function upsertFixture(data: UpsertFixtureInput): Promise<Fixture> {
  return {
    id: 0,
    api_id: data.api_id,
    league_id: data.league_id,
    home_team_id: data.home_team_id,
    away_team_id: data.away_team_id,
    homeTeam: '',
    awayTeam: '',
    kickoff_at: data.kickoff_at,
    venue: data.venue ?? null,
    status: data.status,
    home_goals: data.home_goals ?? null,
    away_goals: data.away_goals ?? null,
    fetched_at: new Date(),
    signals: [],
  };
}
