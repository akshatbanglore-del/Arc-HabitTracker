// =============================================
// ARC HABIT TRACKER - THEME CONFIGURATION
// =============================================

export const Colors = {
  // Primary - Glowing Orange
  primary: '#FF6B35',
  primaryLight: '#FF8F5E',
  primaryDark: '#E55A2B',
  primaryGlow: 'rgba(255, 107, 53, 0.3)',
  
  // Accent Colors
  accent: '#4ECDC4',
  accentLight: '#7EDDD6',
  accentDark: '#3DBDB5',
  
  // Status Colors
  success: '#4CAF50',
  successLight: '#81C784',
  warning: '#FFC107',
  warningLight: '#FFD54F',
  error: '#F44336',
  errorLight: '#EF5350',
  
  // Rank Colors
  gold: '#FFD700',
  silver: '#C0C0C0',
  bronze: '#CD7F32',
  
  // Category Colors
  categoryHealth: '#FF6B6B',
  categoryFitness: '#4ECDC4',
  categoryProductivity: '#45B7D1',
  categoryWellness: '#96CEB4',
  categoryLearning: '#DDA0DD',
  categoryMindfulness: '#87CEEB',
  categoryLifestyle: '#F7DC6F',
};

export const LightTheme = {
  mode: 'light' as const,
  colors: {
    ...Colors,
    // Backgrounds
    background: '#FAFAFA',
    backgroundSecondary: '#F5F5F5',
    backgroundTertiary: '#EEEEEE',
    card: '#FFFFFF',
    cardElevated: '#FFFFFF',
    
    // Text
    text: '#1A1A1A',
    textSecondary: '#666666',
    textTertiary: '#999999',
    textInverse: '#FFFFFF',
    
    // Borders
    border: '#E0E0E0',
    borderLight: '#F0F0F0',
    
    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayLight: 'rgba(0, 0, 0, 0.3)',
    
    // Input
    inputBackground: '#F5F5F5',
    inputBorder: '#E0E0E0',
    inputFocusBorder: '#FF6B35',
    
    // Tab Bar
    tabBarBackground: '#FFFFFF',
    tabBarBorder: '#E0E0E0',
    tabBarActive: '#FF6B35',
    tabBarInactive: '#999999',
    
    // Status Bar
    statusBar: 'dark-content' as const,
  },
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    },
  },
};

export const DarkTheme = {
  mode: 'dark' as const,
  colors: {
    ...Colors,
    // Backgrounds
    background: '#0D0D0D',
    backgroundSecondary: '#1A1A1A',
    backgroundTertiary: '#262626',
    card: '#1A1A1A',
    cardElevated: '#262626',
    
    // Text
    text: '#FFFFFF',
    textSecondary: '#B0B0B0',
    textTertiary: '#707070',
    textInverse: '#1A1A1A',
    
    // Borders
    border: '#333333',
    borderLight: '#404040',
    
    // Overlay
    overlay: 'rgba(0, 0, 0, 0.7)',
    overlayLight: 'rgba(0, 0, 0, 0.5)',
    
    // Input
    inputBackground: '#1A1A1A',
    inputBorder: '#333333',
    inputFocusBorder: '#FF6B35',
    
    // Tab Bar
    tabBarBackground: '#1A1A1A',
    tabBarBorder: '#333333',
    tabBarActive: '#FF6B35',
    tabBarInactive: '#707070',
    
    // Status Bar
    statusBar: 'light-content' as const,
  },
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.3,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 4,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.5,
      shadowRadius: 8,
      elevation: 8,
    },
  },
};

export type Theme = typeof LightTheme | typeof DarkTheme;
export type ThemeMode = 'light' | 'dark' | 'system';

// Typography
export const Typography = {
  fontSizes: {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },
  fontWeights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

// Border Radius
export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
};

// Animation Durations
export const AnimationDurations = {
  fast: 150,
  normal: 300,
  slow: 500,
};

