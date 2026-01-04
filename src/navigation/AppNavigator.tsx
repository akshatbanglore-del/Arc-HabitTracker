import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
          borderTopWidth: 0.5,
          paddingTop: 6,
          paddingBottom: 10,
          height: 65,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.tabBarInactive,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'home' : 'home-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen
        name="Habits"
        component={HabitsScreen}
        options={{
          tabBarLabel: 'Habits',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'checkbox' : 'checkbox-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen
        name="Community"
        component={CommunityScreen}
        options={{
          tabBarLabel: 'Community',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'people' : 'people-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen
        name="Leaderboard"
        component={LeaderboardScreen}
        options={{
          tabBarLabel: 'Rank',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'trophy' : 'trophy-outline'} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? 'person-circle' : 'person-circle-outline'} 
              size={24} 
              color={color} 
            />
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
      <View style={[styles.logoContainer, { backgroundColor: theme.colors.primary }]}>
        <Ionicons name="trending-up" size={40} color="#FFFFFF" />
      </View>
      <Text style={[styles.loadingTitle, { color: theme.colors.text }]}>Arc</Text>
      <Text style={[styles.loadingSubtitle, { color: theme.colors.textSecondary }]}>
        Build Better Habits
      </Text>
      <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 32 }} />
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
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  loadingTitle: {
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: 4,
  },
  loadingSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 1,
    marginTop: 8,
  },
});

