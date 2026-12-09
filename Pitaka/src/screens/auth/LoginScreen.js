import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform, ScrollView,
  ActivityIndicator, Image, Keyboard, TouchableWithoutFeedback
} from 'react-native';
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as AppleAuthentication from 'expo-apple-authentication';
import { COLORS } from '../../constants/categories';

// Configure Google Sign-In
// Replace WEB_CLIENT_ID with your OAuth 2.0 Web client ID from Firebase Console
// Firebase Console → Authentication → Sign-in method → Google → Web client ID
GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // ── Email/Password Login ──────────────────────────────────────────────────
  const handleEmailLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Required', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await auth().signInWithEmailAndPassword(email.trim(), password);
      // Navigation handled by App.js auth state listener
    } catch (e) {
      const messages = {
        'auth/user-not-found': 'No account found with this email.',
        'auth/wrong-password': 'Incorrect password.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.',
      };
      Alert.alert('Login Failed', messages[e.code] || e.message);
    }
    setLoading(false);
  };

  // ── Google Sign-In ────────────────────────────────────────────────────────
  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await GoogleSignin.hasPlayServices();
      const { idToken } = await GoogleSignin.signIn();
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      await auth().signInWithCredential(googleCredential);
    } catch (e) {
      if (e.code !== 'SIGN_IN_CANCELLED') {
        Alert.alert('Google Sign-In Failed', e.message);
      }
    }
    setLoading(false);
  };

  // ── Apple Sign-In ─────────────────────────────────────────────────────────
  const handleAppleLogin = async () => {
    setLoading(true);
    try {
      const nonce = Math.random().toString(36).substring(2, 10);
      const appleCredential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      const { identityToken } = appleCredential;
      const appleAuthCredential = auth.AppleAuthProvider.credential(identityToken, nonce);
      await auth().signInWithCredential(appleAuthCredential);
    } catch (e) {
      if (e.code !== 'ERR_CANCELED') {
        Alert.alert('Apple Sign-In Failed', e.message);
      }
    }
    setLoading(false);
  };

  // ── Forgot Password ───────────────────────────────────────────────────────
  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Enter Email', 'Please enter your email address first.');
      return;
    }
    try {
      await auth().sendPasswordResetEmail(email.trim());
      Alert.alert('Email Sent', 'Check your inbox for a password reset link.');
    } catch (e) {
      Alert.alert('Error', e.message);
    }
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
          {/* Logo */}
          <View style={styles.logoWrap}>
            <Image source={require('../../../assets/icon.png')} style={styles.logo} />
            <Text style={styles.appName}>Pitaka</Text>
            <Text style={styles.tagline}>Your Personal Budget Tracker</Text>
          </View>

          {/* Email Input */}
          <View style={styles.form}>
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

            {/* Password Input */}
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                returnKeyType="done"
                onSubmitEditing={handleEmailLogin}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.showHide}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>

            {/* Forgot Password */}
            <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotWrap}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginBtn, loading && styles.btnDisabled]}
              onPress={handleEmailLogin}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color={COLORS.white} />
                : <Text style={styles.loginBtnText}>Log In</Text>
              }
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Buttons */}
          <View style={styles.socialButtons}>
            {/* Google */}
            <TouchableOpacity style={styles.socialBtn} onPress={handleGoogleLogin} disabled={loading}>
              <Text style={styles.socialBtnIcon}>G</Text>
              <Text style={styles.socialBtnText}>Google</Text>
            </TouchableOpacity>

            {/* Apple — iOS only */}
            {Platform.OS === 'ios' && (
              <TouchableOpacity style={[styles.socialBtn, styles.appleBtn]} onPress={handleAppleLogin} disabled={loading}>
                <Text style={[styles.socialBtnIcon, { color: COLORS.white }]}></Text>
                <Text style={[styles.socialBtnText, { color: COLORS.white }]}>Apple</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Register Link */}
          <View style={styles.registerWrap}>
            <Text style={styles.registerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 60 },

  logoWrap: { alignItems: 'center', marginBottom: 32 },
  logo: { width: 80, height: 80, borderRadius: 20, marginBottom: 12 },
  appName: {
    fontFamily: 'System', fontSize: 32, fontWeight: '800',
    color: COLORS.primary, letterSpacing: -0.5,
  },
  tagline: { fontSize: 14, color: COLORS.subtext, marginTop: 4 },

  form: { marginBottom: 24 },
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

  forgotWrap: { alignItems: 'flex-end', marginTop: 8 },
  forgotText: { color: COLORS.accent, fontSize: 13, fontWeight: '600' },

  loginBtn: {
    backgroundColor: COLORS.accent, borderRadius: 14,
    padding: 16, alignItems: 'center', marginTop: 20,
  },
  btnDisabled: { opacity: 0.6 },
  loginBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 24, gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#e2e8f0' },
  dividerText: { color: COLORS.subtext, fontSize: 13 },

  socialButtons: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  socialBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: 14, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#e2e8f0', backgroundColor: COLORS.white,
  },
  appleBtn: { backgroundColor: '#000', borderColor: '#000' },
  socialBtnIcon: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  socialBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.primary },

  registerWrap: { flexDirection: 'row', justifyContent: 'center', marginTop: 8 },
  registerText: { color: COLORS.subtext, fontSize: 14 },
  registerLink: { color: COLORS.accent, fontSize: 14, fontWeight: '700' },
});
