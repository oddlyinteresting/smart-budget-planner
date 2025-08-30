# 💰 Smart Budget Planner

A comprehensive, international budget planning application built with modern web technologies. Track your finances, set goals, and gain insights into your spending patterns with support for multiple languages and currencies.

![Smart Budget Planner](https://img.shields.io/badge/Status-Production%20Ready-green)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue)
![React](https://img.shields.io/badge/React-18.3-blue)
![Mobile](https://img.shields.io/badge/Mobile-Responsive-green)

## ✨ Features

### 💰 Core Budget Management
- **Real-time Balance Tracking** - Monitor your financial health instantly
- **Smart Budget Categories** - Organize spending with customizable limits and alerts
- **Transaction Management** - Add, edit, filter, and delete income/expense records
- **Budget Alerts** - Get notified when approaching or exceeding spending limits
- **Goal Setting** - Set and track financial goals with progress visualization

### 📊 Advanced Analytics
- **Interactive Charts** - Beautiful pie, bar, and line charts using Recharts
- **Spending Insights** - AI-powered recommendations based on your habits
- **Monthly Trends** - Track income vs expenses over time
- **Category Breakdown** - Detailed analysis of spending by category
- **Savings Rate Calculation** - Monitor your financial progress

### 🌍 International & Accessibility
- **10 Languages Supported**:
  - 🇺🇸 English
  - 🇪🇸 Español (Spanish)
  - 🇫🇷 Français (French)
  - 🇩🇪 Deutsch (German)
  - 🇮🇹 Italiano (Italian)
  - 🇵🇹 Português (Portuguese)
  - 🇨🇳 中文 (Chinese)
  - 🇯🇵 日本語 (Japanese)
  - 🇰🇷 한국어 (Korean)
  - 🇮🇳 हिन्दी (Hindi)

- **10 Currencies Supported**:
  - USD (US Dollar), EUR (Euro), GBP (British Pound)
  - JPY (Japanese Yen), CNY (Chinese Yuan), INR (Indian Rupee)
  - CAD (Canadian Dollar), AUD (Australian Dollar)
  - CHF (Swiss Franc), KRW (South Korean Won)

### 🎨 User Experience
- **Dark/Light Mode** - Automatic system preference detection with manual override
- **Mobile-First Design** - Perfect experience on phones, tablets, and desktops
- **Offline Support** - Data persisted locally with localStorage
- **Intuitive Navigation** - Bottom tab navigation optimized for mobile
- **Real-time Updates** - Instant calculations and updates

## 🛠️ Tech Stack

- **Frontend**: React 18.3 with TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand with persistence
- **Charts**: Recharts for data visualization
- **Routing**: React Router v7
- **Internationalization**: react-i18next with browser language detection
- **Theme**: next-themes for dark/light mode
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite
- **Package Manager**: Bun
- **Linting**: Biome

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ or Bun
- Modern web browser

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/smart-budget-planner.git
cd smart-budget-planner
```

2. **Install dependencies**
```bash
# Using Bun (recommended)
bun install

# Or using npm
npm install
```

3. **Start the development server**
```bash
# Using Bun
bun run dev

# Or using npm
npm run dev
```

4. **Open your browser**
Navigate to `http://localhost:5173` to see the application running.

## 📱 Usage Guide

### Getting Started
1. **Add Your First Transaction** - Click the "+" button to record income or expenses
2. **Set Up Budget Categories** - Go to Budget tab to create spending limits
3. **Create Financial Goals** - Use the Goals tab to set savings targets
4. **Customize Settings** - Change language, currency, and theme in Settings

### Key Features
- **Dashboard**: Overview of your financial status with quick actions
- **Transactions**: Detailed transaction history with search and filtering
- **Budget**: Category management with spending limits and progress tracking
- **Analytics**: Visual insights into spending patterns and trends
- **Goals**: Financial goal setting with progress tracking
- **Settings**: Personalization options for language, currency, and theme

## 🎯 Advanced Features

### Smart Insights
The app provides intelligent recommendations based on your spending patterns:
- Low savings rate alerts
- Category concentration warnings
- Budget performance analysis
- Spending trend identification

### Data Management
- **Local Storage**: All data is stored locally in your browser
- **Export Ready**: Data structure designed for easy export functionality
- **Privacy First**: No data is sent to external servers

## 🏗️ Project Structure

```
smart-budget-planner/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # shadcn/ui components
│   │   ├── Layout.tsx      # Main app layout
│   │   └── ThemeProvider.tsx
│   ├── pages/              # Application pages
│   │   ├── Dashboard.tsx
│   │   ├── Transactions.tsx
│   │   ├── Budget.tsx
│   │   ├── Analytics.tsx
│   │   ├── Goals.tsx
│   │   └── Settings.tsx
│   ├── store/              # State management
│   │   ├── budgetStore.ts  # Main budget state
│   │   └── settingsStore.ts # User preferences
│   ├── i18n/              # Internationalization
│   │   ├── index.ts       # i18n configuration
│   │   └── locales/       # Translation files
│   └── lib/               # Utilities
├── public/                # Static assets
└── docs/                 # Documentation
```

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Adding New Languages
1. Create a new translation file in `src/i18n/locales/[lang].json`
2. Add the language to `SUPPORTED_LANGUAGES` in `src/store/settingsStore.ts`
3. Update the README with the new language

### Adding New Currencies
1. Add currency info to `SUPPORTED_CURRENCIES` in `src/store/settingsStore.ts`
2. Test formatting with the new currency
3. Update documentation

## 📋 Roadmap

- [ ] PWA Support (Offline functionality, app installation)
- [ ] Data Export (CSV, PDF reports)
- [ ] Cloud Sync (Firebase/Supabase integration)
- [ ] Recurring Transactions
- [ ] Multiple Account Support
- [ ] Advanced Reporting
- [ ] Notification System
- [ ] Budget Templates

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the beautiful component library
- [Recharts](https://recharts.org/) for the amazing chart components
- [Lucide](https://lucide.dev/) for the icon set
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework

## 📊 Project Stats

- **Languages**: 10 supported languages
- **Currencies**: 10 supported currencies
- **Components**: 50+ reusable components
- **Pages**: 6 main application pages
- **Features**: Dark/Light mode, Mobile responsive, Offline support

---

**Built with ❤️ for better financial management**

[Live Demo](https://your-deploy-url.netlify.app) | [Report Bug](https://github.com/yourusername/smart-budget-planner/issues) | [Request Feature](https://github.com/yourusername/smart-budget-planner/issues)
