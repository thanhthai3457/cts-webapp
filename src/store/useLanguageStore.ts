import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SupportedLanguage = 'vi' | 'en' | 'jp'

interface LanguageState {
  language: SupportedLanguage
  setLanguage: (language: SupportedLanguage) => void
}

const DEFAULT_LANGUAGE: SupportedLanguage = 'vi'

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'language-storage',
    }
  )
)
