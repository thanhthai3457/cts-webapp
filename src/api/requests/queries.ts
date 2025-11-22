import { useQuery, type UseQueryOptions } from '@tanstack/react-query'
import {
  getRequests,
  type GetRequestsParams,
  getSupportReturnRequests,
  getJapanReturnRequests,
  getSupportHandlingRequests,
  getJapanHandlingRequests,
} from './index'
import type { SimHandlingRequest, SimReturningRequest } from '../../types/request'

export const requestsQueryKey = (params: GetRequestsParams) => ['requests', params] as const

export const useRequestsQuery = <TData = Awaited<ReturnType<typeof getRequests>>, TError = unknown>(
  params: GetRequestsParams,
  options?: Omit<
    UseQueryOptions<
      Awaited<ReturnType<typeof getRequests>>,
      TError,
      TData,
      ReturnType<typeof requestsQueryKey>
    >,
    'queryKey' | 'queryFn'
  >
) => {
  return useQuery({
    queryKey: requestsQueryKey(params),
    queryFn: () => getRequests(params),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    ...options,
  })
}

const simpleQueryOptions = {
  staleTime: 60_000,
  refetchOnWindowFocus: false,
} as const

export const useSupportReturnRequestsQuery = () =>
  useQuery<SimReturningRequest[]>({
    queryKey: ['requests', 'return', 'support'],
    queryFn: getSupportReturnRequests,
    ...simpleQueryOptions,
  })

export const useJapanReturnRequestsQuery = () =>
  useQuery<SimReturningRequest[]>({
    queryKey: ['requests', 'return', 'japan'],
    queryFn: getJapanReturnRequests,
    ...simpleQueryOptions,
  })

export const useSupportHandlingRequestsQuery = () =>
  useQuery<SimHandlingRequest[]>({
    queryKey: ['requests', 'handling', 'support'],
    queryFn: getSupportHandlingRequests,
    ...simpleQueryOptions,
  })

export const useJapanHandlingRequestsQuery = () =>
  useQuery<SimHandlingRequest[]>({
    queryKey: ['requests', 'handling', 'japan'],
    queryFn: getJapanHandlingRequests,
    ...simpleQueryOptions,
  })
