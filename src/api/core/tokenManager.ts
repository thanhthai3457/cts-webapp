import { useAuthStore } from '../../store/useStore'

export interface AuthTokens {
  accessToken: string | null
  refreshToken: string | null
}

export const tokenManager = {
  getTokens(): AuthTokens {
    const { accessToken, refreshToken } = useAuthStore.getState()
    return { accessToken, refreshToken }
  },
  getAccessToken(): string | null {
    return useAuthStore.getState().accessToken
  },
  getRefreshToken(): string | null {
    return useAuthStore.getState().refreshToken
  },
  setTokens(tokens: Partial<AuthTokens>) {
    useAuthStore.getState().setTokens(tokens)
  },
  clear() {
    useAuthStore.getState().logout()
  },
}

