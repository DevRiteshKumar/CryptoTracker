import { Link, Redirect } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function SignupScreen() {
  const { status, signUp } = useAuth();
  const colorScheme = useColorScheme() ?? 'light';
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isDark = colorScheme === 'dark';
  const sheetBg = isDark ? '#1e293b' : '#ffffff';
  const inputBg = isDark ? 'rgba(51,65,85,0.5)' : 'rgba(241,245,249,0.9)';
  const inputColor = Colors[colorScheme].text;
  const inputPlaceholder = isDark ? '#94a3b8' : '#64748b';
  const linkColor = '#f59e0b';
  const cardBorder = isDark ? 'rgba(148,163,184,0.15)' : 'rgba(0,0,0,0.06)';

  if (status === 'authenticated') {
    return <Redirect href="/(tabs)" />;
  }

  const handleSubmit = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }
    try {
      setSubmitting(true);
      await signUp(email.trim().toLowerCase(), password);
    } catch (e: unknown) {
      Alert.alert(
        'Sign up failed',
        e instanceof Error ? e.message : 'Something went wrong. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      {/* Same dark background + branding as login */}
      <View style={[styles.bgLayer, isDark && styles.bgLayerDark]}>
        <View style={styles.orb1} />
        <View style={styles.orb2} />
        <View style={styles.orb3} />
        <View style={[styles.brandBlock, { paddingTop: insets.top + 48 }]}>
          <View style={styles.logoRing}>
            <View style={styles.logoInner}>
              <ThemedText style={styles.logoChar}>🚀</ThemedText>
            </View>
          </View>
          <ThemedText style={styles.appName}>CryptoTracker</ThemedText>
          <ThemedText style={styles.tagline}>Create your account in a minute</ThemedText>
        </View>
      </View>

      <KeyboardAvoidingView
        style={[styles.keyboard, { backgroundColor: sheetBg }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.sheetScroll,
            { paddingBottom: insets.bottom + 32, flexGrow: 1 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={[styles.sheet, { backgroundColor: sheetBg, borderColor: cardBorder }]}>
            <View style={styles.accentStrip} />
            <View style={styles.handle} />
            <ThemedText style={styles.sheetTitle}>Create account</ThemedText>
            <ThemedText style={styles.sheetSubtitle}>
              Track crypto prices and manage your watchlist
            </ThemedText>

            <View style={[styles.inputBox, { backgroundColor: inputBg }]}>
              <TextInput
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                placeholder="Email address"
                placeholderTextColor={inputPlaceholder}
                value={email}
                onChangeText={setEmail}
                style={[styles.input, { color: inputColor }]}
              />
            </View>
            <View style={[styles.inputBox, { backgroundColor: inputBg }]}>
              <TextInput
                secureTextEntry
                placeholder="Password"
                placeholderTextColor={inputPlaceholder}
                value={password}
                onChangeText={setPassword}
                style={[styles.input, { color: inputColor }]}
              />
            </View>
            <View style={[styles.inputBox, { backgroundColor: inputBg }]}>
              <TextInput
                secureTextEntry
                placeholder="Confirm password"
                placeholderTextColor={inputPlaceholder}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                style={[styles.input, { color: inputColor }]}
              />
            </View>

            <TouchableOpacity
              style={[styles.cta, submitting && styles.ctaDisabled]}
              disabled={submitting}
              onPress={handleSubmit}
              activeOpacity={0.9}>
              <ThemedText style={styles.ctaText}>
                {submitting ? 'Creating account...' : 'Sign up'}
              </ThemedText>
            </TouchableOpacity>

            <View style={styles.footer}>
              <ThemedText style={styles.footerLabel}>Already have an account? </ThemedText>
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <ThemedText style={[styles.footerLink, { color: linkColor }]}>Sign in</ThemedText>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  keyboard: {
    flex: 1,
  },
  bgLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '50%',
    backgroundColor: '#0f172a',
    overflow: 'hidden',
  },
  bgLayerDark: {
    backgroundColor: '#020617',
  },
  orb1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(245,158,11,0.12)',
    top: -60,
    right: -80,
  },
  orb2: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(59,130,246,0.1)',
    top: 100,
    left: -50,
  },
  orb3: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(34,197,94,0.08)',
    bottom: 20,
    right: 60,
  },
  brandBlock: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: 'rgba(245,158,11,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(245,158,11,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoChar: {
    fontSize: 36,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 8,
    letterSpacing: 0.3,
  },
  scrollView: {
    flex: 1,
  },
  sheetScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 0,
    paddingBottom: 22,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 24,
    shadowOpacity: 0.12,
    elevation: 16,
  },
  accentStrip: {
    height: 3,
    width: '100%',
    backgroundColor: '#f59e0b',
    marginBottom: 10,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(148,163,184,0.4)',
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 2,
  },
  sheetSubtitle: {
    fontSize: 13,
    opacity: 0.7,
    marginBottom: 20,
  },
  inputBox: {
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  input: {
    fontSize: 16,
    paddingVertical: 14,
    paddingHorizontal: 0,
  },
  cta: {
    backgroundColor: '#f59e0b',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#f59e0b',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    shadowOpacity: 0.35,
    elevation: 8,
  },
  ctaDisabled: {
    opacity: 0.7,
  },
  ctaText: {
    color: '#1c1917',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  footerLabel: {
    fontSize: 15,
    opacity: 0.85,
  },
  footerLink: {
    fontSize: 15,
    fontWeight: '600',
  },
});
