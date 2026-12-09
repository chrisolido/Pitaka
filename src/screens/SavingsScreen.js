import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TextInput, TouchableOpacity, Alert, Linking
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getSavingsGoal, saveSavingsGoal, getTransactions } from '../storage/storage';
import { COLORS } from '../constants/categories';

const PRIVACY_URL = 'https://chrisolido.github.io/pitaka-website/privacy.html';

const formatPeso = (amount) => {
  return '₱' + Number(amount || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export default function SavingsScreen() {
  const [goalAmount, setGoalAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState(0);
  const [addAmount, setAddAmount] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const goal = await getSavingsGoal();
    const transactions = await getTransactions();

    // Calculate total saved from Savings transactions
    const totalSaved = transactions
      .filter((t) => t.category === 'Savings')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    setGoalAmount(goal.goal ? goal.goal.toString() : '');
    setSavedAmount(totalSaved);
  };

  const handleSaveGoal = async () => {
    const goal = parseFloat(goalAmount) || 0;
    await saveSavingsGoal({ goal });
    Alert.alert('Goal Set!', `Your savings goal is ${formatPeso(goal)}`);
  };

  // Progress percentage (capped at 100%)
  const goal = parseFloat(goalAmount) || 0;
  const progress = goal > 0 ? Math.min((savedAmount / goal) * 100, 100) : 0;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Savings</Text>
        <Text style={styles.headerSubtitle}>Track your savings goal</Text>
      </View>

      {/* Progress Card */}
      <View style={styles.progressCard}>
        <Text style={styles.progressTitle}>Savings Progress</Text>

        <View style={styles.amountsRow}>
          <View style={styles.amountItem}>
            <Text style={styles.amountLabel}>Saved</Text>
            <Text style={[styles.amountValue, { color: COLORS.success }]}>
              {formatPeso(savedAmount)}
            </Text>
          </View>
          <View style={styles.amountItem}>
            <Text style={styles.amountLabel}>Goal</Text>
            <Text style={[styles.amountValue, { color: COLORS.primary }]}>
              {formatPeso(goal)}
            </Text>
          </View>
          <View style={styles.amountItem}>
            <Text style={styles.amountLabel}>Remaining</Text>
            <Text style={[styles.amountValue, { color: COLORS.accent }]}>
              {formatPeso(Math.max(goal - savedAmount, 0))}
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressPercent}>{progress.toFixed(1)}% of goal reached</Text>
      </View>

      {/* Set Goal */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Set Savings Goal</Text>
        <Text style={styles.sectionHint}>How much do you want to save this month?</Text>
        <View style={styles.inputWrapper}>
          <Text style={styles.pesoSign}>₱</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            placeholder="0.00"
            value={goalAmount}
            onChangeText={setGoalAmount}
          />
        </View>
        <TouchableOpacity style={styles.button} onPress={handleSaveGoal}>
          <Text style={styles.buttonText}>Set Goal</Text>
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>💡 How savings are tracked</Text>
        <Text style={styles.infoText}>
          Every time you add a transaction in the Transactions screen with the category set to{' '}
          <Text style={{ fontWeight: 'bold' }}>Savings</Text>, it automatically counts toward your
          savings total here. Set a goal above and watch your progress grow!
        </Text>
      </View>

      <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_URL)} style={styles.privacyLink}>
        <Text style={styles.privacyLinkText}>Privacy Policy</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  privacyLink: { alignItems: 'center', padding: 16, marginBottom: 16 },
  privacyLinkText: { color: COLORS.subtext, fontSize: 13, textDecorationLine: 'underline' },
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    padding: 24,
    paddingTop: 48,
  },
  headerTitle: { color: COLORS.white, fontSize: 24, fontWeight: 'bold' },
  headerSubtitle: { color: '#aeb7c0', fontSize: 13, marginTop: 4 },
  progressCard: {
    backgroundColor: COLORS.white,
    margin: 16,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 16,
  },
  amountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  amountItem: { alignItems: 'center', flex: 1 },
  amountLabel: { fontSize: 12, color: COLORS.subtext, marginBottom: 4 },
  amountValue: { fontSize: 16, fontWeight: 'bold' },
  progressBarBackground: {
    height: 12,
    backgroundColor: COLORS.lightGrey,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 12,
    backgroundColor: COLORS.success,
    borderRadius: 6,
  },
  progressPercent: {
    fontSize: 12,
    color: COLORS.subtext,
    marginTop: 6,
    textAlign: 'center',
  },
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
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary, marginBottom: 4 },
  sectionHint: { fontSize: 12, color: COLORS.subtext, marginBottom: 12 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  pesoSign: { fontSize: 16, color: COLORS.subtext, marginRight: 4 },
  input: { flex: 1, fontSize: 16, padding: 12, color: COLORS.text },
  button: {
    backgroundColor: COLORS.accent,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: { color: COLORS.white, fontWeight: 'bold', fontSize: 15 },
  infoCard: {
    backgroundColor: '#fff2ed',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
  },
  infoTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.accent, marginBottom: 8 },
  infoText: { fontSize: 13, color: COLORS.text, lineHeight: 20 },
});
