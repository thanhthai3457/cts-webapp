import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const ACCESS_TOKEN_KEY = 'accessToken'
const REFRESH_TOKEN_KEY = 'refreshToken'

const isBrowser = typeof window !== 'undefined'

const persistToken = (key: string, value: string | null | undefined) => {
  if (!isBrowser || value === undefined) return
  if (value) {
    localStorage.setItem(key, value)
  } else {
    localStorage.removeItem(key)
  }
}

const clearTokenStorage = () => {
  if (!isBrowser) return
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

interface User {
  username: string
}

interface AuthTokens {
  accessToken: string | null
  refreshToken: string | null
}

interface AuthState extends AuthTokens {
  isAuthenticated: boolean
  user: User | null
  login: (payload: { user: User; accessToken: string; refreshToken: string }) => void
  logout: () => void
  setTokens: (tokens: Partial<AuthTokens>) => void
}

const initialState: AuthTokens & {
  isAuthenticated: boolean
  user: User | null
} = {
  isAuthenticated: false,
  user: null,
  accessToken: null,
  refreshToken: null,
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initialState,
      login: ({ user, accessToken, refreshToken }) =>
        set(() => {
          persistToken(ACCESS_TOKEN_KEY, accessToken)
          persistToken(REFRESH_TOKEN_KEY, refreshToken)
          return {
            isAuthenticated: true,
            user,
            accessToken,
            refreshToken,
          }
        }),
      logout: () =>
        set(() => {
          clearTokenStorage()
          return { ...initialState }
        }),
      setTokens: (tokens) =>
        set((state) => {
          persistToken(ACCESS_TOKEN_KEY, tokens.accessToken)
          persistToken(REFRESH_TOKEN_KEY, tokens.refreshToken)
          return {
            ...state,
            ...tokens,
          }
        }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
)
