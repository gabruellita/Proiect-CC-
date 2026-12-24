import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from './client'
import { api } from './endpoints'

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
