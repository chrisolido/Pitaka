import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, ScrollView, Alert, Image,
  ActivityIndicator, Keyboard, TouchableWithoutFeedback
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { saveTransaction } from '../storage/storage';
import { COLORS, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/categories';
import KeyboardDismissBar, { INPUT_ACCESSORY_ID } from '../components/KeyboardDismiss';

export default function ReceiptScannerScreen() {
  const [capturedImage, setCapturedImage] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('expense');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera Permission Required', 'Please go to Settings and allow camera access.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled) {
      setCapturedImage(result.assets[0].uri);
      setShowForm(true);
    }
  };

  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled) {
      setCapturedImage(result.assets[0].uri);
      setShowForm(true);
    }
  };

  const handleSave = async () => {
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
    Alert.alert('✅ Saved!', 'Transaction added successfully.', [
      { text: 'OK', onPress: resetAll }
    ]);
  };

  const resetAll = () => {
    setCapturedImage(null);
    setShowForm(false);
    setAmount('');
    setDescription('');
    setCategory('');
    setType('expense');
    setDate(new Date().toISOString().split('T')[0]);
  };

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Receipt Scanner</Text>
            <Text style={styles.headerSubtitle}>Snap a receipt to log it instantly</Text>
          </View>

          {/* Image Preview */}
          {capturedImage && (
            <View style={styles.previewWrap}>
              <Image source={{ uri: capturedImage }} style={styles.preview} resizeMode="cover" />
              <TouchableOpacity style={styles.retakeBtn} onPress={resetAll}>
                <Text style={styles.retakeBtnText}>✕ Retake</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Scan Buttons */}
          {!showForm && (
            <>
              <View style={styles.scanButtons}>
                <TouchableOpacity style={styles.scanBtn} onPress={openCamera}>
                  <Text style={styles.scanBtnIcon}>📷</Text>
                  <Text style={styles.scanBtnTitle}>Take Photo</Text>
                  <Text style={styles.scanBtnSub}>Use camera</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.scanBtn, styles.scanBtnSecondary]} onPress={openGallery}>
                  <Text style={styles.scanBtnIcon}>🖼️</Text>
                  <Text style={styles.scanBtnTitle}>From Gallery</Text>
                  <Text style={styles.scanBtnSub}>Pick existing photo</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.howCard}>
                <Text style={styles.howTitle}>💡 How it works</Text>
                <View style={styles.howStep}>
                  <Text style={styles.howNum}>1</Text>
                  <Text style={styles.howText}>Take a photo of your receipt or bill</Text>
                </View>
                <View style={styles.howStep}>
                  <Text style={styles.howNum}>2</Text>
                  <Text style={styles.howText}>Enter the amount and pick a category</Text>
                </View>
                <View style={styles.howStep}>
                  <Text style={styles.howNum}>3</Text>
                  <Text style={styles.howText}>Tap Save — transaction logged instantly</Text>
                </View>
              </View>
            </>
          )}

          {/* Transaction Form */}
          {showForm && (
            <View style={styles.form}>
              <Text style={styles.formTitle}>Log Transaction</Text>
              <Text style={styles.formSub}>Fill in the details from your receipt</Text>

              {/* Type Toggle */}
              <View style={styles.typeToggle}>
                <TouchableOpacity
                  style={[styles.typeBtn, type === 'expense' && styles.typeBtnExpense]}
                  onPress={() => { setType('expense'); setCategory(''); }}
                >
                  <Text style={[styles.typeBtnText, type === 'expense' && styles.typeBtnTextActive]}>
                    💸 Expense
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeBtn, type === 'income' && styles.typeBtnIncome]}
                  onPress={() => { setType('income'); setCategory(''); }}
                >
                  <Text style={[styles.typeBtnText, type === 'income' && styles.typeBtnTextActive]}>
                    💰 Income
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Amount */}
              <Text style={styles.inputLabel}>Amount (₱)</Text>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="0.00"
                value={amount}
                onChangeText={setAmount}
                inputAccessoryViewID={INPUT_ACCESSORY_ID}
                returnKeyType="next"
                autoFocus
              />

              {/* Description */}
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Lotto, Electricity Bill"
                value={description}
                onChangeText={setDescription}
                inputAccessoryViewID={INPUT_ACCESSORY_ID}
                returnKeyType="next"
              />

              {/* Date */}
              <Text style={styles.inputLabel}>Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                placeholder="2024-12-01"
                value={date}
                onChangeText={setDate}
                inputAccessoryViewID={INPUT_ACCESSORY_ID}
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />

              {/* Category */}
              <Text style={styles.inputLabel}>Category</Text>
              <View style={styles.categoryGrid}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chip, category === cat && styles.chipActive]}
                    onPress={() => { setCategory(cat); Keyboard.dismiss(); }}
                  >
                    <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Buttons */}
              <View style={styles.formButtons}>
                <TouchableOpacity style={styles.cancelBtn} onPress={resetAll}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                  <Text style={styles.saveBtnText}>Save Transaction</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
        <KeyboardDismissBar />
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.primary, padding: 24, paddingTop: 48 },
  headerTitle: { color: COLORS.white, fontSize: 24, fontWeight: 'bold' },
  headerSubtitle: { color: '#aeb7c0', fontSize: 13, marginTop: 4 },

  previewWrap: { margin: 16, borderRadius: 16, overflow: 'hidden', position: 'relative' },
  preview: { width: '100%', height: 220, borderRadius: 16 },
  retakeBtn: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: 20,
  },
  retakeBtnText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },

  scanButtons: { flexDirection: 'row', padding: 16, gap: 12 },
  scanBtn: {
    flex: 1, backgroundColor: COLORS.accent, borderRadius: 16,
    padding: 24, alignItems: 'center',
    elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4,
  },
  scanBtnSecondary: { backgroundColor: COLORS.primary },
  scanBtnIcon: { fontSize: 36, marginBottom: 8 },
  scanBtnTitle: { color: COLORS.white, fontSize: 15, fontWeight: 'bold' },
  scanBtnSub: { color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 4 },

  howCard: {
    backgroundColor: COLORS.white, margin: 16, borderRadius: 16, padding: 20, elevation: 2,
  },
  howTitle: { fontSize: 15, fontWeight: 'bold', color: COLORS.primary, marginBottom: 14 },
  howStep: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  howNum: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.accent,
    color: COLORS.white, fontWeight: 'bold', fontSize: 14,
    textAlign: 'center', lineHeight: 28,
  },
  howText: { flex: 1, fontSize: 14, color: COLORS.subtext, lineHeight: 20 },

  form: { backgroundColor: COLORS.white, margin: 16, borderRadius: 16, padding: 20, elevation: 2 },
  formTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary, marginBottom: 4 },
  formSub: { fontSize: 13, color: COLORS.subtext, marginBottom: 16 },

  typeToggle: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  typeBtn: {
    flex: 1, padding: 12, borderRadius: 10,
    borderWidth: 1, borderColor: COLORS.lightGrey, alignItems: 'center',
  },
  typeBtnExpense: { backgroundColor: COLORS.danger, borderColor: COLORS.danger },
  typeBtnIncome: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  typeBtnText: { color: COLORS.subtext, fontWeight: '600', fontSize: 14 },
  typeBtnTextActive: { color: COLORS.white },

  inputLabel: { fontSize: 13, color: COLORS.subtext, marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1, borderColor: COLORS.lightGrey, borderRadius: 10,
    padding: 12, fontSize: 15, color: COLORS.text,
  },

  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: COLORS.lightGrey, backgroundColor: COLORS.white,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, color: COLORS.subtext },
  chipTextActive: { color: COLORS.white },

  formButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  cancelBtn: {
    flex: 1, padding: 14, borderRadius: 10,
    borderWidth: 1, borderColor: COLORS.lightGrey, alignItems: 'center',
  },
  cancelBtnText: { color: COLORS.subtext, fontWeight: '600' },
  saveBtn: {
    flex: 2, padding: 14, borderRadius: 10,
    backgroundColor: COLORS.accent, alignItems: 'center',
  },
  saveBtnText: { color: COLORS.white, fontWeight: 'bold', fontSize: 15 },
});
