import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api/client'

function isTemporary(error: Error): boolean {
  return error instanceof ApiError && (error.status === 0 || error.status >= 500)
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      // 'always': altfel cererile către localhost se opresc când laptopul nu are internet.
      queries: {
        networkMode: 'always',
        retry: (failures, error) => failures < 1 && isTemporary(error),
      },
      mutations: { networkMode: 'always', retry: false },
    },
  })
}
