import { useQuery, type UseQueryOptions } from '@tanstack/react-query'
import {
  getPendingOrders,
  getSupportPendingOrders,
  getJapanTeamOrders,
  getJapanOrders,
  getSupportJapanOrders,
  type PendingOrder,
  type SupportPendingDraftOrdersResult,
  type JapanTeamOrder,
  type OrderStatusFilter,
  SupportJapanOrdersResult,
} from './index'

export const pendingOrdersQueryKey = ['support', 'pendingOrders'] as const
export const supportSalePendingOrdersQueryKey = [
  'support',
  'sale',
  'pendingOrders',
] as const

export const usePendingOrdersQuery = <
  TData = PendingOrder[],
  TError = unknown
>(
  options?: Omit<
    UseQueryOptions<PendingOrder[], TError, TData, typeof pendingOrdersQueryKey>,
    'queryKey' | 'queryFn'
  >
) => {
  return useQuery({
    queryKey: pendingOrdersQueryKey,
    queryFn: getPendingOrders,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  })
}

export const useSupportPendingOrdersQuery = <
  TData = SupportPendingDraftOrdersResult,
  TError = unknown
>(
  options?: Omit<
    UseQueryOptions<
      SupportPendingDraftOrdersResult,
      TError,
      TData,
      typeof supportSalePendingOrdersQueryKey
    >,
    'queryKey' | 'queryFn'
  >
) => {
  return useQuery({
    queryKey: supportSalePendingOrdersQueryKey,
    queryFn: getSupportPendingOrders,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  })
}

export const japanTeamOrdersQueryKey = (status?: OrderStatusFilter) =>
  ['japanTeam', 'orders', status] as const

export const useJapanTeamOrdersQuery = <
  TData = JapanTeamOrder[],
  TError = unknown
>(
  status?: OrderStatusFilter,
  options?: Omit<
    UseQueryOptions<
      JapanTeamOrder[],
      TError,
      TData,
      ReturnType<typeof japanTeamOrdersQueryKey>
    >,
    'queryKey' | 'queryFn'
  >
) => {
  return useQuery({
    queryKey: japanTeamOrdersQueryKey(status),
    queryFn: () => getJapanTeamOrders(status),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  })
}

export const japanOrdersQueryKey = (status: OrderStatusFilter, page: number = 1) =>
  ['japanTeam', 'orders', status, page] as const

type JapanOrdersResult = {
  orders: JapanTeamOrder[];
  total: number;
  page: number;
  limit: number;
}

export const useJapanOrdersQuery = <
  TData = JapanOrdersResult,
  TError = unknown
>(
  status: OrderStatusFilter,
  page: number = 1,
  options?: Omit<
    UseQueryOptions<
      JapanOrdersResult,
      TError,
      TData,
      ReturnType<typeof japanOrdersQueryKey>
    >,
    'queryKey' | 'queryFn'
  >
) => {
  return useQuery({
    queryKey: japanOrdersQueryKey(status, page),
    queryFn: () => getJapanOrders(status, page, 20),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  })
}

export const supportJapanOrdersBaseKey = ['support', 'japan', 'orders'] as const
export const supportJapanOrdersQueryKey = (page: number = 1) =>
  [...supportJapanOrdersBaseKey, page] as const

export const useSupportJapanOrdersQuery = <
  TData = SupportJapanOrdersResult,
  TError = unknown
>(
  page: number = 1,
  options?: Omit<
    UseQueryOptions<
      SupportJapanOrdersResult,
      TError,
      TData,
      ReturnType<typeof supportJapanOrdersQueryKey>
    >,
    'queryKey' | 'queryFn'
  >
) => {
  return useQuery({
    queryKey: supportJapanOrdersQueryKey(page),
    queryFn: () => getSupportJapanOrders(page, 20),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  })
}
