import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Home,
  CreditCard,
  PieChart,
  Target,
  Plus,
  TrendingUp,
  Settings
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'

interface LayoutProps {
  children: ReactNode
}

const navItems = [
  { path: '/', icon: Home, labelKey: 'navigation.dashboard' },
  { path: '/transactions', icon: CreditCard, labelKey: 'navigation.transactions' },
  { path: '/budget', icon: PieChart, labelKey: 'navigation.budget' },
  { path: '/analytics', icon: TrendingUp, labelKey: 'navigation.analytics' },
  { path: '/goals', icon: Target, labelKey: 'navigation.goals' },
]

export function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4">
          <Link to="/" className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">$</span>
            </div>
            <h1 className="font-semibold">{t('app.name')}</h1>
          </Link>

          <div className="flex items-center gap-2">
            {/* Settings Button */}
            <Link to="/settings">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Settings className="h-4 w-4" />
              </Button>
            </Link>

            {/* Quick Add Button */}
            <Link to="/add-transaction">
              <Button className="rounded-full h-10 w-10" size="icon">
                <Plus className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20 min-h-[calc(100vh-3.5rem)]">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="grid grid-cols-5 gap-1 px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path

            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center justify-center space-y-1 rounded-lg p-2 text-xs transition-colors min-h-[4rem]",
                  isActive
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
              >
                <Icon className={cn("h-5 w-5", isActive && "text-primary")} />
                <span className={cn("font-medium", isActive && "text-primary")}>
                  {t(item.labelKey)}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
