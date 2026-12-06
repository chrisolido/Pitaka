import * as SecureStore from 'expo-secure-store';

// Keys used to store data on the phone
const TRANSACTIONS_KEY = 'pitaka_transactions';
const BUDGET_KEY = 'pitaka_budget';
const SAVINGS_GOAL_KEY = 'pitaka_savings_goal';
const STARTING_BALANCE_KEY = 'pitaka_starting_balance';

// SecureStore has a 2048 byte limit per key, so we chunk large data
const setItem = async (key, value) => {
  const str = JSON.stringify(value);
  // Split into chunks of 1800 chars to stay under the limit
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

// --- TRANSACTIONS ---

export const saveTransaction = async (transaction) => {
  try {
    const existing = await getTransactions();
    const updated = [...existing, { ...transaction, id: Date.now().toString() }];
    await setItem(TRANSACTIONS_KEY, updated);
    return updated;
  } catch (e) {
    console.error('Error saving transaction', e);
  }
};

export const getTransactions = async () => {
  try {
    const data = await getItem(TRANSACTIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error getting transactions', e);
    return [];
  }
};

export const deleteTransaction = async (id) => {
  try {
    const existing = await getTransactions();
    const updated = existing.filter((t) => t.id !== id);
    await setItem(TRANSACTIONS_KEY, updated);
    return updated;
  } catch (e) {
    console.error('Error deleting transaction', e);
  }
};

// --- BUDGET ---

export const saveBudget = async (budget) => {
  try {
    await setItem(BUDGET_KEY, budget);
  } catch (e) {
    console.error('Error saving budget', e);
  }
};

export const getBudget = async () => {
  try {
    const data = await getItem(BUDGET_KEY);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    console.error('Error getting budget', e);
    return {};
  }
};

// --- SAVINGS GOAL ---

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
    return data ? JSON.parse(data) : { goal: 0, saved: 0 };
  } catch (e) {
    return { goal: 0, saved: 0 };
  }
};

// --- STARTING BALANCE ---

export const saveStartingBalance = async (balance) => {
  try {
    await SecureStore.setItemAsync(STARTING_BALANCE_KEY, balance.toString());
  } catch (e) {
    console.error('Error saving starting balance', e);
  }
};

export const getStartingBalance = async () => {
  try {
    const data = await SecureStore.getItemAsync(STARTING_BALANCE_KEY);
    return data ? parseFloat(data) : 0;
  } catch (e) {
    return 0;
  }
};
