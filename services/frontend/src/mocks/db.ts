import type {
  Goal,
  Lineups,
  Match,
  MatchSummary,
  NewGoal,
  NewMatch,
  Player,
  PlayerResult,
  Results,
  TeamSide,
  Vote,
} from '../api/types'

/** Eroarea pe care API-ul simulat o trimite ca {status, title, detail}. */
export class MockApiError extends Error {
  readonly status: number

  constructor(status: number, detail: string) {
    super(detail)
    this.status = status
  }
}

interface MatchRecord extends NewMatch {
  id: number
  finished: boolean
  lineups: Lineups
  goals: { id: number; scorerId: number; minute: number | null }[]
  votes: Vote[]
}

let players: Player[] = []
let matches: MatchRecord[] = []
let lastId = 0

export function resetDb(): void {
  players = []
  matches = []
  lastId = 0
}

// Operațiile din contractul API

export const db = {
  listPlayers: (): Player[] => [...players],

  createPlayer(name: string): Player {
    if (!name.trim()) throw new MockApiError(400, 'Numele este obligatoriu.')
    const player = { id: ++lastId, name: name.trim() }
    players.push(player)
    return player
  },

  listMatches: (): MatchSummary[] =>
    matches.map((record) => {
      const { id, location, playedAt, status, teamA, teamB } = toMatch(record)
      return {
        id,
        location,
        playedAt,
        status,
        teamAName: teamA.name,
        teamBName: teamB.name,
        scoreA: teamA.score,
        scoreB: teamB.score,
      }
    }),

  createMatch(input: NewMatch): Match {
    const record: MatchRecord = {
      ...input,
      id: ++lastId,
      finished: false,
      lineups: { teamA: [], teamB: [] },
      goals: [],
      votes: [],
    }
    matches.push(record)
    return toMatch(record)
  },

  getMatch: (id: number): Match => toMatch(findMatch(id)),

  saveLineups(id: number, lineups: Lineups): Match {
    const record = findOpenMatch(id)
    if (lineups.teamA.some((playerId) => lineups.teamB.includes(playerId))) {
      throw new MockApiError(400, 'Un jucător nu poate fi în ambele echipe.')
    }
    const scorerMoved = record.goals.some(
      ({ scorerId }) => sideOf(record.lineups, scorerId) !== sideOf(lineups, scorerId),
    )
    if (scorerMoved) {
      throw new MockApiError(409, 'Un jucător care a marcat nu poate fi scos din echipă.')
    }
    record.lineups = lineups
    return toMatch(record)
  },

  addGoal(id: number, goal: NewGoal): Match {
    const record = findOpenMatch(id)
    if (!sideOf(record.lineups, goal.scorerId)) {
      throw new MockApiError(400, 'Marcatorul nu joacă în acest meci.')
    }
    record.goals.push({ id: ++lastId, scorerId: goal.scorerId, minute: goal.minute })
    return toMatch(record)
  },

  deleteGoal(id: number, goalId: number): Match {
    const record = findOpenMatch(id)
    if (!record.goals.some((goal) => goal.id === goalId)) {
      throw new MockApiError(404, 'Golul nu există.')
    }
    record.goals = record.goals.filter((goal) => goal.id !== goalId)
    return toMatch(record)
  },

  finishMatch(id: number): Match {
    const record = findOpenMatch(id)
    if (!record.lineups.teamA.length || !record.lineups.teamB.length) {
      throw new MockApiError(409, 'Ambele echipe trebuie să aibă jucători.')
    }
    record.finished = true
    return toMatch(record)
  },

  sendRatings(id: number, vote: Vote): void {
    const record = findMatch(id)
    if (!record.finished) throw new MockApiError(409, 'Notele se dau după încheierea meciului.')
    if (record.votes.some(({ raterId }) => raterId === vote.raterId)) {
      throw new MockApiError(409, 'Ai dat deja note la acest meci.')
    }
    const valid =
      sideOf(record.lineups, vote.raterId) !== null &&
      vote.ratings.every(
        ({ playerId, score }) =>
          playerId !== vote.raterId &&
          sideOf(record.lineups, playerId) !== null &&
          Number.isInteger(score) &&
          score >= 1 &&
          score <= 10,
      )
    if (!valid) throw new MockApiError(400, 'Notele nu sunt valide.')
    record.votes.push(vote)
  },

  getResults(id: number): Results {
    const record = findMatch(id)
    const results = [
      ...record.lineups.teamA.map((playerId) => toResult(record, playerId, 'A')),
      ...record.lineups.teamB.map((playerId) => toResult(record, playerId, 'B')),
    ]
    return {
      players: results,
      manOfTheMatch: findManOfTheMatch(results),
      ratedBy: record.votes.map(({ raterId }) => raterId),
    }
  },
}

function findMatch(id: number): MatchRecord {
  const record = matches.find((match) => match.id === id)
  if (!record) throw new MockApiError(404, 'Meciul nu există.')
  return record
}

function findOpenMatch(id: number): MatchRecord {
  const record = findMatch(id)
  if (record.finished) throw new MockApiError(409, 'Meciul este deja încheiat.')
  return record
}

function findPlayer(id: number): Player {
  const player = players.find((candidate) => candidate.id === id)
  if (!player) throw new MockApiError(404, 'Jucătorul nu există.')
  return player
}

function sideOf(lineups: Lineups, playerId: number): TeamSide | null {
  if (lineups.teamA.includes(playerId)) return 'A'
  if (lineups.teamB.includes(playerId)) return 'B'
  return null
}

function toMatch(record: MatchRecord): Match {
  const goals: Goal[] = record.goals.map(({ id, scorerId, minute }) => ({
    id,
    scorer: findPlayer(scorerId),
    team: sideOf(record.lineups, scorerId)!,
    minute,
  }))
  const team = (side: TeamSide, name: string, playerIds: number[]) => ({
    name,
    score: goals.filter((goal) => goal.team === side).length,
    players: playerIds.map(findPlayer),
  })
  return {
    id: record.id,
    location: record.location,
    playedAt: record.playedAt,
    status: record.finished ? 'FINISHED' : 'OPEN',
    teamA: team('A', record.teamAName, record.lineups.teamA),
    teamB: team('B', record.teamBName, record.lineups.teamB),
    goals,
  }
}

function toResult(record: MatchRecord, playerId: number, team: TeamSide): PlayerResult {
  const scores = record.votes
    .flatMap(({ ratings }) => ratings)
    .filter((rating) => rating.playerId === playerId)
    .map(({ score }) => score)
  return {
    player: findPlayer(playerId),
    team,
    goals: record.goals.filter(({ scorerId }) => scorerId === playerId).length,
    averageRating: scores.length
      ? scores.reduce((total, score) => total + score, 0) / scores.length
      : null,
    ratingsCount: scores.length,
  }
}

function findManOfTheMatch(results: PlayerResult[]): Player[] {
  const rated = results.filter(({ averageRating }) => averageRating !== null)
  const bestAverage = Math.max(...rated.map(({ averageRating }) => averageRating!))
  const best = rated.filter(({ averageRating }) => averageRating === bestAverage)
  const mostGoals = Math.max(...best.map(({ goals }) => goals))
  return best.filter(({ goals }) => goals === mostGoals).map(({ player }) => player)
}

// Date pregătite pentru teste

export function seedPlayers(...names: string[]): Player[] {
  return names.map(db.createPlayer)
}

export function seedMatch(
  options: { teamA?: Player[]; teamB?: Player[]; finished?: boolean } = {},
): Match {
  const { id } = db.createMatch({
    location: 'Teren Tineretului',
    playedAt: '2026-12-24T18:00:00Z',
    teamAName: 'Portocalii',
    teamBName: 'Albaștrii',
  })
  const ids = (team: Player[] = []) => team.map((player) => player.id)
  const match = db.saveLineups(id, { teamA: ids(options.teamA), teamB: ids(options.teamB) })
  return options.finished ? db.finishMatch(id) : match
}

export function seedGoal(matchId: number, scorerId: number, minute: number | null = null): Goal {
  return db.addGoal(matchId, { scorerId, minute }).goals.at(-1)!
}

export function seedRatings(
  matchId: number,
  raterId: number,
  scores: Record<number, number>,
): void {
  const ratings = Object.entries(scores).map(([id, score]) => ({ playerId: Number(id), score }))
  db.sendRatings(matchId, { raterId, ratings })
}
