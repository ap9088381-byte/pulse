import React, { useState } from 'react';
import { StyleSheet, View, Pressable, ScrollView, Platform, Switch, ActivityIndicator, TextInput } from 'react-native';
import { User, Heart, Settings, Bell, CircleAlert, Sparkles, Sliders, Moon } from 'lucide-react-native';
import { useCycle } from '@/hooks/use-cycle-context';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/hooks/use-auth-context';
import { ThemedText } from '@/components/themed-text';
import FadeInContainer from '@/components/fade-in-container';

export default function ProfileScreen() {
  const { state, updateCycleSettings, setCurrentDay } = useCycle();
  const { user, loading, signIn, signUp, signOut } = useAuth();
  const theme = useTheme();

  // Settings states
  const [cycleVal, setCycleVal] = useState(state.cycleLength);
  const [periodVal, setPeriodVal] = useState(state.periodLength);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Authentication states
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const incrementCycle = () => {
    const newVal = Math.min(40, cycleVal + 1);
    setCycleVal(newVal);
    updateCycleSettings(newVal, periodVal);
  };

  const decrementCycle = () => {
    const newVal = Math.max(20, cycleVal - 1);
    setCycleVal(newVal);
    updateCycleSettings(newVal, periodVal);
  };

  const incrementPeriod = () => {
    const newVal = Math.min(10, periodVal + 1);
    setPeriodVal(newVal);
    updateCycleSettings(cycleVal, newVal);
  };

  const decrementPeriod = () => {
    const newVal = Math.max(3, periodVal - 1);
    setPeriodVal(newVal);
    updateCycleSettings(cycleVal, newVal);
  };

  const handleDayChange = (day: number) => {
    setCurrentDay(day);
  };

  const handleAuth = async () => {
    setAuthError('');
    if (!email || !password) {
      setAuthError('Please fill in all fields.');
      return;
    }
    if (isRegistering && password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      if (isRegistering) {
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
    } catch (err: any) {
      let friendlyMessage = err.message || 'An error occurred during authentication.';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        friendlyMessage = 'Invalid email or password.';
      } else if (err.code === 'auth/email-already-in-use') {
        friendlyMessage = 'This email is already registered.';
      } else if (err.code === 'auth/weak-password') {
        friendlyMessage = 'Password should be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        friendlyMessage = 'Please enter a valid email address.';
      }
      setAuthError(friendlyMessage);
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  // ─── AUTHENTICATION SCREEN ───
  if (!user) {
    return (
      <FadeInContainer scrollable={true}>
        <View style={styles.authContainer}>
          {/* Brand/Header */}
          <View style={styles.authHeader}>
            <View style={[styles.logoCircle, { backgroundColor: theme.primary + '15', borderColor: theme.primary }]}>
              <Heart size={44} color={theme.primary} strokeWidth={1.5} />
            </View>
            <ThemedText type="title" style={styles.authTitle}>Pulse Sanctum</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary" style={styles.authSubtitle}>
              Connect to your personalized biometric safe and sync your biological patterns.
            </ThemedText>
          </View>

          {/* Form Card */}
          <View style={[styles.authCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
            <ThemedText type="subtitle" style={styles.formTitle}>
              {isRegistering ? 'Create Your Account' : 'Sign In'}
            </ThemedText>

            {authError ? (
              <View style={[styles.errorBadge, { backgroundColor: '#FFF0F2', borderColor: '#FFCCD3' }]}>
                <ThemedText type="smallBold" style={{ color: '#E11D48', textAlign: 'center' }}>
                  {authError}
                </ThemedText>
              </View>
            ) : null}

            <View style={styles.inputGroup}>
              <ThemedText type="smallBold" themeColor="textSecondary" style={styles.inputLabel}>
                Email Address
              </ThemedText>
              <TextInput
                placeholder="you@domain.com"
                placeholderTextColor={theme.textSecondary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[
                  styles.authInput,
                  {
                    color: theme.text,
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText type="smallBold" themeColor="textSecondary" style={styles.inputLabel}>
                Password
              </ThemedText>
              <TextInput
                placeholder="••••••••"
                placeholderTextColor={theme.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                style={[
                  styles.authInput,
                  {
                    color: theme.text,
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>

            {isRegistering ? (
              <View style={styles.inputGroup}>
                <ThemedText type="smallBold" themeColor="textSecondary" style={styles.inputLabel}>
                  Confirm Password
                </ThemedText>
                <TextInput
                  placeholder="••••••••"
                  placeholderTextColor={theme.textSecondary}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  style={[
                    styles.authInput,
                    {
                      color: theme.text,
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.border,
                    },
                  ]}
                />
              </View>
            ) : null}

            <Pressable
              onPress={handleAuth}
              disabled={authLoading}
              style={({ pressed }) => [
                styles.authButton,
                { backgroundColor: theme.primary },
                pressed && { opacity: 0.9 },
                authLoading && { opacity: 0.7 }
              ]}
            >
              {authLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <ThemedText type="defaultBold" style={{ color: '#FFFFFF' }}>
                  {isRegistering ? 'Begin Your Journey' : 'Enter Sanctum'}
                </ThemedText>
              )}
            </Pressable>

            {/* Toggle Sign In / Sign Up */}
            <Pressable
              onPress={() => {
                setIsRegistering(!isRegistering);
                setAuthError('');
              }}
              style={styles.togglePressable}
            >
              <ThemedText type="caption" themeColor="textSecondary">
                {isRegistering ? 'Already have an account? ' : "Don't have an account? "}
                <ThemedText type="caption" style={{ color: theme.primary, fontWeight: '700' }}>
                  {isRegistering ? 'Sign In' : 'Create Account'}
                </ThemedText>
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </FadeInContainer>
    );
  }

  // ─── AUTHENTICATED PROFILE SCREEN ───
  return (
    <FadeInContainer scrollable={true}>
      {/* Header Profile Box */}
      <View style={styles.headerBox}>
        <View style={[styles.avatarBox, { backgroundColor: theme.primary + '20', borderColor: theme.primary }]}>
          <User size={36} color={theme.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <ThemedText type="subtitle" style={styles.profileName}>
            {user.email?.split('@')[0] || 'Sanctum Member'}
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            {user.email}
          </ThemedText>
        </View>
        <Pressable style={[styles.premiumBadge, { backgroundColor: theme.secondary + '20' }]}>
          <Sparkles size={12} color={theme.secondary} style={{ marginRight: 4 }} />
          <ThemedText type="caption" style={{ color: '#6A9EC0', fontWeight: '700' }}>Bloom Gold</ThemedText>
        </Pressable>
      </View>

      {/* 1. Cycle Settings Adjustments */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">Cycle Parameters</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">Adjust biological intervals</ThemedText>
      </View>

      <View style={[styles.settingsCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        {/* Cycle Length Adjust */}
        <View style={styles.controlRow}>
          <View style={{ flex: 1 }}>
            <ThemedText type="defaultBold">Cycle Length</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">Standard distance between flow begins</ThemedText>
          </View>
          <View style={styles.stepperContainer}>
            <Pressable onPress={decrementCycle} style={[styles.stepperButton, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">-</ThemedText>
            </Pressable>
            <ThemedText type="defaultBold" style={styles.stepperValue}>{cycleVal} days</ThemedText>
            <Pressable onPress={incrementCycle} style={[styles.stepperButton, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">+</ThemedText>
            </Pressable>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Period Length Adjust */}
        <View style={styles.controlRow}>
          <View style={{ flex: 1 }}>
            <ThemedText type="defaultBold">Period Length</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">Average duration of active flow</ThemedText>
          </View>
          <View style={styles.stepperContainer}>
            <Pressable onPress={decrementPeriod} style={[styles.stepperButton, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">-</ThemedText>
            </Pressable>
            <ThemedText type="defaultBold" style={styles.stepperValue}>{periodVal} days</ThemedText>
            <Pressable onPress={incrementPeriod} style={[styles.stepperButton, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">+</ThemedText>
            </Pressable>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Mock Cycle Day Shifter for demonstration */}
        <View style={styles.controlRow}>
          <View style={{ flex: 1 }}>
            <ThemedText type="defaultBold">Shift Mock Day</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">Cycle simulator (testing only)</ThemedText>
          </View>
          <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.daysScroll}>
            {[1, 5, 8, 12, 15, 20, 25].map((d) => (
              <Pressable
                key={d}
                onPress={() => handleDayChange(d)}
                style={[
                  styles.daySelectBtn,
                  {
                    backgroundColor: state.currentDay === d ? theme.primary : theme.backgroundElement,
                  },
                ]}
              >
                <ThemedText
                  type="caption"
                  style={[
                    styles.daySelectText,
                    { color: state.currentDay === d ? '#FFFFFF' : theme.text }
                  ]}
                >
                  Day {d}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* 2. Notifications & Settings */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">Daily Ritual Settings</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">Customize alerts & styling</ThemedText>
      </View>

      <View style={[styles.settingsCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        {/* Notifications Switch */}
        <View style={styles.switchRow}>
          <View style={styles.switchLabelCol}>
            <Bell size={18} color={theme.primary} style={{ marginRight: 10 }} />
            <View>
              <ThemedText type="defaultBold">Morning Reminders</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">Gentle alerts for hydration & mood</ThemedText>
            </View>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: '#E0E0E0', true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={styles.divider} />

        {/* Theme Toggling explanation switch */}
        <View style={styles.switchRow}>
          <View style={styles.switchLabelCol}>
            <Moon size={18} color={theme.secondary} style={{ marginRight: 10 }} />
            <View>
              <ThemedText type="defaultBold">Peaceful Sunset Mode</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">Enable dark-mode aesthetics</ThemedText>
            </View>
          </View>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            trackColor={{ false: '#E0E0E0', true: theme.secondary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* 3. Support & Bio Security */}
      <View style={[styles.detailsCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <View style={styles.detailsRow}>
          <CircleAlert size={20} color={theme.primary} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <ThemedText type="smallBold">Aura Data Protection Guarantee</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 2, lineHeight: 15 }}>
              Your biological logs, thoughts, and symptoms are fully encrypted on-device. Soft Bloom respects your sanctity; we never sell or share biometric information.
            </ThemedText>
          </View>
        </View>
      </View>

      {/* 4. Sign Out Button */}
      <Pressable
        onPress={signOut}
        style={({ pressed }) => [
          styles.signOutButton,
          { borderColor: theme.border, backgroundColor: theme.cardBg },
          pressed && { opacity: 0.8 }
        ]}
      >
        <ThemedText type="defaultBold" style={{ color: theme.primary }}>
          Sign Out of Sanctum
        </ThemedText>
      </Pressable>
    </FadeInContainer>
  );
}

const styles = StyleSheet.create({
  headerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 16,
  },
  avatarBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 2,
    textTransform: 'capitalize',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  settingsCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperValue: {
    width: 64,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#F5ECE8',
    marginVertical: 16,
  },
  daysScroll: {
    gap: 6,
    paddingVertical: 4,
  },
  daySelectBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 6,
  },
  daySelectText: {
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabelCol: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailsCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 24,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  signOutButton: {
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 36,
  },
  // Auth specific styles
  authContainer: {
    paddingVertical: 20,
    alignItems: 'stretch',
  },
  authHeader: {
    alignItems: 'center',
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  authTitle: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 8,
  },
  authSubtitle: {
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 320,
  },
  authCard: {
    borderRadius: 28,
    borderWidth: 1,
    padding: 24,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  errorBadge: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 12,
    marginBottom: 6,
  },
  authInput: {
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 14,
    ...Platform.select({
      web: {
        outlineStyle: 'none' as any,
      },
    }),
  },
  authButton: {
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  togglePressable: {
    marginTop: 20,
    alignItems: 'center',
  },
});
