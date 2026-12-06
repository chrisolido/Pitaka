import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, Modal, TextInput,
  Alert, KeyboardAvoidingView, Platform, Keyboard
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getTransactions, saveTransaction, deleteTransaction } from '../storage/storage';
import { COLORS, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/categories';
import KeyboardDismissBar, { INPUT_ACCESSORY_ID } from '../components/KeyboardDismiss';

const formatPeso = (amount) => {
  return '₱' + Number(amount || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [type, setType] = useState('expense'); // 'expense' or 'income'
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Reload transactions when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [])
  );

  const loadTransactions = async () => {
    const data = await getTransactions();
    // Show newest first
    setTransactions(data.reverse());
  };

  const handleSave = async () => {
    // Basic validation
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Missing Description', 'Please enter a description.');
      return;
    }
    if (!category) {
      Alert.alert('Missing Category', 'Please select a category.');
      return;
    }

    await saveTransaction({ type, amount: parseFloat(amount), description, category, date });
    setModalVisible(false);
    resetForm();
    loadTransactions();
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            await deleteTransaction(id);
            loadTransactions();
          }
        }
      ]
    );
  };

  const resetForm = () => {
    setAmount('');
    setDescription('');
    setCategory('');
    setType('expense');
    setDate(new Date().toISOString().split('T')[0]);
  };

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transactions</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Transaction List */}
      <ScrollView style={styles.list}>
        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No transactions yet.</Text>
            <Text style={styles.emptySubtext}>Tap + Add to record your first one.</Text>
          </View>
        ) : (
          transactions.map((t) => (
            <TouchableOpacity
              key={t.id}
              style={styles.transactionCard}
              onLongPress={() => handleDelete(t.id)}
            >
              <View style={styles.transactionLeft}>
                <Text style={styles.transactionDescription}>{t.description}</Text>
                <Text style={styles.transactionMeta}>{t.category} • {formatDate(t.date)}</Text>
              </View>
              <Text style={[
                styles.transactionAmount,
                { color: t.type === 'income' ? COLORS.success : COLORS.danger }
              ]}>
                {t.type === 'income' ? '+' : '-'}{formatPeso(t.amount)}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Add Transaction Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 20 }}
            >
            <Text style={styles.modalTitle}>Add Transaction</Text>

            {/* Type Toggle */}
            <View style={styles.typeToggle}>
              <TouchableOpacity
                style={[styles.typeButton, type === 'expense' && styles.typeButtonActive]}
                onPress={() => { setType('expense'); setCategory(''); }}
              >
                <Text style={[styles.typeButtonText, type === 'expense' && styles.typeButtonTextActive]}>
                  Expense
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeButton, type === 'income' && styles.typeButtonActiveIncome]}
                onPress={() => { setType('income'); setCategory(''); }}
              >
                <Text style={[styles.typeButtonText, type === 'income' && styles.typeButtonTextActive]}>
                  Income
                </Text>
              </TouchableOpacity>
            </View>

            {/* Amount Input */}
            <Text style={styles.inputLabel}>Amount (₱)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
              returnKeyType="next"
              inputAccessoryViewID={INPUT_ACCESSORY_ID}
            />

            {/* Description Input */}
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Grocery, Paycheck"
              value={description}
              onChangeText={setDescription}
              returnKeyType="next"
              inputAccessoryViewID={INPUT_ACCESSORY_ID}
            />

            {/* Date Input */}
            <Text style={styles.inputLabel}>Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2024-12-01"
              value={date}
              onChangeText={setDate}
              returnKeyType="done"
              inputAccessoryViewID={INPUT_ACCESSORY_ID}
              onSubmitEditing={() => Keyboard.dismiss()}
            />

            {/* Category Picker */}
            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.categoryGrid}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryChip, category === cat && styles.categoryChipActive]}
                  onPress={() => { setCategory(cat); Keyboard.dismiss(); }}
                >
                  <Text style={[styles.categoryChipText, category === cat && styles.categoryChipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Action Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => { setModalVisible(false); resetForm(); }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>

            </ScrollView>
          </View>
        </KeyboardAvoidingView>
        <KeyboardDismissBar />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    padding: 24,
    paddingTop: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { color: COLORS.white, fontSize: 24, fontWeight: 'bold' },
  addButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: { color: COLORS.white, fontWeight: 'bold' },
  list: { flex: 1, padding: 16 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 18, color: COLORS.subtext, fontWeight: 'bold' },
  emptySubtext: { fontSize: 14, color: COLORS.subtext, marginTop: 8 },
  transactionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  transactionLeft: { flex: 1 },
  transactionDescription: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  transactionMeta: { fontSize: 12, color: COLORS.subtext, marginTop: 2 },
  transactionAmount: { fontSize: 16, fontWeight: 'bold' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '95%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 16,
  },
  typeToggle: { flexDirection: 'row', marginBottom: 16, gap: 8 },
  typeButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    alignItems: 'center',
  },
  typeButtonActive: { backgroundColor: COLORS.danger, borderColor: COLORS.danger },
  typeButtonActiveIncome: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  typeButtonText: { color: COLORS.subtext, fontWeight: '600' },
  typeButtonTextActive: { color: COLORS.white },
  inputLabel: { fontSize: 13, color: COLORS.subtext, marginBottom: 4, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 8,
  },
  categoryScroll: { marginVertical: 8 },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    marginRight: 8,
    backgroundColor: COLORS.white,
  },
  categoryChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryChipText: { fontSize: 13, color: COLORS.subtext },
  categoryChipTextActive: { color: COLORS.white },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    alignItems: 'center',
  },
  cancelButtonText: { color: COLORS.subtext, fontWeight: '600' },
  saveButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
  },
  saveButtonText: { color: COLORS.white, fontWeight: 'bold' },
});
