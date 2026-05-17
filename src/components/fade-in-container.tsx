import React from 'react';
import { StyleSheet, ScrollView, Platform, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useTheme } from '@/hooks/use-theme';
import { SafeAreaView } from 'react-native-safe-area-context';

interface FadeInContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
}

export default function FadeInContainer({ children, scrollable = true }: FadeInContainerProps) {
  const theme = useTheme();

  const content = (
    <Animated.View
      entering={FadeIn.duration(600).delay(100)}
      style={styles.innerContainer}
    >
      {children}
    </Animated.View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {scrollable ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {content}
        </ScrollView>
      ) : (
        <View style={styles.staticContent}>{content}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 110, // space for floating bottom tab bar
  },
  staticContent: {
    flex: 1,
    paddingBottom: 110,
  },
  innerContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
});
