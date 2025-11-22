import { httpClient } from './core/httpClient'
import { ApiRoutes } from './routes'
import { isApiError } from './core/errors'

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  success: boolean
  message: string
  user?: {
    username: string
    [key: string]: unknown
  }
  tokens?: {
    accessToken: string
    refreshToken: string
  }
}

type RawLoginResponse =
  | {
      message?: string
      accessToken?: string
      refreshToken?: string
      user?: LoginResponse['user']
      tokens?: {
        accessToken?: string
        refreshToken?: string
      }
      result?: {
        user?: LoginResponse['user']
        accessToken?: string
        refreshToken?: string
        tokens?: {
          accessToken?: string
          refreshToken?: string
        }
      }
    }
  | undefined
  | null

const extractLoginPayload = (payload: RawLoginResponse) => {
  const root: Record<string, unknown> =
    (payload as Record<string, unknown>) ?? {}
  const nested =
    typeof root.result === 'object' && root.result !== null
      ? (root.result as Record<string, unknown>)
      : undefined
  const tokensSource = (root.tokens ??
    nested?.tokens) as
    | {
        accessToken?: unknown
        refreshToken?: unknown
      }
    | undefined

  const accessTokenValue =
    (root.accessToken as unknown) ??
    (nested?.accessToken as unknown) ??
    tokensSource?.accessToken ??
    null

  const refreshTokenValue =
    (root.refreshToken as unknown) ??
    (nested?.refreshToken as unknown) ??
    tokensSource?.refreshToken ??
    null

  const user =
    (root.user as LoginResponse['user']) ?? nested?.user

  const message =
    (root.message as string | undefined) ??
    (nested?.message as string | undefined) ??
    'Đăng nhập thành công'

  const accessToken =
    typeof accessTokenValue === 'string' ? accessTokenValue : null
  const refreshToken =
    typeof refreshTokenValue === 'string' ? refreshTokenValue : null

  return { message, accessToken, refreshToken, user }
}

export const loginApi = async (
  credentials: LoginRequest
): Promise<LoginResponse> => {
  try {
    const { data } = await httpClient.post<RawLoginResponse>(
      ApiRoutes.auth.login,
      credentials
    )

    const {
      message,
      accessToken,
      refreshToken,
      user,
    } = extractLoginPayload(data?.result ?? data)

    if (accessToken && refreshToken) {
      const normalizedUser =
        (user && typeof user === 'object'
          ? (user as Record<string, unknown>)
          : {}) ?? {}

      const username =
        typeof normalizedUser.username === 'string'
          ? (normalizedUser.username as string)
          : credentials.username

      const finalUser: LoginResponse['user'] = {
        ...normalizedUser,
        username,
      }

      return {
        success: true,
        message,
        user: finalUser,
        tokens: {
          accessToken,
          refreshToken,
        },
      }
    }

    return {
      success: false,
      message:
        message ??
        'Không nhận được thông tin đăng nhập hợp lệ từ máy chủ.',
    }
  } catch (err) {
    if (isApiError(err)) {
      return {
        success: false,
        message: err.message,
      }
    }

    throw err
  }
}
