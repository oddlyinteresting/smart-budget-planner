import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Currency {
  code: string
  symbol: string
  name: string
  locale: string
}

export const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', locale: 'zh-CN' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', locale: 'de-CH' },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won', locale: 'ko-KR' },
]

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
]

interface SettingsState {
  currency: Currency
  language: string
  theme: 'light' | 'dark' | 'system'

  // Actions
  setCurrency: (currency: Currency) => void
  setLanguage: (language: string) => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void

  // Helper functions
  formatCurrency: (amount: number, showSymbol?: boolean) => string
  getCurrencySymbol: () => string
  getCurrentLanguage: () => typeof SUPPORTED_LANGUAGES[0]
}

// Get browser language or default to English
const getBrowserLanguage = () => {
  if (typeof window === 'undefined') return 'en'

  const browserLang = navigator.language.split('-')[0]
  const supportedLang = SUPPORTED_LANGUAGES.find(lang => lang.code === browserLang)
  return supportedLang?.code || 'en'
}

// Get default currency based on browser locale
const getDefaultCurrency = () => {
  if (typeof window === 'undefined') return SUPPORTED_CURRENCIES[0]

  const locale = navigator.language
  const currency = SUPPORTED_CURRENCIES.find(curr => curr.locale === locale)
  return currency || SUPPORTED_CURRENCIES[0] // Default to USD
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      currency: getDefaultCurrency(),
      language: getBrowserLanguage(),
      theme: 'system',

      setCurrency: (currency) => set({ currency }),
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),

      formatCurrency: (amount, showSymbol = true) => {
        const { currency } = get()

        try {
          const formatted = new Intl.NumberFormat(currency.locale, {
            style: 'currency',
            currency: currency.code,
            minimumFractionDigits: currency.code === 'JPY' || currency.code === 'KRW' ? 0 : 2,
          }).format(amount)

          if (!showSymbol) {
            // Remove currency symbol for display in some contexts
            return formatted.replace(/[^\d.,\s-]/g, '').trim()
          }

          return formatted
        } catch (error) {
          // Fallback formatting
          const symbol = showSymbol ? currency.symbol : ''
          return `${symbol}${amount.toFixed(currency.code === 'JPY' || currency.code === 'KRW' ? 0 : 2)}`
        }
      },

      getCurrencySymbol: () => {
        return get().currency.symbol
      },

      getCurrentLanguage: () => {
        const { language } = get()
        return SUPPORTED_LANGUAGES.find(lang => lang.code === language) || SUPPORTED_LANGUAGES[0]
      },
    }),
    {
      name: 'user-settings',
    }
  )
)
