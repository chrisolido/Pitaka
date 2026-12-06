import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  getTransactions, getBudget, getStartingBalance,
  getCurrentMonthKey, formatMonthLabel, getMonthsIndex
} from '../storage/storage';
import { COLORS, EXPENSE_CATEGORIES } from '../constants/categories';

const formatPeso = (amount) => {
  return '₱' + Number(amount || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
};

export default function DashboardScreen() {
  const [transactions, setTransactions] = useState([]);
  const [budget, setBudget] = useState({});
  const [startingBalance, setStartingBalance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [currentMonthKey, setCurrentMonthKey] = useState(getCurrentMonthKey());
  const [availableMonths, setAvailableMonths] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadData(currentMonthKey);
    }, [currentMonthKey])
  );

  const loadData = async (monthKey) => {
    const t = await getTransactions(monthKey);
    const b = await getBudget(monthKey);
    const s = await getStartingBalance(monthKey);
    const months = await getMonthsIndex();
    // Always include current month in the list
    const allMonths = months.includes(getCurrentMonthKey())
      ? months
      : [getCurrentMonthKey(), ...months];
    setTransactions(t);
    setBudget(b);
    setStartingBalance(s);
    setAvailableMonths(allMonths);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData(currentMonthKey);
    setRefreshing(false);
  };

  // Navigate between months
  const goToPrevMonth = () => {
    const idx = availableMonths.indexOf(currentMonthKey);
    if (idx < availableMonths.length - 1) {
      setCurrentMonthKey(availableMonths[idx + 1]);
    }
  };

  const goToNextMonth = () => {
    const idx = availableMonths.indexOf(currentMonthKey);
    if (idx > 0) {
      setCurrentMonthKey(availableMonths[idx - 1]);
    }
  };

  const isCurrentMonth = currentMonthKey === getCurrentMonthKey();
  const idx = availableMonths.indexOf(currentMonthKey);

  // Calculations
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const endBalance = startingBalance + totalIncome - totalExpenses;
  const savedThisMonth = endBalance - startingBalance;

  const getActualByCategory = (category) => {
    return transactions
      .filter((t) => t.type === 'expense' && t.category === category)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pitaka</Text>

        {/* Month Navigator */}
        <View style={styles.monthNav}>
          <TouchableOpacity
            style={[styles.monthArrow, idx >= availableMonths.length - 1 && styles.monthArrowDisabled]}
            onPress={goToPrevMonth}
            disabled={idx >= availableMonths.length - 1}
          >
            <Text style={styles.monthArrowText}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.monthLabel}>{formatMonthLabel(currentMonthKey)}</Text>

          <TouchableOpacity
            style={[styles.monthArrow, idx <= 0 && styles.monthArrowDisabled]}
            onPress={goToNextMonth}
            disabled={idx <= 0}
          >
            <Text style={styles.monthArrowText}>›</Text>
          </TouchableOpacity>
        </View>

        {!isCurrentMonth && (
          <TouchableOpacity onPress={() => setCurrentMonthKey(getCurrentMonthKey())}>
            <Text style={styles.backToCurrent}>Back to current month</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Balance Cards */}
      <View style={styles.balanceRow}>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Start Balance</Text>
          <Text style={styles.balanceAmount}>{formatPeso(startingBalance)}</Text>
        </View>
        <View style={[styles.balanceCard, { backgroundColor: COLORS.accent }]}>
          <Text style={[styles.balanceLabel, { color: COLORS.white }]}>End Balance</Text>
          <Text style={[styles.balanceAmount, { color: COLORS.white }]}>{formatPeso(endBalance)}</Text>
        </View>
      </View>

      {/* Saved This Month */}
      <View style={styles.savingsCard}>
        <Text style={styles.savingsAmount}>{formatPeso(savedThisMonth)}</Text>
        <Text style={styles.savingsLabel}>
          {isCurrentMonth ? 'Saved this month' : `Saved in ${formatMonthLabel(currentMonthKey)}`}
        </Text>
      </View>

      {/* Income vs Expenses */}
      <View style={styles.section}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>💰 Total Income</Text>
            <Text style={[styles.summaryAmount, { color: COLORS.success }]}>
              {formatPeso(totalIncome)}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>💸 Total Expenses</Text>
            <Text style={[styles.summaryAmount, { color: COLORS.danger }]}>
              {formatPeso(totalExpenses)}
            </Text>
          </View>
        </View>
      </View>

      {/* Category Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Expenses by Category</Text>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableCell, { flex: 2 }]}>Category</Text>
          <Text style={styles.tableCell}>Planned</Text>
          <Text style={styles.tableCell}>Actual</Text>
          <Text style={styles.tableCell}>Diff</Text>
        </View>
        {EXPENSE_CATEGORIES.map((category) => {
          const planned = parseFloat(budget[category] || 0);
          const actual = getActualByCategory(category);
          const diff = planned - actual;
          const isOver = diff < 0;
          return (
            <View key={category} style={[styles.tableRow, isOver && styles.tableRowOver]}>
              <Text style={[styles.tableCell, { flex: 2 }]}>{category}</Text>
              <Text style={styles.tableCell}>{formatPeso(planned)}</Text>
              <Text style={styles.tableCell}>{formatPeso(actual)}</Text>
              <Text style={[styles.tableCell, { color: isOver ? COLORS.danger : COLORS.success }]}>
                {isOver ? '-' : '+'}{formatPeso(Math.abs(diff))}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    padding: 24,
    paddingTop: 48,
  },
  headerTitle: { color: COLORS.white, fontSize: 28, fontWeight: 'bold', marginBottom: 16 },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 8,
  },
  monthArrow: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  monthArrowDisabled: { opacity: 0.3 },
  monthArrowText: { color: COLORS.white, fontSize: 22, fontWeight: 'bold' },
  monthLabel: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  backToCurrent: {
    color: COLORS.accent,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
  balanceRow: { flexDirection: 'row', padding: 16, gap: 12 },
  balanceCard: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 12,
    padding: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4,
  },
  balanceLabel: { fontSize: 12, color: COLORS.subtext, marginBottom: 4 },
  balanceAmount: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary },
  savingsCard: {
    backgroundColor: '#b7e1cd', marginHorizontal: 16, borderRadius: 12,
    padding: 16, alignItems: 'center', marginBottom: 8,
  },
  savingsAmount: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary },
  savingsLabel: { fontSize: 12, color: COLORS.subtext, marginTop: 4 },
  section: {
    backgroundColor: COLORS.white, margin: 16, borderRadius: 12,
    padding: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryLabel: { fontSize: 13, color: COLORS.subtext, marginBottom: 4 },
  summaryAmount: { fontSize: 18, fontWeight: 'bold' },
  tableHeader: {
    flexDirection: 'row', borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey, paddingBottom: 8, marginBottom: 4,
  },
  tableRow: {
    flexDirection: 'row', paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: COLORS.lightGrey,
  },
  tableRowOver: { backgroundColor: '#fff2ed' },
  tableCell: { flex: 1, fontSize: 12, color: COLORS.text },
});
