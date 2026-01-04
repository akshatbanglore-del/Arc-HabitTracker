import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuthStore, useNetworkStore } from '../store';
import { OfflineBanner } from '../components/common';
import { RootStackParamList, MainTabParamList } from '../types';

// Auth Screens
import {
  WelcomeScreen,
  LoginScreen,
  SignupScreen,
  EmailVerificationScreen,
  TrialExpiredScreen,
} from '../screens/auth';

// Main Screens
import {
  HomeScreen,
  HabitsScreen,
  CommunityScreen,
  LeaderboardScreen,
  ProfileScreen,
} from '../screens/main';

// Habit Screens
import {
  AddHabitScreen,
  SelectPredefinedHabitScreen,
  CreateCustomHabitScreen,
  EditHabitScreen,
  DetailedReportScreen,
} from '../screens/habits';

// Settings Screens
import {
  SubscriptionScreen,
  EditProfileScreen,
  AppearanceSettingsScreen,
  NotificationSettingsScreen,
  AboutScreen,
  HelpSupportScreen,
  TermsOfServiceScreen,
} from '../screens/settings';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Tab Navigator
const MainTabs: React.FC = () => {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBarBackground,
          borderTopColor: theme.colors.tabBarBorder,
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: 8,
          height: 60,
        },
        tabBarActiveTintColor: theme.colors.tabBarActive,
        tabBarInactiveTintColor: theme.colors.tabBarInactive,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 22 }}>🏠</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Habits"
        component={HabitsScreen}
        options={{
          tabBarLabel: 'Habits',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 22 }}>✅</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Community"
        component={CommunityScreen}
        options={{
          tabBarLabel: 'Community',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 22 }}>💬</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Leaderboard"
        component={LeaderboardScreen}
        options={{
          tabBarLabel: 'Rank',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 22 }}>🏆</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 22 }}>👤</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Loading Screen
const LoadingScreen: React.FC = () => {
  const { theme } = useTheme();

  return (
    <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
      <Text style={styles.loadingLogo}>🎯</Text>
      <Text style={[styles.loadingTitle, { color: theme.colors.text }]}>Arc</Text>
      <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 24 }} />
    </View>
  );
};

// Main App Navigator
export const AppNavigator: React.FC = () => {
  const { theme, isDark } = useTheme();
  const {
    isLoading,
    isAuthenticated,
    isEmailVerified,
    isTrialExpired,
    hasActiveSubscription,
    initialize,
  } = useAuthStore();
  const { startMonitoring } = useNetworkStore();

  useEffect(() => {
    initialize();
    const stopMonitoring = startMonitoring();
    return () => stopMonitoring();
  }, []);

  const navigationTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: theme.colors.background,
          card: theme.colors.card,
          text: theme.colors.text,
          border: theme.colors.border,
          primary: theme.colors.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: theme.colors.background,
          card: theme.colors.card,
          text: theme.colors.text,
          border: theme.colors.border,
          primary: theme.colors.primary,
        },
      };

  if (isLoading) {
    return <LoadingScreen />;
  }

  // Determine initial route
  const getInitialRoute = (): keyof RootStackParamList => {
    if (!isAuthenticated) {
      return 'Welcome';
    }
    if (!isEmailVerified) {
      return 'EmailVerification';
    }
    if (isTrialExpired && !hasActiveSubscription) {
      return 'TrialExpired';
    }
    return 'MainTabs';
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <OfflineBanner />
      <Stack.Navigator
        initialRouteName={getInitialRoute()}
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {/* Auth Screens */}
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="EmailVerification" component={EmailVerificationScreen} />
        <Stack.Screen name="TrialExpired" component={TrialExpiredScreen} />

        {/* Main App */}
        <Stack.Screen name="MainTabs" component={MainTabs} />

        {/* Habit Screens */}
        <Stack.Screen name="AddHabit" component={AddHabitScreen} />
        <Stack.Screen name="SelectPredefinedHabit" component={SelectPredefinedHabitScreen} />
        <Stack.Screen name="CreateCustomHabit" component={CreateCustomHabitScreen} />
        <Stack.Screen name="EditHabit" component={EditHabitScreen} />
        <Stack.Screen name="DetailedReport" component={DetailedReportScreen} />

        {/* Settings Screens */}
        <Stack.Screen name="Subscription" component={SubscriptionScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="AppearanceSettings" component={AppearanceSettingsScreen} />
        <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
        <Stack.Screen name="About" component={AboutScreen} />
        <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
        <Stack.Screen name="TermsOfService" component={TermsOfServiceScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingLogo: {
    fontSize: 64,
    marginBottom: 16,
  },
  loadingTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
});

