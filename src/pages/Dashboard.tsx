import { Link } from 'react-router-dom'
import { useBudgetStore } from '@/store/budgetStore'
import { useSettingsStore } from '@/store/settingsStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  AlertTriangle,
  Plus,
  ArrowRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'

export function Dashboard() {
  const { t } = useTranslation()
  const { formatCurrency } = useSettingsStore()
  const {
    getTotalIncome,
    getTotalExpenses,
    getBalance,
    getRecentTransactions,
    categories
  } = useBudgetStore()

  const totalIncome = getTotalIncome()
  const totalExpenses = getTotalExpenses()
  const balance = getBalance()
  const recentTransactions = getRecentTransactions(5)

  // Calculate alerts for overspending
  const overspentCategories = categories.filter(cat => cat.spent > cat.limit)
  const nearLimitCategories = categories.filter(cat =>
    cat.spent > cat.limit * 0.8 && cat.spent <= cat.limit
  )

  return (
    <div className="container px-4 py-6 space-y-6">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">{t('dashboard.welcome')}</h2>
        <p className="text-muted-foreground">{t('dashboard.overview')}</p>
      </div>

      {/* Balance Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.totalBalance')}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(balance)}
            </div>
            <p className="text-xs text-muted-foreground">
              {balance >= 0 ? t('dashboard.availableFunds') : t('dashboard.overBudget')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.income')}</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalIncome)}
            </div>
            <p className="text-xs text-muted-foreground">{t('dashboard.thisMonth')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.expenses')}</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalExpenses)}
            </div>
            <p className="text-xs text-muted-foreground">{t('dashboard.thisMonth')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {(overspentCategories.length > 0 || nearLimitCategories.length > 0) && (
        <Card className="border-yellow-200 bg-yellow-50/50 dark:border-yellow-800 dark:bg-yellow-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
              <AlertTriangle className="h-5 w-5" />
              {t('dashboard.budgetAlerts')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {overspentCategories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between text-sm">
                <span className="text-red-600 dark:text-red-400">
                  {t('dashboard.overBudgetBy', {
                    category: cat.name,
                    amount: formatCurrency(cat.spent - cat.limit)
                  })}
                </span>
                <Badge variant="destructive">Over Budget</Badge>
              </div>
            ))}
            {nearLimitCategories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between text-sm">
                <span className="text-yellow-700 dark:text-yellow-300">
                  {t('dashboard.nearLimit', {
                    category: cat.name,
                    percentage: Math.round((cat.spent / cat.limit) * 100)
                  })}
                </span>
                <Badge variant="secondary">{t('dashboard.nearLimitBadge')}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.quickActions')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <Link to="/add-transaction">
              <Button className="w-full h-16 flex flex-col items-center gap-2">
                <Plus className="h-6 w-6" />
                {t('dashboard.addTransaction')}
              </Button>
            </Link>
            <Link to="/budget">
              <Button variant="outline" className="w-full h-16 flex flex-col items-center gap-2">
                <CreditCard className="h-6 w-6" />
                {t('dashboard.viewBudget')}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Budget Categories Overview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t('dashboard.budgetCategories')}</CardTitle>
          <Link to="/budget">
            <Button variant="ghost" size="sm" className="flex items-center gap-1">
              {t('dashboard.viewAll')} <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-4">
          {categories.slice(0, 4).map(category => {
            const percentage = category.limit > 0 ? (category.spent / category.limit) * 100 : 0
            const isOverBudget = category.spent > category.limit

            return (
              <div key={category.id} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{category.name}</span>
                  <span className={isOverBudget ? 'text-red-600' : ''}>
                    {formatCurrency(category.spent)} / {formatCurrency(category.limit)}
                  </span>
                </div>
                <Progress
                  value={Math.min(percentage, 100)}
                  className="h-2"
                  style={{
                    backgroundColor: isOverBudget ? '#fee2e2' : undefined
                  }}
                />
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t('dashboard.recentTransactions')}</CardTitle>
          <Link to="/transactions">
            <Button variant="ghost" size="sm" className="flex items-center gap-1">
              {t('dashboard.viewAll')} <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentTransactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t('dashboard.noTransactions')}</p>
              <p className="text-sm">{t('dashboard.addFirstTransaction')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map(transaction => (
                <div key={transaction.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      transaction.type === 'income' ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400' : 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400'
                    }`}>
                      {transaction.type === 'income' ? (
                        <TrendingUp className="h-5 w-5" />
                      ) : (
                        <TrendingDown className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {transaction.category} • {new Date(transaction.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className={`font-semibold ${
                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
