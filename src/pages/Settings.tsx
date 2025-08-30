import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTheme } from '@/components/ThemeProvider'
import { useSettingsStore, SUPPORTED_CURRENCIES, SUPPORTED_LANGUAGES } from '@/store/settingsStore'
import {
  Palette,
  Globe,
  DollarSign,
  Monitor,
  Sun,
  Moon,
  Info,
  Check
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'

export function Settings() {
  const { t, i18n } = useTranslation()
  const { theme, setTheme } = useTheme()
  const {
    currency,
    language,
    setCurrency,
    setLanguage,
    getCurrentLanguage
  } = useSettingsStore()

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage)
    i18n.changeLanguage(newLanguage)
    toast.success(t('settings.settingsUpdated'))
  }

  const handleCurrencyChange = (currencyCode: string) => {
    const newCurrency = SUPPORTED_CURRENCIES.find(c => c.code === currencyCode)
    if (newCurrency) {
      setCurrency(newCurrency)
      toast.success(t('settings.settingsUpdated'))
    }
  }

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme)
    toast.success(t('settings.settingsUpdated'))
  }

  const currentLanguage = getCurrentLanguage()

  return (
    <div className="container px-4 py-6 space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">{t('settings.title')}</h1>
        <p className="text-muted-foreground">{t('settings.subtitle')}</p>
      </div>

      {/* Appearance Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            {t('settings.appearance')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t('settings.theme')}</Label>
            <div className="grid grid-cols-3 gap-3">
              <Button
                variant={theme === 'light' ? 'default' : 'outline'}
                onClick={() => handleThemeChange('light')}
                className="flex items-center gap-2"
              >
                <Sun className="h-4 w-4" />
                {t('settings.light')}
                {theme === 'light' && <Check className="h-4 w-4" />}
              </Button>
              <Button
                variant={theme === 'dark' ? 'default' : 'outline'}
                onClick={() => handleThemeChange('dark')}
                className="flex items-center gap-2"
              >
                <Moon className="h-4 w-4" />
                {t('settings.dark')}
                {theme === 'dark' && <Check className="h-4 w-4" />}
              </Button>
              <Button
                variant={theme === 'system' ? 'default' : 'outline'}
                onClick={() => handleThemeChange('system')}
                className="flex items-center gap-2"
              >
                <Monitor className="h-4 w-4" />
                {t('settings.system')}
                {theme === 'system' && <Check className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Language Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            {t('settings.language')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t('settings.language')}</Label>
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger>
                <SelectValue>
                  <div className="flex items-center gap-2">
                    <span>{currentLanguage.flag}</span>
                    <span>{currentLanguage.name}</span>
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_LANGUAGES.map(lang => (
                  <SelectItem key={lang.code} value={lang.code}>
                    <div className="flex items-center gap-2">
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                      {lang.code === language && <Check className="h-4 w-4 text-green-600" />}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Currency Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            {t('settings.currency')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t('settings.currency')}</Label>
            <Select value={currency.code} onValueChange={handleCurrencyChange}>
              <SelectTrigger>
                <SelectValue>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold">{currency.symbol}</span>
                    <span>{currency.name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {currency.code}
                    </Badge>
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {SUPPORTED_CURRENCIES.map(curr => (
                  <SelectItem key={curr.code} value={curr.code}>
                    <div className="flex items-center gap-2 w-full">
                      <span className="font-mono font-semibold min-w-[2rem]">{curr.symbol}</span>
                      <span className="flex-1">{curr.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {curr.code}
                      </Badge>
                      {curr.code === currency.code && <Check className="h-4 w-4 text-green-600" />}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Selected currency will be used for all monetary displays and calculations.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-4 rounded-lg border bg-muted/50">
              <div className="grid gap-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">{t('dashboard.income')}</span>
                  <span className="font-semibold text-green-600">
                    {useSettingsStore.getState().formatCurrency(2500)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">{t('dashboard.expenses')}</span>
                  <span className="font-semibold text-red-600">
                    {useSettingsStore.getState().formatCurrency(1800)}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-sm font-medium">{t('dashboard.totalBalance')}</span>
                  <span className="font-bold text-green-600">
                    {useSettingsStore.getState().formatCurrency(700)}
                  </span>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              This is how your financial data will appear with the current settings.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            {t('settings.about')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">{t('settings.version')}</span>
              <Badge variant="outline">1.0.0</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Languages Supported</span>
              <Badge variant="outline">{SUPPORTED_LANGUAGES.length}</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Currencies Supported</span>
              <Badge variant="outline">{SUPPORTED_CURRENCIES.length}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
