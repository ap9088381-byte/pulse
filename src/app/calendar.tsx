import React, { useState } from 'react';
import { StyleSheet, View, Pressable, ScrollView, Platform, TextStyle } from 'react-native';
import { Calendar as CalendarIcon, Heart, BookOpen, Coffee, Sun, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useCycle } from '@/hooks/use-cycle-context';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from '@/components/themed-text';
import FadeInContainer from '@/components/fade-in-container';

export default function CalendarScreen() {
  const { state, getPhaseForDay, getPhaseColor, getPhaseDescription } = useCycle();
  const theme = useTheme();
  const [selectedDay, setSelectedDay] = useState(state.currentDay);

  // Generate a mock full month calendar (e.g., 28 or 30 days)
  const daysInMonth = Array.from({ length: 28 }, (_, i) => i + 1);

  const selectedPhase = getPhaseForDay(selectedDay);
  const selectedPhaseColor = getPhaseColor(selectedPhase);
  const selectedPhaseDesc = getPhaseDescription(selectedPhase);

  // Helper to determine if selected day has logged data
  const hasLog = (day: number) => {
    // If selected day matches mock logged dates
    return day === 12 || day === 11 || day === 1;
  };

  const getDayLabel = (day: number) => {
    const phase = getPhaseForDay(day);
    if (phase === 'Menstrual') return 'Flow';
    if (phase === 'Ovulation') return 'Fertile';
    return '';
  };

  return (
    <FadeInContainer scrollable={true}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <ThemedText type="title">Cycle Calendar</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">Map your body's seasons</ThemedText>
        </View>
        <View style={[styles.phaseIndicatorBadge, { backgroundColor: selectedPhaseColor + '20' }]}>
          <View style={[styles.dot, { backgroundColor: selectedPhaseColor }]} />
          <ThemedText type="smallBold" style={{ color: selectedPhaseColor }}>
            {selectedPhase}
          </ThemedText>
        </View>
      </View>

      {/* Monthly Overview Grid */}
      <View style={[styles.calendarCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <View style={styles.monthHeader}>
          <Pressable style={styles.arrowButton}>
            <ChevronLeft size={18} color={theme.text} />
          </Pressable>
          <ThemedText type="subtitle" style={styles.monthName}>May 2026</ThemedText>
          <Pressable style={styles.arrowButton}>
            <ChevronRight size={18} color={theme.text} />
          </Pressable>
        </View>

        {/* Days of Week Header */}
        <View style={styles.weekdaysHeader}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
            <ThemedText key={index} type="caption" themeColor="textSecondary" style={styles.weekdayText}>
              {day}
            </ThemedText>
          ))}
        </View>

        {/* Days Grid */}
        <View style={styles.grid}>
          {/* Mock empty days for offset */}
          <View style={styles.emptyDay} />
          <View style={styles.emptyDay} />
          <View style={styles.emptyDay} />
          <View style={styles.emptyDay} />
          
          {daysInMonth.map((day) => {
            const phase = getPhaseForDay(day);
            const phaseColor = getPhaseColor(phase);
            const isSelected = selectedDay === day;
            const isMenstrual = phase === 'Menstrual';
            const isOvulation = phase === 'Ovulation';
            
            // Custom day bubble highlight
            let dayStyle = {};
            let textStyle: TextStyle = { color: theme.text };
            
            if (isMenstrual) {
              dayStyle = { backgroundColor: theme.primary + '20' };
              textStyle = { color: theme.primary };
            } else if (isOvulation) {
              dayStyle = { backgroundColor: theme.secondary + '20' };
              textStyle = { color: '#6A9EC0' };
            }

            if (isSelected) {
              dayStyle = { backgroundColor: theme.primary };
              textStyle = { color: '#FFFFFF', fontWeight: 'bold' };
            }

            return (
              <Pressable
                key={day}
                onPress={() => setSelectedDay(day)}
                style={[
                  styles.dayCell,
                  dayStyle,
                  isSelected && { shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 4 }
                ]}
              >
                <ThemedText type="smallBold" style={textStyle}>
                  {day}
                </ThemedText>
                {/* Visual indicator for flow/fertile */}
                {!isSelected && (isMenstrual || isOvulation) && (
                  <View style={[styles.tinyIndicator, { backgroundColor: phaseColor }]} />
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#F7A8B8' }]} />
            <ThemedText type="caption" themeColor="textSecondary">Menstruation</ThemedText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#ECA1A6' }]} />
            <ThemedText type="caption" themeColor="textSecondary">Ovulation</ThemedText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#B8D8E8' }]} />
            <ThemedText type="caption" themeColor="textSecondary">Follicular</ThemedText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#D3C5E5' }]} />
            <ThemedText type="caption" themeColor="textSecondary">Luteal</ThemedText>
          </View>
        </View>
      </View>

      {/* Selected Day Details Panel */}
      <View style={styles.sectionHeader}>
        <ThemedText type="accentHeading">Day {selectedDay} Reflections</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">{selectedDay === state.currentDay ? 'Today' : 'Historical Day'}</ThemedText>
      </View>

      <View style={[styles.detailsCard, { backgroundColor: theme.cardBg, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <View style={styles.detailsRow}>
          <View style={[styles.iconBox, { backgroundColor: selectedPhaseColor + '15' }]}>
            <Heart size={20} color={selectedPhaseColor} />
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText type="defaultBold">{selectedPhase} Phase</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {getDayLabel(selectedDay) ? `${getDayLabel(selectedDay)} window` : 'Rest & Equilibrium'}
            </ThemedText>
          </View>
        </View>

        <ThemedText type="small" themeColor="textSecondary" style={styles.descText}>
          {selectedPhaseDesc}
        </ThemedText>

        <View style={styles.divider} />

        <ThemedText type="smallBold" style={{ marginBottom: 12 }}>Wellness logs on this day:</ThemedText>

        {/* Dynamic / Mock Logs depending on Day */}
        {hasLog(selectedDay) ? (
          <View style={styles.logsList}>
            <View style={styles.logItem}>
              <Coffee size={16} color={theme.textSecondary} style={{ marginRight: 8 }} />
              <ThemedText type="small">Mood: <ThemedText type="smallBold">{selectedDay === 12 ? 'Calm (✨)' : selectedDay === 11 ? 'Energetic (🌸)' : 'Tired (💤)'}</ThemedText></ThemedText>
            </View>
            <View style={styles.logItem}>
              <Sun size={16} color={theme.textSecondary} style={{ marginRight: 8 }} />
              <ThemedText type="small">Symptoms: <ThemedText type="smallBold">{selectedDay === 12 ? 'None logged' : selectedDay === 11 ? 'Light headache' : 'Mild cramps, fatigue'}</ThemedText></ThemedText>
            </View>
          </View>
        ) : (
          <View style={styles.emptyLogs}>
            <BookOpen size={20} color={theme.textSecondary} style={{ marginBottom: 6 }} />
            <ThemedText type="caption" themeColor="textSecondary">No custom wellness logs recorded for Day {selectedDay}</ThemedText>
          </View>
        )}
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
  phaseIndicatorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  calendarCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  arrowButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthName: {
    fontSize: 18,
    fontWeight: '600',
  },
  weekdaysHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  weekdayText: {
    width: 38,
    textAlign: 'center',
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 8,
  },
  emptyDay: {
    width: 38,
    height: 38,
  },
  dayCell: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  tinyIndicator: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F5ECE8',
    paddingTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  detailsCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  descText: {
    lineHeight: 20,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#FBE8EA',
    marginVertical: 14,
  },
  logsList: {
    gap: 10,
  },
  logItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyLogs: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
});
