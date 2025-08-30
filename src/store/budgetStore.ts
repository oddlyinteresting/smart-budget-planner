import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Transaction {
  id: string
  amount: number
  description: string
  category: string
  type: 'income' | 'expense'
  date: Date
  createdAt: Date
}

export interface BudgetCategory {
  id: string
  name: string
  limit: number
  spent: number
  color: string
}

export interface Goal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline: Date
  category?: string
}

interface BudgetState {
  transactions: Transaction[]
  categories: BudgetCategory[]
  goals: Goal[]

  // Actions
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void
  deleteTransaction: (id: string) => void
  updateTransaction: (id: string, updates: Partial<Transaction>) => void

  addCategory: (category: Omit<BudgetCategory, 'id' | 'spent'>) => void
  updateCategory: (id: string, updates: Partial<BudgetCategory>) => void
  deleteCategory: (id: string) => void

  addGoal: (goal: Omit<Goal, 'id' | 'currentAmount'>) => void
  updateGoal: (id: string, updates: Partial<Goal>) => void
  deleteGoal: (id: string) => void

  // Computed values
  getTotalIncome: () => number
  getTotalExpenses: () => number
  getBalance: () => number
  getCategorySpending: (categoryName: string) => number
  getRecentTransactions: (limit: number) => Transaction[]
  getMonthlySpending: () => { month: string; amount: number }[]
}

const defaultCategories: BudgetCategory[] = [
  { id: '1', name: 'Food & Dining', limit: 500, spent: 0, color: '#ef4444' },
  { id: '2', name: 'Transportation', limit: 300, spent: 0, color: '#3b82f6' },
  { id: '3', name: 'Shopping', limit: 200, spent: 0, color: '#8b5cf6' },
  { id: '4', name: 'Entertainment', limit: 150, spent: 0, color: '#06d6a0' },
  { id: '5', name: 'Bills & Utilities', limit: 800, spent: 0, color: '#f59e0b' },
  { id: '6', name: 'Healthcare', limit: 200, spent: 0, color: '#ec4899' },
  { id: '7', name: 'Other', limit: 100, spent: 0, color: '#6b7280' },
]

export const useBudgetStore = create<BudgetState>()(
  persist(
    (set, get) => ({
      transactions: [],
      categories: defaultCategories,
      goals: [],

      addTransaction: (transaction) => {
        const newTransaction: Transaction = {
          ...transaction,
          id: Date.now().toString(),
          createdAt: new Date(),
        }

        set((state) => {
          const updatedCategories = state.categories.map(cat => {
            if (cat.name === transaction.category && transaction.type === 'expense') {
              return { ...cat, spent: cat.spent + transaction.amount }
            }
            return cat
          })

          return {
            transactions: [newTransaction, ...state.transactions],
            categories: updatedCategories,
          }
        })
      },

      deleteTransaction: (id) => {
        const transaction = get().transactions.find(t => t.id === id)
        if (!transaction) return

        set((state) => {
          const updatedCategories = state.categories.map(cat => {
            if (cat.name === transaction.category && transaction.type === 'expense') {
              return { ...cat, spent: Math.max(0, cat.spent - transaction.amount) }
            }
            return cat
          })

          return {
            transactions: state.transactions.filter(t => t.id !== id),
            categories: updatedCategories,
          }
        })
      },

      updateTransaction: (id, updates) => {
        set((state) => ({
          transactions: state.transactions.map(t =>
            t.id === id ? { ...t, ...updates } : t
          ),
        }))
      },

      addCategory: (category) => {
        set((state) => ({
          categories: [...state.categories, {
            ...category,
            id: Date.now().toString(),
            spent: 0,
          }],
        }))
      },

      updateCategory: (id, updates) => {
        set((state) => ({
          categories: state.categories.map(c =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }))
      },

      deleteCategory: (id) => {
        set((state) => ({
          categories: state.categories.filter(c => c.id !== id),
        }))
      },

      addGoal: (goal) => {
        set((state) => ({
          goals: [...state.goals, {
            ...goal,
            id: Date.now().toString(),
            currentAmount: 0,
          }],
        }))
      },

      updateGoal: (id, updates) => {
        set((state) => ({
          goals: state.goals.map(g =>
            g.id === id ? { ...g, ...updates } : g
          ),
        }))
      },

      deleteGoal: (id) => {
        set((state) => ({
          goals: state.goals.filter(g => g.id !== id),
        }))
      },

      getTotalIncome: () => {
        return get().transactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0)
      },

      getTotalExpenses: () => {
        return get().transactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0)
      },

      getBalance: () => {
        return get().getTotalIncome() - get().getTotalExpenses()
      },

      getCategorySpending: (categoryName) => {
        return get().transactions
          .filter(t => t.category === categoryName && t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0)
      },

      getRecentTransactions: (limit) => {
        return get().transactions
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, limit)
      },

      getMonthlySpending: () => {
        const transactions = get().transactions.filter(t => t.type === 'expense')
        const monthlyData: { [key: string]: number } = {}

        for (const transaction of transactions) {
          const month = new Date(transaction.date).toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric'
          })
          monthlyData[month] = (monthlyData[month] || 0) + transaction.amount
        }

        return Object.entries(monthlyData).map(([month, amount]) => ({
          month,
          amount,
        }))
      },
    }),
    {
      name: 'budget-storage',
    }
  )
)
