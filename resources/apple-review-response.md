# Apple App Review — Guideline 2.1 Response
## Pitaka - Personal Budget Tracker

---

## REPLY TO SEND IN APP STORE CONNECT

---

### 1. Screen Recording
A screen recording has been attached demonstrating the following flows:
- App launch and onboarding
- New account registration
- Login with email and password
- Dashboard overview with transactions
- Adding an expense transaction
- Adding an income transaction
- Budget planning screen
- Savings goal screen
- History screen showing monthly breakdown
- Receipt scanner feature
- Settings screen showing account deletion flow

---

### 2. App Purpose & Target Audience

Pitaka (Filipino for "wallet") is a personal budget tracking app designed
for individuals who want a simple, private way to manage their monthly
finances without needing a spreadsheet or internet connection.

**Target Audience:** Filipino individuals and families aged 18+ who want
to track their monthly income, expenses, and savings goals on their phone.

**Problem Solved:** Most people struggle to track their spending because
spreadsheets are complex and banking apps don't show a full budget picture.
Pitaka provides an intuitive mobile solution that works offline, requires
no bank account linking, and keeps all data private on the user's device.

**Value Provided:**
- Track income and expenses by category in seconds
- Set monthly budget plans and see actual vs planned spending
- Track savings goals with a visual progress bar
- View full month-by-month financial history
- Scan receipts with the camera to log transactions quickly

---

### 3. Setup Instructions & Demo Account

**Demo Account Credentials:**
- Email: demo@pitaka.app
- Password: Demo1234!

**Setup Steps:**
1. Open the app — the Login screen appears
2. Tap "Log In" using the demo credentials above
3. The Dashboard shows the monthly budget summary
4. Tap "Budget" tab → starting balance and planned amounts are pre-set
5. Tap "Transactions" tab → tap "+ Add" to log a new transaction
6. Fill in amount, description, date, select category → tap Save
7. Return to Dashboard — totals update automatically
8. Tap "History" tab → see month-by-month breakdown
9. Tap "Savings" tab → view savings goal progress
10. Tap "Scanner" tab → take a photo of a receipt → fill in details → save
11. Tap "Settings" tab → view profile, sign out, or delete account

**Account Deletion:**
Settings → "Delete Account" → confirm deletion
The account is permanently removed from Firebase Authentication.

---

### 4. External Services Used

| Service | Purpose |
|---|---|
| Firebase Authentication (Google) | User login, registration, password reset, account deletion |
| expo-secure-store (Expo/Meta) | Local encrypted storage for transactions and budget data on device |
| expo-camera (Expo) | Camera access for receipt scanning |
| expo-image-picker (Expo) | Photo library access for uploading receipt images |
| expo-apple-authentication (Expo) | Sign in with Apple |
| @react-native-google-signin (Google) | Sign in with Google |

**No payment processors, no AI services, no advertising networks,
no third-party analytics, no data brokers.**

All transaction data is stored exclusively on the user's device using
encrypted local storage. Firebase only stores authentication credentials
(email, display name). No financial data is ever sent to any server.

---

### 5. Regional Differences

The app functions consistently across all regions worldwide.
There are no region-specific features, content restrictions, or
availability differences. Currency display shows Philippine Peso (₱)
by default but the app functions as a general-purpose budget tracker
for any currency.

---

### 6. Regulated Industry

Pitaka is NOT a financial institution, bank, investment platform,
or money transfer service. It does not:
- Connect to any bank accounts
- Process real financial transactions
- Store credit card or banking information
- Provide financial advice or investment recommendations

Pitaka is a personal record-keeping tool — the digital equivalent
of writing expenses in a notebook. No special licenses or regulatory
credentials are required.

---

### 7. In-App Purchases

None. Pitaka is completely free with no in-app purchases,
subscriptions, premium features, or paid upgrades.
All features are available to all users at no cost.

---

## NOTES FIELD — SHORT VERSION FOR APP STORE CONNECT

Paste this in App Store Connect → App Review Information → Notes:

```
DEMO ACCOUNT: demo@pitaka.app / Demo1234!

Pitaka is a free personal budget tracker for managing monthly income,
expenses, and savings. No bank linking, no payments, no ads.

HOW TO TEST:
1. Log in with demo credentials above
2. Dashboard shows monthly summary (income vs expenses)
3. Transactions tab: tap "+ Add" to log a transaction
4. Budget tab: set planned amounts per category
5. History tab: view past monthly budgets
6. Savings tab: set and track a savings goal
7. Scanner tab: photograph a receipt and log it
8. Settings tab: sign out or delete account

EXTERNAL SERVICES:
- Firebase Auth (login/register/delete account)
- expo-secure-store (local encrypted data storage)
- expo-camera & expo-image-picker (receipt scanning)
- Sign in with Apple & Google

NO in-app purchases. NO payments. NO ads. NO analytics.
All budget data stored locally on device only.
App works in all regions. Currency shows ₱ but is universal.
Not a financial institution — no regulatory credentials needed.
Account deletion available in Settings → Delete Account.
```
