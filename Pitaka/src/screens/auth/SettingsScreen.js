import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Alert, ScrollView, ActivityIndicator, Image
} from 'react-native';
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { COLORS } from '../../constants/categories';

export default function SettingsScreen() {
  const [loading, setLoading] = useState(false);
  const user = auth().currentUser;

  // ── Sign Out ──────────────────────────────────────────────────────────────
  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out', style: 'destructive',
          onPress: async () => {
            try {
              await GoogleSignin.signOut().catch(() => {}); // Sign out Google if used
              await auth().signOut();
            } catch (e) {
              Alert.alert('Error', e.message);
            }
          }
        }
      ]
    );
  };

  // ── Delete Account ────────────────────────────────────────────────────────
  const handleDeleteAccount = async () => {
    Alert.alert(
      '⚠️ Delete Account',
      'This will permanently delete your account and all your data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account', style: 'destructive',
          onPress: () => confirmDelete()
        }
      ]
    );
  };

  const confirmDelete = async () => {
    setLoading(true);
    try {
      const user = auth().currentUser;
      // Delete the Firebase account
      await user.delete();
      // Auth state listener in App.js will redirect to Login automatically
    } catch (e) {
      // If recent login required (Apple/Google users)
      if (e.code === 'auth/requires-recent-login') {
        Alert.alert(
          'Re-authentication Required',
          'For security, please sign out and sign in again before deleting your account.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign Out', onPress: () => auth().signOut() }
          ]
        );
      } else {
        Alert.alert('Error', e.message);
      }
    }
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.displayName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || '?'}
          </Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{user?.displayName || 'User'}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
          {user?.emailVerified
            ? <Text style={styles.verifiedBadge}>✓ Email verified</Text>
            : <Text style={styles.unverifiedBadge}>⚠ Email not verified</Text>
          }
        </View>
      </View>

      {/* Account Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>

        <TouchableOpacity style={styles.menuItem} onPress={handleSignOut}>
          <Text style={styles.menuItemIcon}>🚪</Text>
          <Text style={styles.menuItemText}>Sign Out</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuItem, styles.menuItemDanger]}
          onPress={handleDeleteAccount}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color={COLORS.danger} style={{ marginRight: 12 }} />
            : <Text style={styles.menuItemIcon}>🗑️</Text>
          }
          <Text style={[styles.menuItemText, { color: COLORS.danger }]}>Delete Account</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.menuItem}>
          <Text style={styles.menuItemIcon}>📱</Text>
          <Text style={styles.menuItemText}>Version</Text>
          <Text style={styles.menuItemValue}>1.0.0</Text>
        </View>
        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuItemIcon}>🔒</Text>
          <Text style={styles.menuItemText}>Privacy Policy</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuItemIcon}>🆘</Text>
          <Text style={styles.menuItemText}>Support</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Delete Account Warning */}
      <View style={styles.warningCard}>
        <Text style={styles.warningTitle}>⚠️ Deleting your account</Text>
        <Text style={styles.warningText}>
          Deleting your account permanently removes all your transactions, budget plans, and savings data.
          This action cannot be undone.
        </Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary, padding: 24, paddingTop: 48,
  },
  headerTitle: { color: COLORS.white, fontSize: 24, fontWeight: 'bold' },

  profileCard: {
    backgroundColor: COLORS.white, margin: 16, borderRadius: 16,
    padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 4,
  },
  avatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: COLORS.white, fontSize: 22, fontWeight: '800' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 17, fontWeight: '700', color: COLORS.primary },
  profileEmail: { fontSize: 13, color: COLORS.subtext, marginTop: 2 },
  verifiedBadge: { fontSize: 12, color: COLORS.success, marginTop: 4, fontWeight: '600' },
  unverifiedBadge: { fontSize: 12, color: '#f59e0b', marginTop: 4, fontWeight: '600' },

  section: {
    backgroundColor: COLORS.white, margin: 16, marginTop: 0,
    borderRadius: 16, overflow: 'hidden',
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', color: COLORS.subtext,
    textTransform: 'uppercase', letterSpacing: 1,
    padding: 16, paddingBottom: 8,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', padding: 16,
    borderTopWidth: 1, borderTopColor: COLORS.lightGrey,
  },
  menuItemDanger: { backgroundColor: '#fff5f5' },
  menuItemIcon: { fontSize: 20, marginRight: 12 },
  menuItemText: { flex: 1, fontSize: 15, color: COLORS.text, fontWeight: '500' },
  menuItemArrow: { fontSize: 18, color: COLORS.subtext },
  menuItemValue: { fontSize: 14, color: COLORS.subtext },

  warningCard: {
    backgroundColor: '#fff5f5', margin: 16, borderRadius: 16,
    padding: 16, borderWidth: 1, borderColor: '#fecaca', marginBottom: 40,
  },
  warningTitle: { fontSize: 14, fontWeight: '700', color: COLORS.danger, marginBottom: 8 },
  warningText: { fontSize: 13, color: '#7f1d1d', lineHeight: 20 },
});
