import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ThemeProvider } from '@/components/ThemeProvider'
import { Layout } from '@/components/Layout'
import { Dashboard } from '@/pages/Dashboard'
import { AddTransaction } from '@/pages/AddTransaction'
import { Transactions } from '@/pages/Transactions'
import { Budget } from '@/pages/Budget'
import { Analytics } from '@/pages/Analytics'
import { Goals } from '@/pages/Goals'
import { Settings } from '@/pages/Settings'
import '@/i18n' // Initialize i18n

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="smart-budget-theme">
      <Router>
        <div className="min-h-screen bg-background font-sans antialiased">
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/add-transaction" element={<AddTransaction />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/budget" element={<Budget />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/goals" element={<Goals />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
          <Toaster position="top-center" richColors />
        </div>
      </Router>
    </ThemeProvider>
  )
}

export default App
