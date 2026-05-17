import React from 'react';
import { StyleSheet, View, Pressable, Platform, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { Droplet, Sparkles, Heart, ChevronRight, Activity, Calendar as CalendarIcon } from 'lucide-react-native';
import { useCycle } from '@/hooks/use-cycle-context';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from '@/components/themed-text';
import FadeInContainer from '@/components/fade-in-container';
import Animated, { useAnimatedStyle, withSpring, withTiming, interpolateColor } from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const TRACKER_SIZE = width * 0.58 > 230 ? 230 : width * 0.58;
const RADIUS = (TRACKER_SIZE - 20) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function HomeScreen() {
  const { 
    state, 
    addHydration, 
    getPhaseForDay, 
    getPhaseColor, 
    getPhaseDescription 
  } = useCycle();
  
  const theme = useTheme();
  
  const currentPhase = getPhaseForDay(state.currentDay);
  const phaseColor = getPhaseColor(currentPhase);
  const phaseDescription = getPhaseDescription(currentPhase);

  // Dynamic progress calculations
  const cycleProgress = state.currentDay / state.cycleLength;
  const strokeDashoffset = CIRCUMFERENCE - cycleProgress * CIRCUMFERENCE;

  const hydrationProgress = Math.min(1, state.hydration / state.hydrationTarget);

  // Reanimated style for the hydration progress bar
  const hydrationBarAnim = useAnimatedStyle(() => {
    return {
      width: `${withSpring(hydrationProgress * 100, { damping: 15 })}%`,
    };
  });

  // Reanimated style for circular tracker scaling on load
  const circleScaleAnim = useAnimatedStyle(() => {
    return {
      transform: [{ scale: withSpring(1, { damping: 12 }) }],
    };
  });

  // Generating a weekly calendar strip
  const getWeeklyDays = () => {
    const days = [];
    const today = new Date();
    // Start from 3 days ago to 3 days ahead to center today
    for (let i = -3; i <= 3; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      
      // Calculate cycle day relative to today for mock display
      let relativeCycleDay = state.currentDay + i;
      if (relativeCycleDay <= 0) relativeCycleDay = state.cycleLength + relativeCycleDay;
      if (relativeCycleDay > state.cycleLength) relativeCycleDay = relativeCycleDay - state.cycleLength;

      days.push({
        name: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        dateNum: d.getDate(),
        isToday: i === 0,
        cycleDay: relativeCycleDay,
        phase: getPhaseForDay(relativeCycleDay),
      });
    }
    return days;
  };

  const weeklyDays = getWeeklyDays();

  // Get fertility rating
  const getFertilityRating = (phase: string) => {
    if (phase === 'Ovulation') return 'Peak Fertility';
    if (phase === 'Follicular') return 'High Fertility';
    return 'Low Fertility';
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return {
        title: 'Good morning, Beautiful',
        subtitle: 'Your daily morning wellness ritual',
        message: 'Breathe in, find your center. Your body is flowing through the ',
        action: 'Embrace gentle movement.',
        badge: 'Morning Ritual',
      };
    } else if (hour >= 12 && hour < 17) {
      return {
        title: 'Good afternoon, Beautiful',
        subtitle: 'Your peaceful midday wellness check',
        message: 'Breathe out, release tension. Your body is flowing through the ',
        action: 'Embrace a calm, steady flow.',
        badge: 'Midday Pause',
      };
    } else if (hour >= 17 && hour < 22) {
      return {
        title: 'Good evening, Beautiful',
        subtitle: 'Your soothing evening reflection ritual',
        message: 'Settle down, turn inward. Your body is flowing through the ',
        action: 'Embrace cozy restoration.',
        badge: 'Evening Wind-down',
      };
    } else {
      return {
        title: 'Good night, Beautiful',
        subtitle: 'Your peaceful night rest preparation',
        message: 'Close your eyes, find perfect peace. Your body is flowing through the ',
        action: 'Rest deeply tonight.',
        badge: 'Night Sanctum',
      };
    }
  };

  const greeting = getGreeting();

  return (
    <FadeInContainer scrollable={true}>
      {/* 1. Header greeting */}
      <View style={styles.header}>
        <View>
          <ThemedText type="title" style={styles.appTitle}>Soft Bloom</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">{greeting.subtitle}</ThemedText>
        </View>
        <Pressable style={[styles.ritualBadge, { backgroundColor: theme.backgroundElement }]}>
          <Sparkles size={14} color={theme.primary} style={{ marginRight: 4 }} />
          <ThemedText type="caption" style={{ color: theme.primary, fontWeight: '600' }}>
            {greeting.badge}
          </ThemedText>
        </Pressable>
      </View>

      {/* 2. Pastel Gradient Hero Greeting */}
      <LinearGradient
        colors={[
          Platform.OS === 'web' ? 'rgba(247, 168, 184, 0.18)' : 'rgba(247, 168, 184, 0.15)',
          Platform.OS === 'web' ? 'rgba(184, 216, 232, 0.18)' : 'rgba(184, 216, 232, 0.12)',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroCard, { borderColor: theme.border }]}
      >
        <View style={styles.heroContent}>
          <Heart size={20} color={theme.primary} style={{ marginBottom: 6 }} />
          <ThemedText type="subtitle" style={styles.heroTitle}>{greeting.title}</ThemedText>
          <ThemedText type="default" style={styles.heroText}>
            {greeting.message}<ThemedText type="defaultBold" style={{ color: theme.primary }}>{currentPhase} Phase</ThemedText> today. {greeting.action}
          </ThemedText>
        </View>
      </LinearGradient>

      {/* 3. Weekly Calendar Strip */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">Your Cycle Strip</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">Current flow window</ThemedText>
      </View>
      <View style={[styles.calendarStrip, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        {weeklyDays.map((day, idx) => {
          const dayPhaseColor = getPhaseColor(day.phase);
          const isMenstrual = day.phase === 'Menstrual';
          const isOvulating = day.phase === 'Ovulation';
          
          return (
            <View key={idx} style={styles.calendarDayWrapper}>
              <ThemedText type="caption" themeColor="textSecondary" style={styles.dayOfWeek}>
                {day.name}
              </ThemedText>
              <View
                style={[
                  styles.dayBubble,
                  day.isToday && {
                    backgroundColor: theme.primary,
                    borderColor: theme.primary,
                  },
                  !day.isToday && {
                    backgroundColor: theme.backgroundElement,
                    borderColor: 'transparent',
                  },
                ]}
              >
                <ThemedText
                  type="smallBold"
                  style={[
                    styles.dayNumText,
                    day.isToday ? { color: '#FFFFFF' } : { color: theme.text },
                  ]}
                >
                  {day.dateNum}
                </ThemedText>
              </View>
              {/* Dot Indicators */}
              {(isMenstrual || isOvulating) && (
                <View
                  style={[
                    styles.dayDot,
                    { backgroundColor: dayPhaseColor },
                  ]}
                />
              )}
            </View>
          );
        })}
      </View>

      {/* 4. Animated Circular Cycle Tracker */}
      <View style={styles.trackerContainer}>
        <Animated.View style={[styles.trackerBox, circleScaleAnim]}>
          <Svg width={TRACKER_SIZE} height={TRACKER_SIZE} style={styles.svg}>
            <Defs>
              <SvgGradient id="circleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={theme.primary} />
                <Stop offset="100%" stopColor={theme.secondary} />
              </SvgGradient>
            </Defs>
            {/* Background Circle */}
            <Circle
              cx={TRACKER_SIZE / 2}
              cy={TRACKER_SIZE / 2}
              r={RADIUS}
              stroke={theme.backgroundElement}
              strokeWidth={10}
              fill="transparent"
            />
            {/* Progress Arc */}
            <Circle
              cx={TRACKER_SIZE / 2}
              cy={TRACKER_SIZE / 2}
              r={RADIUS}
              stroke="url(#circleGrad)"
              strokeWidth={10}
              fill="transparent"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${TRACKER_SIZE / 2} ${TRACKER_SIZE / 2})`}
            />
          </Svg>
          {/* Inner Content */}
          <View style={[styles.trackerInner, { backgroundColor: theme.cardBg }]}>
            <Heart size={20} color={theme.primary} style={{ marginBottom: 4 }} />
            <ThemedText type="caption" themeColor="textSecondary" style={styles.innerSubtitle}>
              DAY
            </ThemedText>
            <ThemedText type="title" style={styles.innerDayNum}>
              {state.currentDay}
            </ThemedText>
            <ThemedText type="smallBold" style={{ color: theme.primary, textAlign: 'center' }}>
              {currentPhase} Phase
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary" style={styles.fertilityText}>
              {getFertilityRating(currentPhase)}
            </ThemedText>
          </View>
        </Animated.View>

        <View style={[styles.phaseDetailCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
          <View style={[styles.colorIndicator, { backgroundColor: phaseColor }]} />
          <View style={{ flex: 1 }}>
            <ThemedText type="smallBold">{currentPhase} Phase Ritual</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: 2 }}>
              {phaseDescription}
            </ThemedText>
          </View>
        </View>
      </View>

      {/* 5. Countdown Card with Gradient Progress Bar */}
      <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <View style={styles.cardHeader}>
          <CalendarIcon size={18} color={theme.primary} style={{ marginRight: 8 }} />
          <ThemedText type="accentHeading" style={{ flex: 1 }}>Next Period Countdown</ThemedText>
        </View>
        <View style={styles.countdownRow}>
          <ThemedText type="subtitle" style={styles.countdownNumber}>
            {state.nextPeriodDays}
          </ThemedText>
          <ThemedText type="default" style={styles.countdownLabel}>
            days remaining
          </ThemedText>
        </View>
        
        {/* Gradient Progress Bar */}
        <View style={[styles.progressBarBg, { backgroundColor: theme.backgroundElement }]}>
          <LinearGradient
            colors={[theme.secondary, theme.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressBarFill, { width: `${(state.currentDay / state.cycleLength) * 100}%` }]}
          />
        </View>
        <View style={styles.progressLabels}>
          <ThemedText type="caption" themeColor="textSecondary">Day {state.currentDay}</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">Day {state.cycleLength}</ThemedText>
        </View>
      </View>

      {/* 6. Hydration Tracker with animated progress bar */}
      <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <View style={styles.cardHeader}>
          <Droplet size={18} color={theme.secondary} style={{ marginRight: 8 }} />
          <ThemedText type="accentHeading" style={{ flex: 1 }}>Daily Hydration</ThemedText>
          <ThemedText type="smallBold" style={{ color: theme.secondary }}>
            {state.hydration}ml / {state.hydrationTarget}ml
          </ThemedText>
        </View>

        {/* Animated Progress Bar */}
        <View style={[styles.progressBarBg, { backgroundColor: theme.backgroundElement }]}>
          <Animated.View
            style={[
              styles.progressBarFill,
              { backgroundColor: theme.secondary },
              hydrationBarAnim
            ]}
          />
        </View>

        <View style={styles.hydrationButtons}>
          <Pressable
            onPress={() => addHydration(250)}
            style={({ pressed }) => [
              styles.logButton,
              { backgroundColor: theme.backgroundElement },
              pressed && { opacity: 0.8 },
            ]}
          >
            <ThemedText type="caption" style={{ color: theme.secondary, fontWeight: '600' }}>
              + 250ml
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={() => addHydration(500)}
            style={({ pressed }) => [
              styles.logButton,
              { backgroundColor: theme.secondary },
              pressed && { opacity: 0.8 },
            ]}
          >
            <ThemedText type="caption" style={{ color: '#FFFFFF', fontWeight: '600' }}>
              + 500ml
            </ThemedText>
          </Pressable>
        </View>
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
  appTitle: {
    fontSize: 26,
    fontWeight: '700',
  },
  ritualBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  heroCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    marginBottom: 24,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(8px)',
      },
    }),
  },
  heroContent: {
    alignItems: 'flex-start',
  },
  heroTitle: {
    fontSize: 20,
    marginBottom: 6,
  },
  heroText: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.9,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  calendarStrip: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 24,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 24,
  },
  calendarDayWrapper: {
    alignItems: 'center',
  },
  dayOfWeek: {
    fontSize: 11,
    marginBottom: 6,
    fontWeight: '500',
  },
  dayBubble: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  dayNumText: {
    fontSize: 13,
  },
  dayDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 6,
  },
  trackerContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  trackerBox: {
    width: TRACKER_SIZE,
    height: TRACKER_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  svg: {
    position: 'absolute',
  },
  trackerInner: {
    width: TRACKER_SIZE - 24,
    height: TRACKER_SIZE - 24,
    borderRadius: (TRACKER_SIZE - 24) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: 'rgba(0, 0, 0, 0.03)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 2,
  },
  innerSubtitle: {
    fontSize: 10,
    letterSpacing: 1.5,
  },
  innerDayNum: {
    fontSize: 42,
    lineHeight: 46,
    fontWeight: '700',
    marginVertical: 2,
  },
  fertilityText: {
    fontSize: 11,
    marginTop: 2,
  },
  phaseDetailCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    width: '100%',
  },
  colorIndicator: {
    width: 12,
    height: 38,
    borderRadius: 6,
    marginRight: 14,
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 14,
  },
  countdownNumber: {
    fontSize: 36,
    fontWeight: '700',
    color: '#F7A8B8',
    marginRight: 8,
  },
  countdownLabel: {
    fontSize: 14,
    opacity: 0.8,
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  hydrationButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
  },
  logButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
