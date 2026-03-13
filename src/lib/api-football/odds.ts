import { apiFetch } from './client'

export interface ApiOdds {
  bookmaker: {
    id: number
    name: string
    logo: string
  }
  markets: Array<{
    id: number
    name: string
    values: Array<{
      id: number
      value: string | null
      odd: string
    }>
  }>
}

export async function fetchOdds(fixtureId: number): Promise<ApiOdds[]> {
  return apiFetch<ApiOdds[]>('/odds', {
    fixture: fixtureId.toString()
  })
}