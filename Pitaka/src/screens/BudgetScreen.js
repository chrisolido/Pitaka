import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, Alert, Keyboard, Modal,
  TouchableWithoutFeedback, Platform
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getBudget, saveBudget, getStartingBalance, saveStartingBalance } from '../storage/storage';
import { COLORS } from '../constants/categories';
import KeyboardDismissBar, { INPUT_ACCESSORY_ID } from '../components/KeyboardDismiss';

// Default categories — user can add/delete on top of these
const DEFAULT_CATEGORIES = [
  'Food', 'Home', 'Utilities', 'Transportation',
  'Health/medical', 'Savings', 'Gifts', 'Personal', 'Travel', 'Other'
];

export default function BudgetScreen() {
  const [budget, setBudget] = useState({});
  const [startingBalance, setStartingBalance] = useState('');
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryAmount, setNewCategoryAmount] = useState('');
  const [editingCategory, setEditingCategory] = useState(null); // which category is being renamed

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
    // Restore any extra categories the user added previously
    if (b._categories) {
      setCategories(b._categories);
    }
  };

  const handleBudgetChange = (category, value) => {
    setBudget((prev) => ({ ...prev, [category]: value }));
  };

  const handleSave = async () => {
    Keyboard.dismiss();
    const cleaned = { _categories: categories };
    for (const key of categories) {
      cleaned[key] = parseFloat(budget[key]) || 0;
    }
    await saveBudget(cleaned);
    await saveStartingBalance(parseFloat(startingBalance) || 0);
    Alert.alert('Saved!', 'Your budget plan has been updated.');
  };

  // Add new category
  const handleAddCategory = () => {
    const name = newCategoryName.trim();
    if (!name) {
      Alert.alert('Required', 'Please enter a category name.');
      return;
    }
    if (categories.map(c => c.toLowerCase()).includes(name.toLowerCase())) {
      Alert.alert('Duplicate', 'That category already exists.');
      return;
    }
    const updated = [...categories, name];
    setCategories(updated);
    setBudget((prev) => ({ ...prev, [name]: newCategoryAmount || '0' }));
    setNewCategoryName('');
    setNewCategoryAmount('');
    setAddModalVisible(false);
  };

  // Delete a category
  const handleDelete = (category) => {
    Alert.alert(
      'Delete Category',
      `Remove "${category}" from your budget?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: () => {
            const updated = categories.filter((c) => c !== category);
            setCategories(updated);
            setBudget((prev) => {
              const copy = { ...prev };
              delete copy[category];
              return copy;
            });
          }
        }
      ]
    );
  };

  // Calculate total planned
  const totalPlanned = categories.reduce((sum, cat) => {
    return sum + (parseFloat(budget[cat]) || 0);
  }, 0);

  const formatPeso = (amount) =>
    '₱' + Number(amount || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2, maximumFractionDigits: 2
    });

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Budget Plan</Text>
            <Text style={styles.headerSubtitle}>Set your planned spending per category</Text>
          </View>

          {/* Starting Balance */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Starting Balance</Text>
            <View style={styles.balanceRow}>
              <Text style={styles.pesoSign}>₱</Text>
              <TextInput
                style={styles.balanceInput}
                keyboardType="decimal-pad"
                placeholder="0.00"
                value={startingBalance}
                onChangeText={setStartingBalance}
                inputAccessoryViewID={INPUT_ACCESSORY_ID}
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>
          </View>

          {/* Categories */}
          <View style={styles.section}>
            {/* Section Header */}
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>Planned Expenses</Text>
                <Text style={styles.sectionHint}>Total: {formatPeso(totalPlanned)}</Text>
              </View>
              <TouchableOpacity
                style={styles.addCategoryBtn}
                onPress={() => setAddModalVisible(true)}
              >
                <Text style={styles.addCategoryBtnText}>+ Add</Text>
              </TouchableOpacity>
            </View>

            {/* Column Headers */}
            <View style={styles.columnHeaders}>
              <Text style={[styles.columnHeader, { flex: 2 }]}>Category</Text>
              <Text style={styles.columnHeader}>Planned (₱)</Text>
              <Text style={[styles.columnHeader, { width: 40 }]}></Text>
            </View>

            {/* Category Rows */}
            {categories.map((category) => (
              <View key={category} style={styles.categoryRow}>
                <Text style={styles.categoryName} numberOfLines={1}>{category}</Text>
                <TextInput
                  style={styles.amountInput}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  value={budget[category] ? budget[category].toString() : ''}
                  onChangeText={(val) => handleBudgetChange(category, val)}
                  inputAccessoryViewID={INPUT_ACCESSORY_ID}
                  returnKeyType="done"
                  onSubmitEditing={Keyboard.dismiss}
                />
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(category)}
                >
                  <Text style={styles.deleteBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}

            {categories.length === 0 && (
              <View style={styles.emptyCategories}>
                <Text style={styles.emptyCategoriesText}>No categories yet</Text>
                <Text style={styles.emptyCategoriesSubtext}>Tap "+ Add" to create one</Text>
              </View>
            )}
          </View>

          {/* Save Button */}
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Budget Plan</Text>
          </TouchableOpacity>

        </ScrollView>

        {/* Keyboard Done Bar */}
        <KeyboardDismissBar />

        {/* Add Category Modal */}
        <Modal visible={addModalVisible} animationType="slide" transparent>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Add Category</Text>

                <Text style={styles.inputLabel}>Category Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Entertainment, Pet, Loan"
                  value={newCategoryName}
                  onChangeText={setNewCategoryName}
                  autoFocus
                  inputAccessoryViewID={INPUT_ACCESSORY_ID}
                  returnKeyType="next"
                />

                <Text style={styles.inputLabel}>Planned Amount (₱)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={newCategoryAmount}
                  onChangeText={setNewCategoryAmount}
                  inputAccessoryViewID={INPUT_ACCESSORY_ID}
                  returnKeyType="done"
                  onSubmitEditing={Keyboard.dismiss}
                />

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setAddModalVisible(false);
                      setNewCategoryName('');
                      setNewCategoryAmount('');
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.confirmButton} onPress={handleAddCategory}>
                    <Text style={styles.confirmButtonText}>Add Category</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
          <KeyboardDismissBar />
        </Modal>
      </View>
    </TouchableWithoutFeedback>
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
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary },
  sectionHint: { fontSize: 12, color: COLORS.subtext, marginTop: 2 },

  addCategoryBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addCategoryBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },

  // Starting Balance
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  pesoSign: { fontSize: 16, color: COLORS.subtext, marginRight: 4 },
  balanceInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
    padding: 12,
  },

  // Column Headers
  columnHeaders: {
    flexDirection: 'row',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
    marginBottom: 4,
  },
  columnHeader: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.subtext,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Category Row
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
    gap: 8,
  },
  categoryName: {
    flex: 2,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  amountInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    textAlign: 'right',
    backgroundColor: '#fafafa',
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fee2e2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: { color: COLORS.danger, fontSize: 12, fontWeight: '700' },

  emptyCategories: { alignItems: 'center', paddingVertical: 24 },
  emptyCategoriesText: { fontSize: 16, color: COLORS.subtext, fontWeight: '600' },
  emptyCategoriesSubtext: { fontSize: 13, color: COLORS.subtext, marginTop: 4 },

  // Save Button
  saveButton: {
    backgroundColor: COLORS.accent,
    margin: 16,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  saveButtonText: { color: COLORS.white, fontSize: 16, fontWeight: 'bold' },

  // Modal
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
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary, marginBottom: 20 },
  inputLabel: { fontSize: 13, color: COLORS.subtext, marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 24 },
  cancelButton: {
    flex: 1, padding: 14, borderRadius: 10,
    borderWidth: 1, borderColor: COLORS.lightGrey, alignItems: 'center',
  },
  cancelButtonText: { color: COLORS.subtext, fontWeight: '600' },
  confirmButton: {
    flex: 1, padding: 14, borderRadius: 10,
    backgroundColor: COLORS.accent, alignItems: 'center',
  },
  confirmButtonText: { color: COLORS.white, fontWeight: 'bold' },
});
