import { useQuery, type UseQueryOptions } from '@tanstack/react-query'
import { getSales, type SaleAccount } from './index'

export const salesQueryKey = ['accounts', 'sales'] as const

export const useSalesQuery = <TData = SaleAccount[], TError = unknown>(
  options?: Omit<
    UseQueryOptions<SaleAccount[], TError, TData, typeof salesQueryKey>,
    'queryKey' | 'queryFn'
  >
) => {
  return useQuery({
    queryKey: salesQueryKey,
    queryFn: getSales,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  })
}
