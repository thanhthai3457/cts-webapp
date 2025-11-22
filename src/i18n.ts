import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import vi from './locales/vi/common.json'
import en from './locales/en/common.json'
import jp from './locales/jp/common.json'
import type { SupportedLanguage } from './store/useLanguageStore'

const resources = {
  vi: { translation: vi },
  en: { translation: en },
  jp: { translation: jp },
} as const

const getStoredLanguage = (): SupportedLanguage => {
  if (typeof window === 'undefined') {
    return 'vi'
  }

  try {
    const persisted = localStorage.getItem('language-storage')
    if (!persisted) {
      return 'vi'
    }
    const parsed = JSON.parse(persisted)
    const storedLanguage = parsed?.state?.language
    return storedLanguage ?? 'vi'
  } catch (error) {
    console.warn('Failed to read persisted language preference', error)
    return 'vi'
  }
}

i18n.use(initReactI18next).init({
  resources,
  lng: getStoredLanguage(),
  fallbackLng: 'vi',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
