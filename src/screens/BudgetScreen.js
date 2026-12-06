import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TextInput, TouchableOpacity, Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getBudget, saveBudget, getStartingBalance, saveStartingBalance } from '../storage/storage';
import { COLORS, EXPENSE_CATEGORIES } from '../constants/categories';

export default function BudgetScreen() {
  const [budget, setBudget] = useState({});
  const [startingBalance, setStartingBalance] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const b = await getBudget();
    const s = await getStartingBalance();
    setBudget(b);
    setStartingBalance(s.toString());
  };

  const handleBudgetChange = (category, value) => {
    setBudget((prev) => ({ ...prev, [category]: value }));
  };

  const handleSave = async () => {
    // Convert all values to numbers before saving
    const cleaned = {};
    for (const key in budget) {
      cleaned[key] = parseFloat(budget[key]) || 0;
    }
    await saveBudget(cleaned);
    await saveStartingBalance(parseFloat(startingBalance) || 0);
    Alert.alert('Saved!', 'Your budget plan has been updated.');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Budget Plan</Text>
        <Text style={styles.headerSubtitle}>Set your planned spending per category</Text>
      </View>

      <View style={styles.section}>
        {/* Starting Balance */}
        <Text style={styles.sectionTitle}>Starting Balance</Text>
        <View style={styles.inputRow}>
          <Text style={styles.categoryName}>₱ Starting Balance</Text>
          <TextInput
            style={styles.amountInput}
            keyboardType="decimal-pad"
            placeholder="0.00"
            value={startingBalance}
            onChangeText={setStartingBalance}
          />
        </View>
      </View>

      {/* Expense Budget per Category */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Planned Expenses</Text>
        <Text style={styles.sectionHint}>Enter how much you plan to spend in each category</Text>

        {EXPENSE_CATEGORIES.map((category) => (
          <View key={category} style={styles.inputRow}>
            <Text style={styles.categoryName}>{category}</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.pesoSign}>₱</Text>
              <TextInput
                style={styles.amountInput}
                keyboardType="decimal-pad"
                placeholder="0.00"
                value={budget[category] ? budget[category].toString() : ''}
                onChangeText={(val) => handleBudgetChange(category, val)}
              />
            </View>
          </View>
        ))}
      </View>

      {/* Save Button */}
      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>Save Budget Plan</Text>
      </TouchableOpacity>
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
  section: {
    backgroundColor: COLORS.white,
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  sectionHint: {
    fontSize: 12,
    color: COLORS.subtext,
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },
  categoryName: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  pesoSign: {
    fontSize: 14,
    color: COLORS.subtext,
    marginRight: 4,
  },
  amountInput: {
    fontSize: 14,
    color: COLORS.text,
    padding: 8,
    width: 100,
    textAlign: 'right',
  },
  saveButton: {
    backgroundColor: COLORS.accent,
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 32,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
