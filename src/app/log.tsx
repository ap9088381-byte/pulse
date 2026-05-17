import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Pressable, ScrollView, Platform, TextInput } from 'react-native';
import { Smile, Coffee, Activity, Heart, Sparkles, Check, CheckSquare } from 'lucide-react-native';
import { useCycle } from '@/hooks/use-cycle-context';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from '@/components/themed-text';
import FadeInContainer from '@/components/fade-in-container';

const MOODS = [
  { mood: 'calm', label: 'Calm', emoji: '✨' },
  { mood: 'happy', label: 'Happy', emoji: '🌸' },
  { mood: 'tired', label: 'Tired', emoji: '💤' },
  { mood: 'sensitive', label: 'Sensitive', emoji: '💫' },
  { mood: 'energetic', label: 'Energetic', emoji: '⚡' },
];

const SYMPTOMS = [
  { name: 'Cramps', emoji: '🧸', color: '#F7A8B8' },
  { name: 'Headache', emoji: '💤', color: '#B8D8E8' },
  { name: 'Fatigue', emoji: '☁️', color: '#ECA1A6' },
  { name: 'Bloating', emoji: '🎈', color: '#D3C5E5' },
  { name: 'Backache', emoji: '🌿', color: '#B5E2C9' },
  { name: 'Anxiety', emoji: '🥺', color: '#FFF3B0' },
  { name: 'Brain Fog', emoji: '🔮', color: '#CBE4F9' },
  { name: 'Sweet Cravings', emoji: '🍰', color: '#FFD3B6' },
];

export default function LogScreen() {
  const { state, logMood, toggleSymptom, addHydration, resetHydration, saveReflection } = useCycle();
  const theme = useTheme();

  // Selected date is today's string
  const todayStr = '2026-05-17';
  
  const currentMoodLog = state.moodLogs[todayStr];
  const currentSymptoms = state.symptoms[todayStr] || [];

  const [notes, setNotes] = useState('');
  
  // Sync cloud loaded reflection notes into local input state
  useEffect(() => {
    if (state.reflections?.[todayStr] !== undefined) {
      setNotes(state.reflections[todayStr]);
    }
  }, [state.reflections, todayStr]);
  const [hydrationInput, setHydrationInput] = useState('');

  const handleAddHydration = () => {
    const amount = parseInt(hydrationInput);
    if (!isNaN(amount) && amount > 0) {
      addHydration(amount);
      setHydrationInput('');
    }
  };

  return (
    <FadeInContainer scrollable={true}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <ThemedText type="title">Daily Ritual Log</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">Record your morning reflection</ThemedText>
        </View>
        <View style={[styles.dateBadge, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="smallBold" themeColor="textSecondary">May 17, 2026</ThemedText>
        </View>
      </View>

      {/* 1. Mood Selector Emoji Cards */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">How is your heart today?</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">Select your emotional state</ThemedText>
      </View>
      
      <View style={styles.moodGrid}>
        {MOODS.map((m) => {
          const isSelected = currentMoodLog?.mood === m.mood;
          return (
            <Pressable
              key={m.mood}
              onPress={() => logMood(todayStr, m.mood, m.emoji)}
              style={({ pressed }) => [
                styles.moodCard,
                {
                  backgroundColor: theme.cardBg,
                  borderColor: isSelected ? theme.primary : theme.border,
                  shadowColor: isSelected ? theme.primary : theme.shadow,
                },
                isSelected && { shadowOpacity: 0.15, shadowRadius: 10, elevation: 4 },
                pressed && { opacity: 0.8 },
              ]}
            >
              <ThemedText style={styles.moodEmoji}>{m.emoji}</ThemedText>
              <ThemedText
                type="smallBold"
                style={[
                  styles.moodLabel,
                  { color: isSelected ? theme.primary : theme.textSecondary }
                ]}
              >
                {m.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {/* 2. Symptom Logger */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">Body Observations</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">Select any active symptoms</ThemedText>
      </View>

      <View style={[styles.symptomsCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <View style={styles.symptomsGrid}>
          {SYMPTOMS.map((symptom) => {
            const isSelected = currentSymptoms.some(
              (s) => s.toLowerCase() === symptom.name.toLowerCase() || 
                     s.toLowerCase().includes(symptom.name.toLowerCase())
            );
            return (
              <Pressable
                key={symptom.name}
                onPress={() => toggleSymptom(todayStr, symptom.name.toLowerCase())}
                style={({ pressed }) => [
                  styles.symptomBubble,
                  {
                    backgroundColor: isSelected ? symptom.color + '20' : theme.backgroundElement,
                    borderColor: isSelected ? symptom.color : 'transparent',
                  },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <View style={[styles.emojiCircle, { backgroundColor: isSelected ? symptom.color + '40' : theme.cardBg }]}>
                  <ThemedText style={styles.emojiText}>{symptom.emoji}</ThemedText>
                </View>
                <ThemedText
                  type="smallBold"
                  style={[
                    styles.symptomText,
                    { color: isSelected ? theme.text : theme.textSecondary },
                  ]}
                >
                  {symptom.name}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 3. Detailed Hydration Logger */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">Hydration Logger</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">Track your purity flow</ThemedText>
      </View>

      <View style={[styles.hydrationCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <View style={styles.hydrationHeader}>
          <Coffee size={20} color={theme.secondary} style={{ marginRight: 10 }} />
          <View style={{ flex: 1 }}>
            <ThemedText type="defaultBold">Current logged water</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">Target: {state.hydrationTarget}ml</ThemedText>
          </View>
          <ThemedText type="subtitle" style={{ color: theme.secondary, fontWeight: '700' }}>
            {state.hydration}ml
          </ThemedText>
        </View>

        <View style={styles.hydrationInputRow}>
          <TextInput
            placeholder="Custom amount (ml)"
            placeholderTextColor={theme.textSecondary}
            keyboardType="number-pad"
            value={hydrationInput}
            onChangeText={setHydrationInput}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
              },
            ]}
          />
          <Pressable
            onPress={handleAddHydration}
            style={({ pressed }) => [
              styles.addInputButton,
              { backgroundColor: theme.secondary },
              pressed && { opacity: 0.9 },
            ]}
          >
            <ThemedText type="smallBold" style={{ color: '#FFFFFF' }}>
              Add
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={resetHydration}
            style={({ pressed }) => [
              styles.resetButton,
              { borderColor: theme.border },
              pressed && { opacity: 0.7 },
            ]}
          >
            <ThemedText type="caption" themeColor="textSecondary">
              Reset
            </ThemedText>
          </Pressable>
        </View>
      </View>

      {/* 4. Wellness Notes journal */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">Morning Introspection Notes</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">Write down your reflections</ThemedText>
      </View>

      <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <TextInput
          placeholder="Today, I feel aligned when I..."
          placeholderTextColor={theme.textSecondary}
          multiline
          numberOfLines={4}
          value={notes}
          onChangeText={setNotes}
          style={[
            styles.textarea,
            {
              color: theme.text,
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}
        />
        <Pressable
          onPress={async () => {
            await saveReflection(todayStr, notes);
            alert('Reflection journal saved to Firebase! Have a beautiful day!');
          }}
          style={({ pressed }) => [
            styles.saveButton,
            { backgroundColor: theme.primary },
            pressed && { opacity: 0.9 },
          ]}
        >
          <ThemedText type="defaultBold" style={{ color: '#FFFFFF' }}>
            Save Reflections
          </ThemedText>
        </Pressable>
      </View>
    </FadeInContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  dateBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  moodCard: {
    flex: 1,
    minWidth: 80,
    borderRadius: 20,
    borderWidth: 1.5,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  moodEmoji: {
    fontSize: 26,
    marginBottom: 6,
  },
  moodLabel: {
    fontSize: 12,
  },
  symptomsCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  symptomsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  symptomBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    width: Platform.OS === 'web' ? '23%' : '48%',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  emojiCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  emojiText: {
    fontSize: 14,
  },
  symptomText: {
    fontSize: 12,
    fontWeight: '600',
  },
  hydrationCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  hydrationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  hydrationInputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 2,
    height: 44,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
    ...Platform.select({
      web: {
        outlineStyle: 'none' as any,
      },
    }),
  },
  addInputButton: {
    flex: 1,
    height: 44,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetButton: {
    height: 44,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 20,
  },
  textarea: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    fontSize: 14,
    height: 100,
    textAlignVertical: 'top',
    marginBottom: 14,
    ...Platform.select({
      web: {
        outlineStyle: 'none' as any,
      },
    }),
  },
  saveButton: {
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
});
