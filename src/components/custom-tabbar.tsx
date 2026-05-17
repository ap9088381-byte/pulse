import React from 'react';
import { View, StyleSheet, Pressable, Platform, Dimensions } from 'react-native';
import { Flower, Calendar, PlusCircle, Sparkles, User } from 'lucide-react-native';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from './themed-text';
import { Colors } from '@/constants/theme';

export default function CustomTabBar({ state, descriptors, navigation }: any) {
  const theme = useTheme();

  const getIcon = (routeName: string, color: string, size: number) => {
    switch (routeName) {
      case 'index':
        return <Flower color={color} size={size} strokeWidth={2} />;
      case 'calendar':
        return <Calendar color={color} size={size} strokeWidth={2} />;
      case 'log':
        return <PlusCircle color={color} size={size} strokeWidth={2} />;
      case 'insights':
        return <Sparkles color={color} size={size} strokeWidth={2} />;
      case 'profile':
        return <User color={color} size={size} strokeWidth={2} />;
      default:
        return <Flower color={color} size={size} strokeWidth={2} />;
    }
  };

  const getLabel = (routeName: string) => {
    switch (routeName) {
      case 'index':
        return 'Home';
      case 'calendar':
        return 'Calendar';
      case 'log':
        return 'Log';
      case 'insights':
        return 'Insights';
      case 'profile':
        return 'Profile';
      default:
        return routeName;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: 'transparent' }]}>
      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: Platform.OS === 'web' ? 'rgba(255, 255, 255, 0.85)' : theme.cardBg,
            borderColor: theme.border,
            shadowColor: theme.shadow,
          },
        ]}
      >
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const label = getLabel(route.name);
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const iconColor = isFocused ? theme.primary : theme.textSecondary;
          const size = isFocused ? 24 : 22;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.tabButton}
            >
              <View style={[
                styles.iconWrapper, 
                isFocused && { 
                  backgroundColor: theme.backgroundSelected,
                }
              ]}>
                {getIcon(route.name, iconColor, size)}
              </View>
              <ThemedText
                type="caption"
                style={[
                  styles.label,
                  { color: isFocused ? theme.primary : theme.textSecondary },
                  isFocused && { fontWeight: '600' }
                ]}
              >
                {label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 16,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    zIndex: 100,
  },
  tabBar: {
    flexDirection: 'row',
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    elevation: 8,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    paddingHorizontal: 12,
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    maxWidth: 450,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(20px)' as any,
        WebkitBackdropFilter: 'blur(20px)' as any,
      },
    }),
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease-in-out' as any,
      },
    }),
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.2,
  },
});
