import { useState } from 'react'
import { useBudgetStore } from '@/store/budgetStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  Plus,
  Target,
  Calendar,
  DollarSign,
  Edit3,
  Trash2,
  TrendingUp,
  PiggyBank,
  Home,
  Car,
  Plane,
  GraduationCap,
  Heart,
  Briefcase,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { toast } from 'sonner'

const goalSchema = z.object({
  name: z.string().min(1, 'Goal name is required'),
  targetAmount: z.string().min(1, 'Target amount is required').transform(val => {
    const num = Number.parseFloat(val)
    if (Number.isNaN(num) || num <= 0) {
      throw new Error('Target amount must be a positive number')
    }
    return num
  }),
  deadline: z.string().min(1, 'Deadline is required'),
  category: z.string().optional(),
})

type GoalForm = z.infer<typeof goalSchema>

const goalCategories = [
  { name: 'Emergency Fund', icon: AlertTriangle, color: '#ef4444' },
  { name: 'Vacation', icon: Plane, color: '#3b82f6' },
  { name: 'House Down Payment', icon: Home, color: '#22c55e' },
  { name: 'Car Purchase', icon: Car, color: '#f59e0b' },
  { name: 'Education', icon: GraduationCap, color: '#8b5cf6' },
  { name: 'Wedding', icon: Heart, color: '#ec4899' },
  { name: 'Retirement', icon: Briefcase, color: '#6b7280' },
  { name: 'General Savings', icon: PiggyBank, color: '#06d6a0' },
]

export function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal, getBalance } = useBudgetStore()
  const [editingGoal, setEditingGoal] = useState<string | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [addAmount, setAddAmount] = useState('')

  const currentBalance = getBalance()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getDaysUntilDeadline = (deadline: Date) => {
    const today = new Date()
    const deadlineDate = new Date(deadline)
    const timeDiff = deadlineDate.getTime() - today.getTime()
    return Math.ceil(timeDiff / (1000 * 3600 * 24))
  }

  const getGoalCategoryInfo = (categoryName?: string) => {
    return goalCategories.find(cat => cat.name === categoryName) || goalCategories[7] // Default to General Savings
  }

  // Form for adding new goal
  const addForm = useForm<GoalForm>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      name: '',
      targetAmount: '',
      deadline: '',
      category: goalCategories[0].name,
    },
  })

  // Form for editing goal
  const editForm = useForm<GoalForm>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      name: '',
      targetAmount: '',
      deadline: '',
      category: goalCategories[0].name,
    },
  })

  const onAddGoal = (data: GoalForm) => {
    try {
      addGoal({
        name: data.name,
        targetAmount: data.targetAmount,
        deadline: new Date(data.deadline),
        category: data.category,
      })
      toast.success('Goal added successfully!')
      addForm.reset()
      setIsAddDialogOpen(false)
    } catch (error) {
      toast.error('Failed to add goal. Please try again.')
    }
  }

  const onEditGoal = (data: GoalForm) => {
    if (!editingGoal) return

    try {
      updateGoal(editingGoal, {
        name: data.name,
        targetAmount: data.targetAmount,
        deadline: new Date(data.deadline),
        category: data.category,
      })
      toast.success('Goal updated successfully!')
      editForm.reset()
      setIsEditDialogOpen(false)
      setEditingGoal(null)
    } catch (error) {
      toast.error('Failed to update goal. Please try again.')
    }
  }

  const handleEditGoal = (goalId: string) => {
    const goal = goals.find(g => g.id === goalId)
    if (!goal) return

    setEditingGoal(goalId)
    editForm.setValue('name', goal.name)
    editForm.setValue('targetAmount', goal.targetAmount.toString())
    editForm.setValue('deadline', new Date(goal.deadline).toISOString().split('T')[0])
    editForm.setValue('category', goal.category)
    setIsEditDialogOpen(true)
  }

  const handleDeleteGoal = (goalId: string) => {
    deleteGoal(goalId)
    toast.success('Goal deleted successfully!')
  }

  const handleAddToGoal = (goalId: string) => {
    const amount = Number.parseFloat(addAmount)
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    const goal = goals.find(g => g.id === goalId)
    if (!goal) return

    updateGoal(goalId, {
      currentAmount: goal.currentAmount + amount
    })

    setAddAmount('')
    toast.success(`Added ${formatCurrency(amount)} to ${goal.name}!`)
  }

  const getSortedGoals = () => {
    return goals.sort((a, b) => {
      // Sort by completion percentage (lowest first), then by deadline
      const aPercentage = (a.currentAmount / a.targetAmount) * 100
      const bPercentage = (b.currentAmount / b.targetAmount) * 100

      if (aPercentage !== bPercentage) {
        return aPercentage - bPercentage
      }

      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    })
  }

  const totalGoalsValue = goals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  const totalSavedTowardsGoals = goals.reduce((sum, goal) => sum + goal.currentAmount, 0)
  const completedGoals = goals.filter(goal => goal.currentAmount >= goal.targetAmount).length

  return (
    <div className="container px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Financial Goals</h1>
          <p className="text-muted-foreground">Track your savings targets</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full" size="icon">
              <Plus className="h-5 w-5" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Goal</DialogTitle>
              <DialogDescription>
                Set a new financial goal to work towards.
              </DialogDescription>
            </DialogHeader>
            <Form {...addForm}>
              <form onSubmit={addForm.handleSubmit(onAddGoal)} className="space-y-4">
                <FormField
                  control={addForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Goal Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Emergency Fund" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={addForm.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {goalCategories.map(category => {
                            const Icon = category.icon
                            return (
                              <SelectItem key={category.name} value={category.name}>
                                <div className="flex items-center gap-2">
                                  <Icon className="h-4 w-4" style={{ color: category.color }} />
                                  {category.name}
                                </div>
                              </SelectItem>
                            )
                          })}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={addForm.control}
                  name="targetAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Amount</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                            $
                          </span>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            className="pl-8"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={addForm.control}
                  name="deadline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit">Add Goal</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goals Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Goals</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalGoalsValue)}</div>
            <p className="text-xs text-muted-foreground">{goals.length} active goals</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Saved</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalSavedTowardsGoals)}</div>
            <p className="text-xs text-muted-foreground">
              {totalGoalsValue > 0 ? `${Math.round((totalSavedTowardsGoals / totalGoalsValue) * 100)}% of total` : 'No goals set'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedGoals}</div>
            <p className="text-xs text-muted-foreground">
              {goals.length > 0 ? `${Math.round((completedGoals / goals.length) * 100)}% success rate` : 'Start your first goal'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Current Balance Info */}
      {currentBalance > 0 && (
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <DollarSign className="h-5 w-5 text-green-600" />
              <p className="text-sm">
                You have <span className="font-bold">{formatCurrency(currentBalance)}</span> available to allocate towards your goals.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Goals List */}
      <div className="space-y-4">
        {getSortedGoals().length === 0 ? (
          <Card>
            <CardContent className="pt-8 pb-8">
              <div className="text-center text-muted-foreground">
                <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No financial goals yet</p>
                <p className="text-sm">Set your first goal to start saving with purpose</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          getSortedGoals().map(goal => {
            const percentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
            const isCompleted = goal.currentAmount >= goal.targetAmount
            const daysUntilDeadline = getDaysUntilDeadline(goal.deadline)
            const isOverdue = daysUntilDeadline < 0
            const categoryInfo = getGoalCategoryInfo(goal.category)
            const Icon = categoryInfo.icon

            return (
              <Card key={goal.id} className={isCompleted ? 'border-green-200 bg-green-50/50' : isOverdue ? 'border-red-200 bg-red-50/50' : ''}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg" style={{ backgroundColor: `${categoryInfo.color}20` }}>
                        <Icon className="h-5 w-5" style={{ color: categoryInfo.color }} />
                      </div>
                      <div>
                        <h3 className="font-semibold flex items-center gap-2">
                          {goal.name}
                          {isCompleted && <CheckCircle className="h-4 w-4 text-green-600" />}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Due: {formatDate(goal.deadline)} {isOverdue && !isCompleted && (
                            <span className="text-red-600 font-medium">({Math.abs(daysUntilDeadline)} days overdue)</span>
                          )}
                          {!isOverdue && !isCompleted && (
                            <span>({daysUntilDeadline} days left)</span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isCompleted && (
                        <Badge className="bg-green-100 text-green-800 border-green-200">
                          Completed!
                        </Badge>
                      )}
                      {isOverdue && !isCompleted && (
                        <Badge variant="destructive">
                          Overdue
                        </Badge>
                      )}

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditGoal(goal.id)}
                        className="h-8 w-8"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Goal</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{goal.name}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteGoal(goal.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Progress
                      value={percentage}
                      className={`h-3 ${isCompleted ? 'bg-green-100' : ''}`}
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{Math.round(percentage)}% complete</span>
                      <span className={isCompleted ? 'text-green-600 font-medium' : ''}>
                        {isCompleted
                          ? 'Goal achieved!'
                          : `${formatCurrency(goal.targetAmount - goal.currentAmount)} remaining`
                        }
                      </span>
                    </div>

                    {!isCompleted && (
                      <div className="flex gap-2 pt-2">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Amount to add"
                          value={addAmount}
                          onChange={(e) => setAddAmount(e.target.value)}
                          className="flex-1"
                        />
                        <Button
                          onClick={() => handleAddToGoal(goal.id)}
                          disabled={!addAmount || Number.parseFloat(addAmount) <= 0}
                        >
                          Add
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Edit Goal Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Goal</DialogTitle>
            <DialogDescription>
              Update your goal details and target.
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditGoal)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Goal Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Emergency Fund" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {goalCategories.map(category => {
                          const Icon = category.icon
                          return (
                            <SelectItem key={category.name} value={category.name}>
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" style={{ color: category.color }} />
                                {category.name}
                              </div>
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="targetAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                          $
                        </span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          className="pl-8"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="deadline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="submit">Update Goal</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
