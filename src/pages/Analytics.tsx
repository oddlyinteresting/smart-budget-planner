import { useMemo } from 'react'
import { useBudgetStore } from '@/store/budgetStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  PieChart as PieChartIcon,
  BarChart3,
  Calendar,
  Target,
  AlertTriangle,
  DollarSign
} from 'lucide-react'

export function Analytics() {
  const { transactions, categories, getTotalIncome, getTotalExpenses, getBalance } = useBudgetStore()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  // Spending by Category Data
  const categorySpendingData = useMemo(() => {
    const categorySpending: { [key: string]: number } = {}

    for (const transaction of transactions.filter(t => t.type === 'expense')) {
      categorySpending[transaction.category] = (categorySpending[transaction.category] || 0) + transaction.amount
    }

    return Object.entries(categorySpending)
      .map(([category, amount]) => {
        const categoryInfo = categories.find(c => c.name === category)
        return {
          category,
          amount,
          color: categoryInfo?.color || '#6b7280',
          percentage: 0 // Will calculate after sorting
        }
      })
      .sort((a, b) => b.amount - a.amount)
      .map((item, index, array) => {
        const totalSpending = array.reduce((sum, cat) => sum + cat.amount, 0)
        return {
          ...item,
          percentage: totalSpending > 0 ? Math.round((item.amount / totalSpending) * 100) : 0
        }
      })
  }, [transactions, categories])

  // Monthly Trends Data
  const monthlyTrendsData = useMemo(() => {
    const monthlyData: { [key: string]: { income: number; expenses: number; month: string } } = {}

    for (const transaction of transactions) {
      const monthKey = new Date(transaction.date).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
      })

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { month: monthKey, income: 0, expenses: 0 }
      }

      if (transaction.type === 'income') {
        monthlyData[monthKey].income += transaction.amount
      } else {
        monthlyData[monthKey].expenses += transaction.amount
      }
    }

    return Object.values(monthlyData)
      .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())
      .slice(-6) // Last 6 months
  }, [transactions])

  // Weekly Spending Data
  const weeklySpendingData = useMemo(() => {
    const weeklyData: { [key: string]: number } = {}
    const now = new Date()

    // Get last 4 weeks
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - (i * 7 + now.getDay()))
      weekStart.setHours(0, 0, 0, 0)

      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekStart.getDate() + 6)
      weekEnd.setHours(23, 59, 59, 999)

      const weekKey = `Week ${4 - i}`
      weeklyData[weekKey] = 0

      for (const transaction of transactions.filter(t => t.type === 'expense')) {
        const transactionDate = new Date(transaction.date)
        if (transactionDate >= weekStart && transactionDate <= weekEnd) {
          weeklyData[weekKey] += transaction.amount
        }
      }
    }

    return Object.entries(weeklyData).map(([week, amount]) => ({
      week,
      amount
    }))
  }, [transactions])

  // Budget Performance Data
  const budgetPerformanceData = useMemo(() => {
    return categories.map(category => ({
      category: category.name,
      budget: category.limit,
      spent: category.spent,
      remaining: Math.max(0, category.limit - category.spent),
      overBudget: Math.max(0, category.spent - category.limit),
      color: category.color
    }))
  }, [categories])

  // Key Statistics
  const stats = useMemo(() => {
    const totalIncome = getTotalIncome()
    const totalExpenses = getTotalExpenses()
    const balance = getBalance()
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0

    const avgTransaction = transactions.length > 0
      ? transactions.reduce((sum, t) => sum + t.amount, 0) / transactions.length
      : 0

    const largestExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((max, t) => Math.max(max, t.amount), 0)

    const topCategory = categorySpendingData[0]

    return {
      totalIncome,
      totalExpenses,
      balance,
      savingsRate,
      avgTransaction,
      largestExpense,
      topCategory,
      transactionCount: transactions.length
    }
  }, [transactions, getTotalIncome, getTotalExpenses, getBalance, categorySpendingData])

  const CustomTooltip = ({ active, payload, label }: { active?: boolean, payload?: Array<{ name: string, value: number, color: string }>, label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry) => (
            <p key={entry.name} style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="container px-4 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Insights into your spending patterns</p>
      </div>

      {/* Key Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Savings Rate</p>
                <p className={`text-2xl font-bold ${stats.savingsRate >= 20 ? 'text-green-600' : stats.savingsRate >= 10 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {stats.savingsRate.toFixed(1)}%
                </p>
              </div>
              <Target className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Transaction</p>
                <p className="text-2xl font-bold">{formatCurrency(stats.avgTransaction)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Largest Expense</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.largestExpense)}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Transactions</p>
                <p className="text-2xl font-bold">{stats.transactionCount}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Category Alert */}
      {stats.topCategory && (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stats.topCategory.color }} />
              <p className="text-sm">
                <span className="font-medium">{stats.topCategory.category}</span> is your top spending category at{' '}
                <span className="font-bold">{formatCurrency(stats.topCategory.amount)}</span> ({stats.topCategory.percentage}% of expenses)
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Spending by Category Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5" />
              Spending by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categorySpendingData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categorySpendingData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="amount"
                      label={({ percentage }) => `${percentage}%`}
                    >
                      {categorySpendingData.map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {categorySpendingData.slice(0, 6).map((item) => (
                    <div key={item.category} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="truncate">{item.category}</span>
                      <span className="font-medium ml-auto">{formatCurrency(item.amount)}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <PieChartIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No expense data yet</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Income vs Expenses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Monthly Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyTrendsData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyTrendsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `$${value}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="income" fill="#22c55e" name="Income" />
                  <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No transaction data yet</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weekly Spending Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Weekly Spending
            </CardTitle>
          </CardHeader>
          <CardContent>
            {weeklySpendingData.some(w => w.amount > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weeklySpendingData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis tickFormatter={(value) => `$${value}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No weekly data yet</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Budget Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Budget Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {budgetPerformanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={budgetPerformanceData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={(value) => `$${value}`} />
                  <YAxis type="category" dataKey="category" width={80} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="budget" fill="#e5e7eb" name="Budget" />
                  <Bar dataKey="spent" fill="#ef4444" name="Spent" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Target className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No budget categories yet</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>💡 Smart Insights</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {stats.savingsRate < 10 && stats.totalIncome > 0 && (
            <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">Low Savings Rate</p>
                <p className="text-sm text-red-700">
                  Your savings rate is {stats.savingsRate.toFixed(1)}%. Consider reducing expenses or increasing income to reach the recommended 20%.
                </p>
              </div>
            </div>
          )}

          {stats.topCategory && stats.topCategory.percentage > 40 && (
            <div className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-800">Category Concentration</p>
                <p className="text-sm text-yellow-700">
                  {stats.topCategory.category} represents {stats.topCategory.percentage}% of your spending. Consider diversifying your expenses.
                </p>
              </div>
            </div>
          )}

          {stats.savingsRate >= 20 && (
            <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium text-green-800">Great Savings Rate!</p>
                <p className="text-sm text-green-700">
                  You're saving {stats.savingsRate.toFixed(1)}% of your income. Keep up the excellent financial habits!
                </p>
              </div>
            </div>
          )}

          {stats.transactionCount < 5 && (
            <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <BarChart3 className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-blue-800">Getting Started</p>
                <p className="text-sm text-blue-700">
                  Add more transactions to get better insights into your spending patterns and trends.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
