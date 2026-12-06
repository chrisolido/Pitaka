import * as SecureStore from 'expo-secure-store';

// ─── KEY HELPERS ────────────────────────────────────────────────────────────

// Returns current month key e.g. "2024-12"
export const getCurrentMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

// Format a month key to a readable label e.g. "2024-12" → "December 2024"
export const formatMonthLabel = (monthKey) => {
  const [year, month] = monthKey.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return date.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
};

const TRANSACTIONS_KEY = (monthKey) => `pitaka_transactions_${monthKey}`;
const BUDGET_KEY = (monthKey) => `pitaka_budget_${monthKey}`;
const MONTHS_INDEX_KEY = 'pitaka_months_index';
const SAVINGS_GOAL_KEY = 'pitaka_savings_goal';
const STARTING_BALANCE_KEY = (monthKey) => `pitaka_starting_balance_${monthKey}`;

// ─── CHUNK STORAGE (SecureStore has 2048 byte limit) ────────────────────────

const setItem = async (key, value) => {
  const str = JSON.stringify(value);
  const chunkSize = 1800;
  const chunks = Math.ceil(str.length / chunkSize);
  await SecureStore.setItemAsync(`${key}_chunks`, chunks.toString());
  for (let i = 0; i < chunks; i++) {
    await SecureStore.setItemAsync(`${key}_${i}`, str.slice(i * chunkSize, (i + 1) * chunkSize));
  }
};

const getItem = async (key) => {
  const chunksStr = await SecureStore.getItemAsync(`${key}_chunks`);
  if (!chunksStr) return null;
  const chunks = parseInt(chunksStr);
  let result = '';
  for (let i = 0; i < chunks; i++) {
    const chunk = await SecureStore.getItemAsync(`${key}_${i}`);
    if (chunk) result += chunk;
  }
  return result || null;
};

// ─── MONTHS INDEX ────────────────────────────────────────────────────────────
// Keeps track of all months that have data

export const getMonthsIndex = async () => {
  try {
    const data = await SecureStore.getItemAsync(MONTHS_INDEX_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

const addMonthToIndex = async (monthKey) => {
  const index = await getMonthsIndex();
  if (!index.includes(monthKey)) {
    const updated = [...index, monthKey].sort().reverse(); // newest first
    await SecureStore.setItemAsync(MONTHS_INDEX_KEY, JSON.stringify(updated));
  }
};

// ─── TRANSACTIONS ────────────────────────────────────────────────────────────

export const saveTransaction = async (transaction, monthKey = getCurrentMonthKey()) => {
  try {
    const existing = await getTransactions(monthKey);
    const updated = [...existing, { ...transaction, id: Date.now().toString(), monthKey }];
    await setItem(TRANSACTIONS_KEY(monthKey), updated);
    await addMonthToIndex(monthKey);
    return updated;
  } catch (e) {
    console.error('Error saving transaction', e);
  }
};

export const getTransactions = async (monthKey = getCurrentMonthKey()) => {
  try {
    const data = await getItem(TRANSACTIONS_KEY(monthKey));
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error getting transactions', e);
    return [];
  }
};

export const deleteTransaction = async (id, monthKey = getCurrentMonthKey()) => {
  try {
    const existing = await getTransactions(monthKey);
    const updated = existing.filter((t) => t.id !== id);
    await setItem(TRANSACTIONS_KEY(monthKey), updated);
    return updated;
  } catch (e) {
    console.error('Error deleting transaction', e);
  }
};

// ─── MONTHLY SUMMARY (for history screen) ───────────────────────────────────

export const getMonthlySummary = async (monthKey) => {
  const transactions = await getTransactions(monthKey);
  const budget = await getBudget(monthKey);
  const startingBalance = await getStartingBalance(monthKey);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const endBalance = startingBalance + totalIncome - totalExpenses;
  const saved = endBalance - startingBalance;

  return {
    monthKey,
    label: formatMonthLabel(monthKey),
    totalIncome,
    totalExpenses,
    startingBalance,
    endBalance,
    saved,
    transactionCount: transactions.length,
  };
};

// ─── BUDGET ──────────────────────────────────────────────────────────────────

export const saveBudget = async (budget, monthKey = getCurrentMonthKey()) => {
  try {
    await setItem(BUDGET_KEY(monthKey), budget);
  } catch (e) {
    console.error('Error saving budget', e);
  }
};

export const getBudget = async (monthKey = getCurrentMonthKey()) => {
  try {
    const data = await getItem(BUDGET_KEY(monthKey));
    return data ? JSON.parse(data) : {};
  } catch (e) {
    return {};
  }
};

// ─── STARTING BALANCE ────────────────────────────────────────────────────────

export const saveStartingBalance = async (balance, monthKey = getCurrentMonthKey()) => {
  try {
    await SecureStore.setItemAsync(STARTING_BALANCE_KEY(monthKey), balance.toString());
  } catch (e) {
    console.error('Error saving starting balance', e);
  }
};

export const getStartingBalance = async (monthKey = getCurrentMonthKey()) => {
  try {
    const data = await SecureStore.getItemAsync(STARTING_BALANCE_KEY(monthKey));
    return data ? parseFloat(data) : 0;
  } catch (e) {
    return 0;
  }
};

// ─── SAVINGS GOAL ────────────────────────────────────────────────────────────

export const saveSavingsGoal = async (goal) => {
  try {
    await SecureStore.setItemAsync(SAVINGS_GOAL_KEY, JSON.stringify(goal));
  } catch (e) {
    console.error('Error saving savings goal', e);
  }
};

export const getSavingsGoal = async () => {
  try {
    const data = await SecureStore.getItemAsync(SAVINGS_GOAL_KEY);
    return data ? JSON.parse(data) : { goal: 0 };
  } catch (e) {
    return { goal: 0 };
  }
};
