import React from 'react';
import { StyleSheet, View, ScrollView, Platform, Dimensions } from 'react-native';
import { Sparkles, Calendar, TrendingUp, Heart, Star, Compass, Wind } from 'lucide-react-native';
import { useCycle } from '@/hooks/use-cycle-context';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from '@/components/themed-text';
import FadeInContainer from '@/components/fade-in-container';

const { width } = Dimensions.get('window');

export default function InsightsScreen() {
  const { state, getPhaseForDay, getPhaseColor, getPhaseDescription } = useCycle();
  const theme = useTheme();

  const currentPhase = getPhaseForDay(state.currentDay);
  const currentPhaseColor = getPhaseColor(currentPhase);

  // Health scores based on current phase
  const getPhaseMetrics = (phase: string) => {
    switch (phase) {
      case 'Menstrual':
        return { energy: 40, focus: 65, calm: 85, active: 'Rest, gentle stretching, yoga' };
      case 'Follicular':
        return { energy: 75, focus: 80, calm: 70, active: 'Strength training, cardio' };
      case 'Ovulation':
        return { energy: 95, focus: 90, calm: 60, active: 'HIIT, dancing, intense flow' };
      case 'Luteal':
        return { energy: 55, focus: 70, calm: 80, active: 'Pilates, walking, nesting' };
      default:
        return { energy: 70, focus: 75, calm: 75, active: 'Balanced movement' };
    }
  };

  const metrics = getPhaseMetrics(currentPhase);

  return (
    <FadeInContainer scrollable={true}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <ThemedText type="title">Wellness Insights</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">Harmonize with your body's rhythm</ThemedText>
        </View>
        <View style={[styles.insightsBadge, { backgroundColor: theme.primary + '15' }]}>
          <TrendingUp size={14} color={theme.primary} style={{ marginRight: 4 }} />
          <ThemedText type="smallBold" style={{ color: theme.primary }}>Cycle Analysis</ThemedText>
        </View>
      </View>

      {/* 1. Cycle Health Score Overview */}
      <View style={[styles.overviewCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <ThemedText type="accentHeading" style={{ marginBottom: 12 }}>May Summary</ThemedText>
        
        <View style={styles.metricsRow}>
          <View style={styles.metricCol}>
            <ThemedText type="title" style={{ color: theme.primary, fontSize: 24 }}>28 days</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">Cycle Length</ThemedText>
          </View>
          <View style={styles.metricCol}>
            <ThemedText type="title" style={{ color: theme.secondary, fontSize: 24 }}>5 days</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">Active Period</ThemedText>
          </View>
          <View style={styles.metricCol}>
            <ThemedText type="title" style={{ color: theme.accent, fontSize: 24 }}>Day 12</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">Current Day</ThemedText>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.insightsDescription}>
          <Compass size={16} color={theme.primary} style={{ marginRight: 8, marginTop: 2 }} />
          <ThemedText type="small" themeColor="textSecondary" style={{ flex: 1, lineHeight: 18 }}>
            Your cycle variability is <ThemedText type="smallBold">Excellent (98% regular)</ThemedText>. Your hormone progression reflects a healthy, natural balance.
          </ThemedText>
        </View>
      </View>

      {/* 2. Beautiful Wellness Indicators */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">Body Score Dashboard</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">Biological status of this phase</ThemedText>
      </View>

      <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        {/* Metric 1: Energy */}
        <View style={styles.scoreRow}>
          <View style={styles.scoreHeader}>
            <ThemedText type="smallBold">Vitality & Energy</ThemedText>
            <ThemedText type="caption" style={{ color: theme.primary, fontWeight: '700' }}>{metrics.energy}%</ThemedText>
          </View>
          <View style={[styles.barBg, { backgroundColor: theme.backgroundElement }]}>
            <View style={[styles.barFill, { backgroundColor: theme.primary, width: `${metrics.energy}%` }]} />
          </View>
        </View>

        {/* Metric 2: Mind Focus */}
        <View style={styles.scoreRow}>
          <View style={styles.scoreHeader}>
            <ThemedText type="smallBold">Focus & Clarity</ThemedText>
            <ThemedText type="caption" style={{ color: theme.secondary, fontWeight: '700' }}>{metrics.focus}%</ThemedText>
          </View>
          <View style={[styles.barBg, { backgroundColor: theme.backgroundElement }]}>
            <View style={[styles.barFill, { backgroundColor: theme.secondary, width: `${metrics.focus}%` }]} />
          </View>
        </View>

        {/* Metric 3: Inner Calmness */}
        <View style={styles.scoreRow}>
          <View style={styles.scoreHeader}>
            <ThemedText type="smallBold">Inner Calmness</ThemedText>
            <ThemedText type="caption" style={{ color: theme.accent, fontWeight: '700' }}>{metrics.calm}%</ThemedText>
          </View>
          <View style={[styles.barBg, { backgroundColor: theme.backgroundElement }]}>
            <View style={[styles.barFill, { backgroundColor: theme.accent, width: `${metrics.calm}%` }]} />
          </View>
        </View>
      </View>

      {/* 3. Cycle Phase recommendations card */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">Morning Ritual Suggestions</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">Activity matching today's rhythm</ThemedText>
      </View>

      <View style={[styles.ritualCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <View style={styles.ritualIconBox}>
          <Wind size={22} color={currentPhaseColor} />
        </View>
        <View style={{ flex: 1 }}>
          <ThemedText type="subtitle" style={{ fontSize: 18, marginBottom: 4 }}>Recommended Activity</ThemedText>
          <ThemedText type="smallBold" style={{ color: currentPhaseColor, marginBottom: 6 }}>
            {metrics.active}
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary" style={{ lineHeight: 16 }}>
            Today's physical structure supports movement. The high estrogen makes muscles flexible and ready to expand. Integrate warm whites, calming sounds and deep slow inhalations.
          </ThemedText>
        </View>
      </View>

      {/* 4. Complete Phase breakdown slider */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">Understanding the Seasons</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">The 4 segments of your bloom</ThemedText>
      </View>

      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
        <View style={[styles.phaseSummaryCard, { backgroundColor: '#FFF5F5', borderColor: '#FCE7E9' }]}>
          <View style={[styles.phaseColorTag, { backgroundColor: '#F7A8B8' }]} />
          <ThemedText type="smallBold" style={{ color: '#4A3E3D', fontSize: 16 }}>Menstrual Phase</ThemedText>
          <ThemedText type="caption" style={{ color: '#9C8886', marginVertical: 4 }}>Days 1 - 5</ThemedText>
          <ThemedText type="caption" style={{ color: '#4E3E3D', lineHeight: 15 }}>
            Winter season. Energy retreats. Ideal for journaling, restorative stretches, and hot tea.
          </ThemedText>
        </View>

        <View style={[styles.phaseSummaryCard, { backgroundColor: '#F2F8FC', borderColor: '#E5F1F9' }]}>
          <View style={[styles.phaseColorTag, { backgroundColor: '#B8D8E8' }]} />
          <ThemedText type="smallBold" style={{ color: '#4A3E3D', fontSize: 16 }}>Follicular Phase</ThemedText>
          <ThemedText type="caption" style={{ color: '#9C8886', marginVertical: 4 }}>Days 6 - 11</ThemedText>
          <ThemedText type="caption" style={{ color: '#4E3E3D', lineHeight: 15 }}>
            Spring season. Estrogen increases. Boosts mood, memory, creativity, and active physical capacity.
          </ThemedText>
        </View>

        <View style={[styles.phaseSummaryCard, { backgroundColor: '#FFF5F3', borderColor: '#FCE9E5' }]}>
          <View style={[styles.phaseColorTag, { backgroundColor: '#ECA1A6' }]} />
          <ThemedText type="smallBold" style={{ color: '#4A3E3D', fontSize: 16 }}>Ovulation Phase</ThemedText>
          <ThemedText type="caption" style={{ color: '#9C8886', marginVertical: 4 }}>Days 12 - 16</ThemedText>
          <ThemedText type="caption" style={{ color: '#4E3E3D', lineHeight: 15 }}>
            Summer season. Estrogen and LH peak. Social energy is high, skin glows, confidence is radiant.
          </ThemedText>
        </View>

        <View style={[styles.phaseSummaryCard, { backgroundColor: '#FAF6FC', borderColor: '#F5ECEE' }]}>
          <View style={[styles.phaseColorTag, { backgroundColor: '#D3C5E5' }]} />
          <ThemedText type="smallBold" style={{ color: '#4A3E3D', fontSize: 16 }}>Luteal Phase</ThemedText>
          <ThemedText type="caption" style={{ color: '#9C8886', marginVertical: 4 }}>Days 17 - 28</ThemedText>
          <ThemedText type="caption" style={{ color: '#4E3E3D', lineHeight: 15 }}>
            Autumn season. Progesterone rises. Time to slow down, embrace nesting rituals, and pamper yourself.
          </ThemedText>
        </View>
      </ScrollView>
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
  insightsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  overviewCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  metricCol: {
    alignItems: 'center',
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#F5ECE8',
    marginVertical: 14,
  },
  insightsDescription: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 24,
    gap: 16,
  },
  scoreRow: {
    gap: 6,
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  barBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  ritualCard: {
    flexDirection: 'row',
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 24,
    alignItems: 'flex-start',
  },
  ritualIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(247, 168, 184, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  horizontalScroll: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 12,
  },
  phaseSummaryCard: {
    width: 200,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  phaseColorTag: {
    width: 4,
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
});
