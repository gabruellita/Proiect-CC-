export type TeamSide = 'A' | 'B'
export type MatchStatus = 'OPEN' | 'FINISHED'

export interface Player {
  id: number
  name: string
}

export interface Team {
  name: string
  score: number
  players: Player[]
}

export interface Goal {
  id: number
  scorer: Player
  team: TeamSide
  minute: number | null
}

export interface MatchSummary {
  id: number
  location: string
  playedAt: string
  status: MatchStatus
  teamAName: string
  teamBName: string
  scoreA: number
  scoreB: number
}

export interface Match {
  id: number
  location: string
  playedAt: string
  status: MatchStatus
  teamA: Team
  teamB: Team
  goals: Goal[]
}

export interface PlayerResult {
  player: Player
  team: TeamSide
  goals: number
  averageRating: number | null
  ratingsCount: number
}

export interface Results {
  players: PlayerResult[]
  /** Gol dacă nu există note, mai mulți la egalitate. */
  manOfTheMatch: Player[]
  /** Id-urile celor care au votat deja. */
  ratedBy: number[]
}

export interface NewMatch {
  location: string
  playedAt: string
  teamAName: string
  teamBName: string
}

export interface Lineups {
  teamA: number[]
  teamB: number[]
}

export interface NewGoal {
  scorerId: number
  minute: number | null
}

export interface Vote {
  raterId: number
  ratings: { playerId: number; score: number }[]
}
