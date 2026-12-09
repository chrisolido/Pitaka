import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform, ScrollView,
  ActivityIndicator, Image, Keyboard, TouchableWithoutFeedback
} from 'react-native';
import auth from '@react-native-firebase/auth';
import { COLORS } from '../../constants/categories';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter your name.');
      return;
    }
    if (!email.trim()) {
      Alert.alert('Required', 'Please enter your email.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      // Create account
      const { user } = await auth().createUserWithEmailAndPassword(email.trim(), password);
      // Update display name
      await user.updateProfile({ displayName: name.trim() });
      // Send email verification
      await user.sendEmailVerification();
      Alert.alert(
        '✅ Account Created!',
        'A verification email has been sent. Please verify before logging in.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (e) {
      const messages = {
        'auth/email-already-in-use': 'An account already exists with this email.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/weak-password': 'Password is too weak.',
      };
      Alert.alert('Registration Failed', messages[e.code] || e.message);
    }
    setLoading(false);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Image source={require('../../../assets/icon.png')} style={styles.logo} />
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join Pitaka and start budgeting smarter</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Chris Olido"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              returnKeyType="next"
            />

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
            />

            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Min. 6 characters"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                returnKeyType="next"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.showHide}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Confirm Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Repeat your password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showPassword}
              returnKeyType="done"
              onSubmitEditing={handleRegister}
            />

            {/* Password strength indicator */}
            <View style={styles.strengthRow}>
              {[1,2,3,4].map(i => (
                <View
                  key={i}
                  style={[
                    styles.strengthBar,
                    password.length >= i * 2 && {
                      backgroundColor: password.length < 6 ? COLORS.danger :
                        password.length < 10 ? '#f59e0b' : COLORS.success
                    }
                  ]}
                />
              ))}
              <Text style={styles.strengthText}>
                {password.length === 0 ? '' :
                  password.length < 6 ? 'Weak' :
                  password.length < 10 ? 'Medium' : 'Strong'}
              </Text>
            </View>

            {/* Register Button */}
            <TouchableOpacity
              style={[styles.registerBtn, loading && styles.btnDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color={COLORS.white} />
                : <Text style={styles.registerBtnText}>Create Account</Text>
              }
            </TouchableOpacity>
          </View>

          {/* Terms */}
          <Text style={styles.terms}>
            By creating an account you agree to our{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>

          {/* Login Link */}
          <View style={styles.loginWrap}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Log In</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 56 },
  header: { alignItems: 'center', marginBottom: 28 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 16 },
  backText: { color: COLORS.accent, fontSize: 15, fontWeight: '600' },
  logo: { width: 64, height: 64, borderRadius: 16, marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.primary },
  subtitle: { fontSize: 14, color: COLORS.subtext, marginTop: 4 },
  form: { marginBottom: 20 },
  inputLabel: { fontSize: 13, color: COLORS.subtext, marginBottom: 6, marginTop: 12, fontWeight: '600' },
  input: {
    borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 12,
    padding: 14, fontSize: 15, color: COLORS.text, backgroundColor: '#fafafa',
  },
  passwordWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 12,
    backgroundColor: '#fafafa',
  },
  passwordInput: { flex: 1, padding: 14, fontSize: 15, color: COLORS.text },
  showHide: { paddingHorizontal: 14, color: COLORS.accent, fontWeight: '600', fontSize: 13 },
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  strengthBar: {
    flex: 1, height: 4, borderRadius: 2, backgroundColor: '#e2e8f0',
  },
  strengthText: { fontSize: 11, color: COLORS.subtext, marginLeft: 4, width: 50 },
  registerBtn: {
    backgroundColor: COLORS.accent, borderRadius: 14,
    padding: 16, alignItems: 'center', marginTop: 20,
  },
  btnDisabled: { opacity: 0.6 },
  registerBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  terms: { fontSize: 12, color: COLORS.subtext, textAlign: 'center', marginBottom: 16 },
  termsLink: { color: COLORS.accent, fontWeight: '600' },
  loginWrap: { flexDirection: 'row', justifyContent: 'center' },
  loginText: { color: COLORS.subtext, fontSize: 14 },
  loginLink: { color: COLORS.accent, fontSize: 14, fontWeight: '700' },
});
