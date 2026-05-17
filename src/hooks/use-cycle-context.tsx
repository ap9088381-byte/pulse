import React, { createContext, useContext, useState, useEffect } from 'react';
import { Platform } from 'react-native';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/services/firebase';
import { useAuth } from '@/hooks/use-auth-context';

export type CyclePhase = 'Menstrual' | 'Follicular' | 'Ovulation' | 'Luteal';

export interface MoodLog {
  date: string;
  mood: string; // 'calm' | 'happy' | 'tired' | 'sensitive' | 'energetic'
  emoji: string;
}

export interface CycleState {
  currentDay: number; // Current day of cycle (1-28)
  cycleLength: number; // e.g. 28 days
  periodLength: number; // e.g. 5 days
  hydration: number; // in ml
  hydrationTarget: number; // in ml
  moodLogs: { [date: string]: MoodLog };
  symptoms: { [date: string]: string[] };
  reflections: { [date: string]: string }; // Persisted journal notes
  nextPeriodDays: number;
}

interface CycleContextType {
  state: CycleState;
  updateCycleSettings: (cycleLength: number, periodLength: number) => Promise<void>;
  setCurrentDay: (day: number) => Promise<void>;
  addHydration: (amount: number) => Promise<void>;
  resetHydration: () => Promise<void>;
  logMood: (date: string, mood: string, emoji: string) => Promise<void>;
  toggleSymptom: (date: string, symptom: string) => Promise<void>;
  saveReflection: (date: string, text: string) => Promise<void>;
  getPhaseForDay: (day: number) => CyclePhase;
  getPhaseColor: (phase: CyclePhase) => string;
  getPhaseDescription: (phase: CyclePhase) => string;
}

const CycleContext = createContext<CycleContextType | undefined>(undefined);

const PHASE_DESCRIPTIONS = {
  Menstrual: 'A time for rest, warm tea, and gentle introspection. Listen to your body.',
  Follicular: 'Energy is rising. A beautiful time to start new projects and move your body.',
  Ovulation: 'Your peak radiance. Communication, confidence, and social energy are highest.',
  Luteal: 'Turning inward. Embrace cozy rituals, self-care, and nesting preparations.',
};

export const CycleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  const [state, setState] = useState<CycleState>({
    currentDay: 12, // Default to Day 12
    cycleLength: 28,
    periodLength: 5,
    hydration: 750, // Default logged hydration
    hydrationTarget: 2000,
    moodLogs: {
      '2026-05-17': { date: '2026-05-17', mood: 'calm', emoji: '✨' },
      '2026-05-16': { date: '2026-05-16', mood: 'happy', emoji: '🌸' },
    },
    symptoms: {
      '2026-05-17': ['gentle cramps'],
    },
    reflections: {},
    nextPeriodDays: 16,
  });

  // Calculate next period days locally whenever currentDay changes
  useEffect(() => {
    const nextPeriod = state.cycleLength - state.currentDay + 1;
    setState((prev) => ({
      ...prev,
      nextPeriodDays: nextPeriod <= 0 ? state.cycleLength : nextPeriod,
    }));
  }, [state.currentDay, state.cycleLength]);

  // Load user data from Firestore on login, reset to defaults on logout
  useEffect(() => {
    if (!user) {
      // Clear data and set default offline defaults when logged out
      setState({
        currentDay: 12,
        cycleLength: 28,
        periodLength: 5,
        hydration: 750,
        hydrationTarget: 2000,
        moodLogs: {
          '2026-05-17': { date: '2026-05-17', mood: 'calm', emoji: '✨' },
          '2026-05-16': { date: '2026-05-16', mood: 'happy', emoji: '🌸' },
        },
        symptoms: {
          '2026-05-17': ['gentle cramps'],
        },
        reflections: {},
        nextPeriodDays: 16,
      });
      return;
    }

    const loadUserData = async () => {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userDocRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setState({
            currentDay: data.currentDay ?? 12,
            cycleLength: data.cycleLength ?? 28,
            periodLength: data.periodLength ?? 5,
            hydration: data.hydration ?? 750,
            hydrationTarget: data.hydrationTarget ?? 2000,
            moodLogs: data.moodLogs ?? {},
            symptoms: data.symptoms ?? {},
            reflections: data.reflections ?? {},
            nextPeriodDays: (data.cycleLength ?? 28) - (data.currentDay ?? 12) + 1,
          });
        } else {
          // Initialize a clean default cloud profile for new signups
          const defaultData = {
            currentDay: 12,
            cycleLength: 28,
            periodLength: 5,
            hydration: 750,
            hydrationTarget: 2000,
            moodLogs: {
              '2026-05-17': { date: '2026-05-17', mood: 'calm', emoji: '✨' },
              '2026-05-16': { date: '2026-05-16', mood: 'happy', emoji: '🌸' },
            },
            symptoms: {
              '2026-05-17': ['gentle cramps'],
            },
            reflections: {},
          };
          await setDoc(userDocRef, defaultData);
          setState({
            ...defaultData,
            nextPeriodDays: 16,
          });
        }
      } catch (error) {
        console.error('Error fetching Firestore user data:', error);
      }
    };

    loadUserData();
  }, [user]);

  const updateCycleSettings = async (cycleLength: number, periodLength: number) => {
    setState((prev) => ({
      ...prev,
      cycleLength,
      periodLength,
    }));

    if (user) {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        await updateDoc(userDocRef, { cycleLength, periodLength });
      } catch (error) {
        console.error('Error syncing settings to Firestore:', error);
      }
    }
  };

  const setCurrentDay = async (day: number) => {
    const validatedDay = Math.max(1, Math.min(day, state.cycleLength));
    setState((prev) => ({
      ...prev,
      currentDay: validatedDay,
    }));

    if (user) {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        await updateDoc(userDocRef, { currentDay: validatedDay });
      } catch (error) {
        console.error('Error syncing simulator day to Firestore:', error);
      }
    }
  };

  const addHydration = async (amount: number) => {
    let nextHydration = 0;
    setState((prev) => {
      nextHydration = Math.min(prev.hydrationTarget * 1.5, prev.hydration + amount);
      return {
        ...prev,
        hydration: nextHydration,
      };
    });

    if (user) {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        // Direct local computation to ensure atomic syncing
        const computedHydration = Math.min(state.hydrationTarget * 1.5, state.hydration + amount);
        await updateDoc(userDocRef, { hydration: computedHydration });
      } catch (error) {
        console.error('Error syncing hydration to Firestore:', error);
      }
    }
  };

  const resetHydration = async () => {
    setState((prev) => ({
      ...prev,
      hydration: 0,
    }));

    if (user) {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        await updateDoc(userDocRef, { hydration: 0 });
      } catch (error) {
        console.error('Error resetting hydration in Firestore:', error);
      }
    }
  };

  const logMood = async (date: string, mood: string, emoji: string) => {
    setState((prev) => ({
      ...prev,
      moodLogs: {
        ...prev.moodLogs,
        [date]: { date, mood, emoji },
      },
    }));

    if (user) {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        await updateDoc(userDocRef, {
          [`moodLogs.${date}`]: { date, mood, emoji }
        });
      } catch (error) {
        console.error('Error syncing mood log to Firestore:', error);
      }
    }
  };

  const toggleSymptom = async (date: string, symptom: string) => {
    let updatedSymptoms: string[] = [];
    setState((prev) => {
      const currentSymptoms = prev.symptoms[date] || [];
      updatedSymptoms = currentSymptoms.includes(symptom)
        ? currentSymptoms.filter((s) => s !== symptom)
        : [...currentSymptoms, symptom];

      return {
        ...prev,
        symptoms: {
          ...prev.symptoms,
          [date]: updatedSymptoms,
        },
      };
    });

    if (user) {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        const currentSymptoms = state.symptoms[date] || [];
        const nextSymptoms = currentSymptoms.includes(symptom)
          ? currentSymptoms.filter((s) => s !== symptom)
          : [...currentSymptoms, symptom];

        await updateDoc(userDocRef, {
          [`symptoms.${date}`]: nextSymptoms
        });
      } catch (error) {
        console.error('Error syncing symptoms to Firestore:', error);
      }
    }
  };

  const saveReflection = async (date: string, text: string) => {
    setState((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [date]: text,
      },
    }));

    if (user) {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        await updateDoc(userDocRef, {
          [`reflections.${date}`]: text
        });
      } catch (error) {
        console.error('Error syncing journal note to Firestore:', error);
      }
    }
  };

  const getPhaseForDay = (day: number): CyclePhase => {
    if (day <= state.periodLength) {
      return 'Menstrual';
    } else if (day <= 13) {
      return 'Follicular';
    } else if (day <= 16) {
      return 'Ovulation';
    } else {
      return 'Luteal';
    }
  };

  const getPhaseColor = (phase: CyclePhase): string => {
    switch (phase) {
      case 'Menstrual':
        return '#F7A8B8';
      case 'Follicular':
        return '#B8D8E8';
      case 'Ovulation':
        return '#ECA1A6';
      case 'Luteal':
        return '#D3C5E5';
    }
  };

  const getPhaseDescription = (phase: CyclePhase): string => {
    return PHASE_DESCRIPTIONS[phase];
  };

  return (
    <CycleContext.Provider
      value={{
        state,
        updateCycleSettings,
        setCurrentDay,
        addHydration,
        resetHydration,
        logMood,
        toggleSymptom,
        saveReflection,
        getPhaseForDay,
        getPhaseColor,
        getPhaseDescription,
      }}
    >
      {children}
    </CycleContext.Provider>
  );
};

export const useCycle = () => {
  const context = useContext(CycleContext);
  if (context === undefined) {
    throw new Error('useCycle must be used within a CycleProvider');
  }
  return context;
};
