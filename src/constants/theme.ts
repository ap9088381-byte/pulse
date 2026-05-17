import '@/global.css';
import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#4E3E3D', // Soft warm rose charcoal
    background: '#FFFBF9', // Warm morning white
    backgroundElement: '#FAF0EE', // Soft warm beige/pinkish tint
    backgroundSelected: '#FCE2DF', // Soft blush background for selected state
    textSecondary: '#9C8886', // Softer warm grey-rose
    primary: '#F7A8B8', // Blush Pink
    secondary: '#B8D8E8', // Powder Blue
    accent: '#E3C1D4', // Lavender-rose
    success: '#C5E2D9', // Soft sage green
    cardBg: '#FFFFFF', // Clean card white
    shadow: 'rgba(247, 168, 184, 0.18)', // Delicate blush pink shadow
    border: '#F9ECE9', // Warm white border
    tint: '#F7A8B8',
  },
  dark: {
    text: '#FAF2F0', // Very soft warm white
    background: '#1F1717', // Calming deep dark cocoa/rose
    backgroundElement: '#2C2021', // Dark rose-grey
    backgroundSelected: '#422F31', // Rosy dark selected
    textSecondary: '#BDA8A6', // Muted dusty rose
    primary: '#F7A8B8', // Blush Pink
    secondary: '#B8D8E8', // Powder Blue
    accent: '#D1ACCA',
    success: '#A3C7BD',
    cardBg: '#261C1D', // Dark warm cocoa-card
    shadow: 'rgba(0, 0, 0, 0.35)',
    border: '#362729',
    tint: '#F7A8B8',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'Inter-Medium',
    serif: 'PlayfairDisplay-SemiBold',
    rounded: 'System',
    mono: 'Courier',
  },
  android: {
    sans: 'Inter-Medium',
    serif: 'PlayfairDisplay-SemiBold',
    rounded: 'System',
    mono: 'monospace',
  },
  default: {
    sans: 'System',
    serif: 'System',
    rounded: 'System',
    mono: 'System',
  },
  web: {
    sans: 'Inter, Spline Sans, sans-serif',
    serif: 'Playfair Display, serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 65, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
