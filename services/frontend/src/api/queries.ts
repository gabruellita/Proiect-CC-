import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from './client'
import { api } from './endpoints'
import type { Lineups, Match, NewGoal, NewMatch, Vote } from './types'

export const MATCH_POLL_MS = 5000

export const keys = {
  players: ['players'] as const,
  matches: ['matches'] as const,
  match: (id: number) => ['match', id] as const,
  results: (id: number) => ['results', id] as const,
}

export function usePlayers() {
  return useQuery({ queryKey: keys.players, queryFn: api.listPlayers })
}

/** Trimite numele pe rând și le întoarce pe cele care nu s-au salvat. */
export function useAddPlayers() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (names: string[]) => {
      const failed: string[] = []
      let error: ApiError | null = null
      for (const name of names) {
        try {
          await api.createPlayer(name)
        } catch (reason) {
          if (!(reason instanceof ApiError)) throw reason
          failed.push(name)
          error = reason
        }
      }
      return { failed, error }
    },
    onSettled: () => client.invalidateQueries({ queryKey: keys.players }),
  })
}

export function useMatches() {
  return useQuery({ queryKey: keys.matches, queryFn: api.listMatches })
}

export function useCreateMatch() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: NewMatch) => api.createMatch(input),
    onSuccess: (match) => {
      client.setQueryData(keys.match(match.id), match)
      return client.invalidateQueries({ queryKey: keys.matches })
    },
  })
}

export function useMatch(id: number) {
  return useQuery({
    queryKey: keys.match(id),
    queryFn: () => api.getMatch(id),
    refetchInterval: (query) => (query.state.data?.status === 'OPEN' ? MATCH_POLL_MS : false),
  })
}

/** O modificare a meciului: răspunsul serverului devine imediat starea afișată. */
function useMatchMutation<Input>(id: number, send: (input: Input) => Promise<Match>) {
  const client = useQueryClient()
  const queryKey = keys.match(id)
  return useMutation({
    mutationFn: send,
    onSuccess: async (match) => {
      // O reîncărcare începută înainte de modificare ar pune la loc scorul vechi.
      await client.cancelQueries({ queryKey })
      client.setQueryData(queryKey, match)
      void client.invalidateQueries({ queryKey: keys.matches })
    },
    onError: (error) => {
      // 409: meciul s-a schimbat de pe alt telefon.
      if (error instanceof ApiError && error.status === 409) {
        void client.invalidateQueries({ queryKey })
      }
    },
  })
}

export function useSaveLineups(id: number) {
  return useMatchMutation(id, (lineups: Lineups) => api.saveLineups(id, lineups))
}

export function useAddGoal(id: number) {
  return useMatchMutation(id, (goal: NewGoal) => api.addGoal(id, goal))
}

export function useDeleteGoal(id: number) {
  return useMatchMutation(id, (goalId: number) => api.deleteGoal(id, goalId))
}

export function useFinishMatch(id: number) {
  return useMatchMutation(id, () => api.finishMatch(id))
}

export function useResults(id: number) {
  return useQuery({ queryKey: keys.results(id), queryFn: () => api.getResults(id) })
}

export function useSendRatings(id: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (vote: Vote) => api.sendRatings(id, vote),
    // Și după eroare: cineva poate a votat între timp de pe alt telefon.
    onSettled: () => client.invalidateQueries({ queryKey: keys.results(id) }),
  })
}
