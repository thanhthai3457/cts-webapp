import { AxiosError } from 'axios'

export interface ApiError<TData = unknown> {
  status?: number
  message: string
  data?: TData
  isNetworkError: boolean
  originalError: AxiosError<TData>
}

export const toApiError = <TData = unknown>(
  error: AxiosError<TData>
): ApiError<TData> => {
  const defaultMessage = 'Something went wrong. Please try again later.'

  const message =
    (typeof error.response?.data === 'object' &&
      error.response?.data !== null &&
      'message' in error.response.data &&
      typeof (error.response.data as { message?: string }).message === 'string'
      ? (error.response.data as { message?: string }).message
      : undefined) ??
    error.message ??
    defaultMessage

  return {
    status: error.response?.status,
    message,
    data: error.response?.data,
    isNetworkError: Boolean(error.code === AxiosError.ERR_NETWORK),
    originalError: error,
  }
}

export const isApiError = (error: unknown): error is ApiError => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    'originalError' in error
  )
}
