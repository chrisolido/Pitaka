# Pitaka 💰
A personal mobile budget tracker built with React Native and Expo.

---

## What is Pitaka?

Pitaka (Filipino for "wallet") is a mobile budgeting app that helps you track your income, expenses, and savings — all from your phone. It works like a smart version of your monthly budget spreadsheet, automatically updating your summary every time you log a transaction.

---

## How the App Works

### The 4 Screens

#### 1. 📊 Dashboard
Your financial overview for the month.

- Shows your **Start Balance**, **End Balance**, and **Saved This Month**
- Displays **Total Income** vs **Total Expenses**
- Shows a **category breakdown table** (Planned vs Actual vs Difference)
- Rows highlighted in orange mean you've gone **over budget** for that category
- Pull down to refresh the data

**Logic:** The dashboard reads all your saved transactions, adds up income and subtracts expenses, then compares each category's actual spending against your planned budget.

---

#### 2. 💳 Transactions
Where you record every peso that comes in or goes out.

- Tap **+ Add** to log a new transaction
- Choose **Expense** (money out) or **Income** (money in)
- Fill in the amount, description, date, and category
- **Long press** any transaction to delete it
- Transactions show newest first

**Logic:** Every transaction is saved to your phone's secure storage. The Dashboard and Savings screens read from this same list to calculate all totals automatically.

---

#### 3. 📋 Budget
Where you set your spending plan for the month.

- Set your **Starting Balance** (how much money you have at the start of the month)
- Enter a **Planned amount** for each expense category
- Tap **Save Budget Plan** to store it

**Logic:** These planned amounts are what the Dashboard compares against your actual spending. If you spend more than planned in a category, the Difference column turns red.

---

#### 4. 🐷 Savings
Track your savings goal and progress.

- Set a **savings goal** for the month
- See how much you've already saved
- A **progress bar** shows how close you are to your goal
- Remaining amount updates automatically

**Logic:** Savings are tracked through your Transactions screen. Every transaction you log with the category **"Savings"** automatically counts toward your savings total here. You don't need to manually update this screen.

---

## How Data Flows Through the App

```
You set a Starting Balance + Planned amounts (Budget screen)
                    ↓
You log transactions throughout the month (Transactions screen)
                    ↓
Data is saved securely on your phone (expo-secure-store)
                    ↓
Dashboard reads everything and calculates:
  • End Balance = Starting Balance + Total Income - Total Expenses
  • Saved This Month = End Balance - Starting Balance
  • Diff per category = Planned - Actual
                    ↓
Savings screen reads all "Savings" category transactions
and shows progress toward your goal
```

---

## Setting Up for the First Time

1. Go to the **Budget** tab
2. Enter your **Starting Balance** (e.g. ₱180,000)
3. Enter your **Planned** amount for each category you want to track
4. Tap **Save Budget Plan**
5. Go to **Transactions** and start logging your income and expenses
6. Check the **Dashboard** to see your summary update in real time

---

## How to Add a Savings Transaction

1. Go to **Transactions**
2. Tap **+ Add**
3. Set type to **Expense** (savings is money you're setting aside)
4. Enter the amount (e.g. ₱40,000)
5. Description: "Monthly Savings"
6. Category: **Savings**
7. Tap **Save**

This will automatically update your Savings screen progress bar.

---

## Tech Stack

| Technology | What it does |
|---|---|
| React Native | Builds the mobile app for iOS and Android |
| Expo | Makes it easy to run and test without Xcode/Android Studio |
| expo-secure-store | Saves all your data securely on your phone |
| React Navigation | Handles switching between the 4 screens |
| React Native Paper | Provides clean UI components |

---

## Project Structure

```
Pitaka/
├── App.js                        → Main entry point, sets up bottom tab navigation
├── app.json                      → Expo configuration
├── src/
│   ├── constants/
│   │   └── categories.js         → All category names and app color theme
│   ├── screens/
│   │   ├── DashboardScreen.js    → Summary overview screen
│   │   ├── TransactionsScreen.js → Add and view transactions
│   │   ├── BudgetScreen.js       → Set planned budget amounts
│   │   └── SavingsScreen.js      → Savings goal tracker
│   └── storage/
│       └── storage.js            → All read/write functions for phone storage
```

---

## Running the App

### Prerequisites
- Node.js v16+
- Expo Go app installed on your iPhone or Android phone

### Steps
```bash
# Navigate to the project
cd Pitaka

# Install dependencies
npm install

# Start the development server
npx expo start --tunnel

# Scan the QR code with Expo Go on your phone
```

---

## Key Concepts for Learning

**Components** — Each screen is a React component, a function that returns what gets displayed on screen.

**State** — Variables that the screen watches. When state changes, the screen re-renders automatically. Example: when you add a transaction, the transactions list state updates and the screen shows the new entry.

**useEffect / useFocusEffect** — Runs code at specific times, like when a screen loads or comes back into focus. Used here to reload data every time you navigate to a screen.

**AsyncStorage / SecureStore** — Like localStorage in a browser but for mobile. Saves data as key-value pairs so it persists even when you close the app.

**Navigation** — React Navigation manages moving between screens. The bottom tab bar is a `createBottomTabNavigator` that holds all 4 screens.

---

*Built with ❤️ for personal finance tracking.*
