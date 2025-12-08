import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query'
import {
  getCollectFees,
  type CollectFeesResult,
  type GetCollectFeesParams,
  getBillingOrders,
  submitOrderBilling,
  markCollectFailed,
  type BillingOrdersResult,
  type GetBillingOrdersParams,
  getBillingCharges,
  type BillingChargesResult,
  type GetBillingChargesParams,
  type OrderBillingPayload,
  type MarkCollectFailedPayload,
} from './index'

export const collectFeesQueryKey = (params: GetCollectFeesParams) =>
  ['billing', 'collect-fees', params.page ?? 1, params.limit ?? 10, params.month ?? 6] as const

export const useCollectFeesQuery = <
  TData = CollectFeesResult,
  TError = unknown
>(
  params: GetCollectFeesParams,
  options?: Omit<
    UseQueryOptions<
      CollectFeesResult,
      TError,
      TData,
      ReturnType<typeof collectFeesQueryKey>
    >,
    'queryKey' | 'queryFn'
  >
) =>
  useQuery({
    queryKey: collectFeesQueryKey(params),
    queryFn: () => getCollectFees(params),
    refetchOnWindowFocus: false,
    ...options,
  })

export const billingOrdersQueryKey = (params: GetBillingOrdersParams) =>
  [
    'billing',
    'your-own-billing-order',
    params.billingDate,
    params.page ?? 1,
    params.limit ?? 10,
  ] as const

export const useBillingOrdersQuery = <
  TData = BillingOrdersResult,
  TError = unknown
>(
  params: GetBillingOrdersParams,
  options?: Omit<
    UseQueryOptions<
      BillingOrdersResult,
      TError,
      TData,
      ReturnType<typeof billingOrdersQueryKey>
    >,
    'queryKey' | 'queryFn'
  >
) =>
  useQuery({
    queryKey: billingOrdersQueryKey(params),
    queryFn: () => getBillingOrders(params),
    refetchOnWindowFocus: false,
    ...options,
  })

export const billingChargesQueryKey = (params: GetBillingChargesParams) =>
  [
    'billing',
    'charges',
    params.rangeOfMonth,
    params.page ?? 1,
    params.limit ?? 10,
  ] as const

export const useBillingChargesQuery = <
  TData = BillingChargesResult,
  TError = unknown
>(
  params: GetBillingChargesParams,
  options?: Omit<
    UseQueryOptions<
      BillingChargesResult,
      TError,
      TData,
      ReturnType<typeof billingChargesQueryKey>
    >,
    'queryKey' | 'queryFn'
  >
) =>
  useQuery({
    queryKey: billingChargesQueryKey(params),
    queryFn: () => getBillingCharges(params),
    refetchOnWindowFocus: false,
    ...options,
  })

export const useOrderBillingMutation = (
  options?: UseMutationOptions<unknown, unknown, OrderBillingPayload>
) =>
  useMutation({
    mutationFn: submitOrderBilling,
    ...options,
  })

export const useCollectFailedMutation = (
  options?: UseMutationOptions<unknown, unknown, MarkCollectFailedPayload>
) =>
  useMutation({
    mutationFn: markCollectFailed,
    ...options,
  })
