import { QueryClient } from '@tanstack/react-query'

function isTemporary(error: Error): boolean {
  const status = 'status' in error ? Number(error.status) : 0
  return status === 0 || status >= 500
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
