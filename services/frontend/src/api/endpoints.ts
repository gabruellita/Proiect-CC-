import { request } from './client'
import type { Lineups, Match, MatchSummary, NewGoal, NewMatch, Player, Results, Vote } from './types'

export const api = {
  listPlayers: () => request<Player[]>('GET', '/api/players'),
  createPlayer: (name: string) => request<Player>('POST', '/api/players', { name }),
  listMatches: () => request<MatchSummary[]>('GET', '/api/matches'),
  createMatch: (input: NewMatch) => request<Match>('POST', '/api/matches', input),
  getMatch: (id: number) => request<Match>('GET', `/api/matches/${id}`),
  saveLineups: (id: number, lineups: Lineups) =>
    request<Match>('PUT', `/api/matches/${id}/lineups`, lineups),
  addGoal: (id: number, goal: NewGoal) => request<Match>('POST', `/api/matches/${id}/goals`, goal),
  deleteGoal: (id: number, goalId: number) =>
    request<Match>('DELETE', `/api/matches/${id}/goals/${goalId}`),
  finishMatch: (id: number) => request<Match>('POST', `/api/matches/${id}/finish`),
  sendRatings: (id: number, vote: Vote) => request<void>('POST', `/api/matches/${id}/ratings`, vote),
  getResults: (id: number) => request<Results>('GET', `/api/matches/${id}/results`),
}
