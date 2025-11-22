import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../../store/useStore'
import {
  Users,
  Headphones,
  Globe,
  Package,
  Calculator,
  DollarSign,
  Clock,
  Menu,
  X,
  LogOut,
  UserRound,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLanguageStore } from '../../../store/useLanguageStore'
import type { SupportedLanguage } from '../../../store/useLanguageStore'
import { RoutePath } from '../../../types/routePath'

interface MenuItem {
  icon: LucideIcon
  labelKey: string
  path: string
}

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const location = useLocation()
  const [activePath, setActivePath] = useState(location.pathname)
  const navigate = useNavigate()
  const { logout } = useAuthStore()
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement | null>(null)
  const languageMenuTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  )
  const { t, i18n } = useTranslation()
  const language = useLanguageStore((state) => state.language)
  const setLanguage = useLanguageStore((state) => state.setLanguage)

  const menuItems: MenuItem[] = [
    { icon: Users, labelKey: 'menu.sale', path: RoutePath.SALE },
    { icon: Headphones, labelKey: 'menu.support', path: RoutePath.SUPPORT },
    { icon: Globe, labelKey: 'menu.teamJapan', path: RoutePath.JAPAN },
    { icon: Package, labelKey: 'menu.warehouse', path: RoutePath.WAREHOUSE },
    { icon: Calculator, labelKey: 'menu.accounting', path: RoutePath.ACCOUNTANT },
    { icon: DollarSign, labelKey: 'menu.collection', path: RoutePath.FEE },
    { icon: Clock, labelKey: 'menu.assistant', path: RoutePath.ASSISTANT },
  ]

  useEffect(() => {
    setActivePath(location.pathname)
  }, [location.pathname])

  const handleNavigation = (path: string) => {
    navigate(path)
    setIsMobileMenuOpen(false)
    setActivePath(path)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false)
        setIsLanguageMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      if (languageMenuTimeoutRef.current) {
        clearTimeout(languageMenuTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    i18n.changeLanguage(language)
  }, [language, i18n])

  const handleLanguageChange = (value: SupportedLanguage) => {
    setLanguage(value)
  }

  const clearLanguageMenuTimeout = () => {
    if (languageMenuTimeoutRef.current) {
      clearTimeout(languageMenuTimeoutRef.current)
      languageMenuTimeoutRef.current = null
    }
  }

  const openLanguageMenu = () => {
    clearLanguageMenuTimeout()
    setIsLanguageMenuOpen(true)
  }

  const scheduleLanguageMenuClose = () => {
    clearLanguageMenuTimeout()
    languageMenuTimeoutRef.current = setTimeout(() => {
      setIsLanguageMenuOpen(false)
    }, 150)
  }

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo/Brand */}
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleNavigation(RoutePath.HOME)}
              className="w-12 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              CTS
            </button>
          </div>

          {/* Desktop Menu - Hidden on tablet and below */}
          <nav className="hidden lg:flex items-center space-x-4">
            {menuItems.map((item, index) => {
              const isActive =
                activePath === item.path || activePath.startsWith(`${item.path}/`)
              return (
                <button
                  key={index}
                  onClick={() => handleNavigation(item.path)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  <item.icon
                    size={20}
                    className={`transition-colors ${isActive ? 'text-blue-600' : ''}`}
                  />
                  <span
                    className={`text-sm font-medium transition-colors ${
                      isActive ? 'text-blue-600' : ''
                    }`}
                  >
                    {t(item.labelKey)}
                  </span>
                </button>
              )
            })}

            {/* Profile Menu */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors duration-200"
                aria-haspopup="true"
                aria-expanded={isProfileMenuOpen}
              >
                <UserRound size={20} />
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-3 w-56 rounded-xl border border-gray-200 bg-white shadow-lg py-2 z-20">
                  <button
                    type="button"
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200"
                  >
                    {t('profile.account')}
                  </button>

                  <div
                    className="relative"
                    onMouseEnter={openLanguageMenu}
                    onMouseLeave={scheduleLanguageMenuClose}
                  >
                    <button
                      type="button"
                      onClick={openLanguageMenu}
                      className="w-full flex items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200"
                    >
                      <span>{t('profile.language')}</span>
                      <span className="text-xs uppercase text-gray-500">
                        {language}
                      </span>
                    </button>

                    {isLanguageMenuOpen && (
                      <div
                        className="absolute right-full top-0 w-40 rounded-xl border border-gray-200 bg-white shadow-lg py-2 z-30"
                        onMouseEnter={openLanguageMenu}
                        onMouseLeave={scheduleLanguageMenuClose}
                      >
                        {(['vi', 'en', 'jp'] as SupportedLanguage[]).map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => handleLanguageChange(option)}
                            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200"
                          >
                            <span
                              className={`flex h-3 w-3 items-center justify-center rounded-full border ${
                                language === option
                                  ? 'border-blue-600 bg-blue-600'
                                  : 'border-gray-300'
                              }`}
                            >
                              {language === option && (
                                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                              )}
                            </span>
                            <span>{t(`profile.languageOptions.${option}`)}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-2 border-t border-gray-100" />
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false)
                      setIsLanguageMenuOpen(false)
                      handleLogout()
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors duration-200"
                  >
                    <LogOut size={18} />
                    {t('profile.logout')}
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Menu Button - Visible on tablet and below */}
          <button
            className="lg:hidden p-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu - Visible when open */}
        {isMobileMenuOpen && (
          <nav className="lg:hidden mt-4 pb-2 space-y-2 border-t border-gray-200 pt-4">
            {menuItems.map((item, index) => {
              const isActive =
                activePath === item.path || activePath.startsWith(`${item.path}/`)
              return (
                <button
                  key={index}
                  onClick={() => handleNavigation(item.path)}
                  className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  <item.icon
                    size={20}
                    className={`transition-colors ${isActive ? 'text-blue-600' : ''}`}
                  />
                  <span
                    className={`text-sm font-medium transition-colors ${
                      isActive ? 'text-blue-600' : ''
                    }`}
                  >
                    {t(item.labelKey)}
                  </span>
                </button>
              )
            })}

            {/* Mobile Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center space-x-3 w-full px-4 py-3 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors duration-200 border-t border-gray-200 mt-2 pt-4"
            >
              <LogOut size={20} />
            </button>
          </nav>
        )}
      </div>
    </header>
  )
}

export default Header
