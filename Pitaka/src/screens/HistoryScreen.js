import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  getMonthsIndex, getMonthlySummary, getCurrentMonthKey, formatMonthLabel
} from '../storage/storage';
import { COLORS } from '../constants/categories';

const formatPeso = (amount) => {
  return '₱' + Number(amount || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
};

export default function HistoryScreen() {
  const [summaries, setSummaries] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [expanded, setExpanded] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    const months = await getMonthsIndex();
    const allMonths = months.includes(getCurrentMonthKey())
      ? months
      : [getCurrentMonthKey(), ...months];

    const data = await Promise.all(allMonths.map(getMonthlySummary));
    setSummaries(data);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  // Calculate totals across all months
  const allTimeIncome = summaries.reduce((s, m) => s + m.totalIncome, 0);
  const allTimeExpenses = summaries.reduce((s, m) => s + m.totalExpenses, 0);
  const allTimeSaved = summaries.reduce((s, m) => s + m.saved, 0);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>History</Text>
        <Text style={styles.headerSubtitle}>All your monthly budgets</Text>
      </View>

      {/* All Time Summary */}
      <View style={styles.allTimeCard}>
        <Text style={styles.allTimeTitle}>All Time Summary</Text>
        <View style={styles.allTimeRow}>
          <View style={styles.allTimeItem}>
            <Text style={styles.allTimeLabel}>Total Income</Text>
            <Text style={[styles.allTimeAmount, { color: COLORS.success }]}>
              {formatPeso(allTimeIncome)}
            </Text>
          </View>
          <View style={styles.allTimeItem}>
            <Text style={styles.allTimeLabel}>Total Spent</Text>
            <Text style={[styles.allTimeAmount, { color: COLORS.danger }]}>
              {formatPeso(allTimeExpenses)}
            </Text>
          </View>
          <View style={styles.allTimeItem}>
            <Text style={styles.allTimeLabel}>Total Saved</Text>
            <Text style={[styles.allTimeAmount, { color: COLORS.primary }]}>
              {formatPeso(allTimeSaved)}
            </Text>
          </View>
        </View>
      </View>

      {/* Monthly Cards */}
      <View style={styles.monthsList}>
        {summaries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No history yet</Text>
            <Text style={styles.emptySubtext}>Start adding transactions to build your history</Text>
          </View>
        ) : (
          summaries.map((summary) => {
            const isExpanded = expanded === summary.monthKey;
            const isCurrent = summary.monthKey === getCurrentMonthKey();
            const savingsPositive = summary.saved >= 0;

            return (
              <TouchableOpacity
                key={summary.monthKey}
                style={[styles.monthCard, isCurrent && styles.monthCardCurrent]}
                onPress={() => setExpanded(isExpanded ? null : summary.monthKey)}
                activeOpacity={0.8}
              >
                {/* Month Header */}
                <View style={styles.monthCardHeader}>
                  <View>
                    <View style={styles.monthTitleRow}>
                      <Text style={styles.monthName}>{summary.label}</Text>
                      {isCurrent && (
                        <View style={styles.currentBadge}>
                          <Text style={styles.currentBadgeText}>Current</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.monthTransactions}>
                      {summary.transactionCount} transactions
                    </Text>
                  </View>
                  <View style={styles.monthSavedWrap}>
                    <Text style={[
                      styles.monthSaved,
                      { color: savingsPositive ? COLORS.success : COLORS.danger }
                    ]}>
                      {savingsPositive ? '+' : ''}{formatPeso(summary.saved)}
                    </Text>
                    <Text style={styles.monthSavedLabel}>saved</Text>
                  </View>
                </View>

                {/* Expanded Details */}
                {isExpanded && (
                  <View style={styles.monthDetails}>
                    <View style={styles.detailDivider} />
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Starting Balance</Text>
                      <Text style={styles.detailValue}>{formatPeso(summary.startingBalance)}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Total Income</Text>
                      <Text style={[styles.detailValue, { color: COLORS.success }]}>
                        +{formatPeso(summary.totalIncome)}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Total Expenses</Text>
                      <Text style={[styles.detailValue, { color: COLORS.danger }]}>
                        -{formatPeso(summary.totalExpenses)}
                      </Text>
                    </View>
                    <View style={[styles.detailRow, styles.detailRowTotal]}>
                      <Text style={styles.detailLabelBold}>End Balance</Text>
                      <Text style={styles.detailValueBold}>{formatPeso(summary.endBalance)}</Text>
                    </View>
                  </View>
                )}

                {/* Expand indicator */}
                <Text style={styles.expandIndicator}>{isExpanded ? '▲' : '▼'}</Text>
              </TouchableOpacity>
            );
          })
        )}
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
  headerTitle: { color: COLORS.white, fontSize: 24, fontWeight: 'bold' },
  headerSubtitle: { color: '#aeb7c0', fontSize: 13, marginTop: 4 },
  allTimeCard: {
    backgroundColor: COLORS.primary,
    margin: 16,
    borderRadius: 16,
    padding: 20,
  },
  allTimeTitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  allTimeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  allTimeItem: { flex: 1, alignItems: 'center' },
  allTimeLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginBottom: 4 },
  allTimeAmount: { fontSize: 15, fontWeight: 'bold' },
  monthsList: { paddingHorizontal: 16, paddingBottom: 32 },
  emptyState: { alignItems: 'center', marginTop: 40 },
  emptyText: { fontSize: 18, color: COLORS.subtext, fontWeight: 'bold' },
  emptySubtext: { fontSize: 14, color: COLORS.subtext, marginTop: 8, textAlign: 'center' },
  monthCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },
  monthCardCurrent: {
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  monthCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  monthTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  monthName: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  currentBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  currentBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  monthTransactions: { fontSize: 12, color: COLORS.subtext, marginTop: 4 },
  monthSavedWrap: { alignItems: 'flex-end' },
  monthSaved: { fontSize: 18, fontWeight: 'bold' },
  monthSavedLabel: { fontSize: 11, color: COLORS.subtext },
  monthDetails: { marginTop: 8 },
  detailDivider: {
    height: 1, backgroundColor: COLORS.lightGrey, marginVertical: 12,
  },
  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 6,
  },
  detailRowTotal: {
    borderTopWidth: 1, borderTopColor: COLORS.lightGrey, marginTop: 4, paddingTop: 10,
  },
  detailLabel: { fontSize: 14, color: COLORS.subtext },
  detailValue: { fontSize: 14, color: COLORS.text, fontWeight: '600' },
  detailLabelBold: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  detailValueBold: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary },
  expandIndicator: {
    textAlign: 'center', color: COLORS.subtext,
    fontSize: 10, marginTop: 8,
  },
});
