// =============================================
// ARC HABIT TRACKER - TYPE DEFINITIONS
// =============================================

// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar_id: number; // 1-6 for predefined avatars
  created_at: string;
  email_verified: boolean;
  is_admin: boolean;
  trial_started_at: string | null;
  trial_expires_at: string | null;
}

export interface UserProfile extends User {
  current_streak: number;
  best_streak: number;
  total_habits: number;
  days_active: number;
  weekly_average: number;
}

// Subscription Types
export type SubscriptionPlan = 
  | 'free'
  | 'monthly_with_ads'
  | 'monthly_no_ads'
  | 'yearly_with_ads'
  | 'yearly_no_ads'
  | 'lifetime';

export interface Subscription {
  id: string;
  user_id: string;
  plan: SubscriptionPlan;
  status: 'active' | 'expired' | 'cancelled';
  started_at: string;
  expires_at: string | null;
  revenue_cat_id: string | null;
  created_at: string;
  updated_at: string;
}

// Habit Categories
export type HabitCategory = 
  | 'health'
  | 'fitness'
  | 'productivity'
  | 'wellness'
  | 'learning'
  | 'mindfulness'
  | 'lifestyle';

export interface HabitCategoryInfo {
  id: HabitCategory;
  name: string;
  icon: string;
  color: string;
  description: string;
}

// Habit Types
export interface Habit {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  category: HabitCategory;
  is_custom: boolean;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface HabitCompletion {
  id: string;
  habit_id: string;
  user_id: string;
  completed_at: string; // Date in YYYY-MM-DD format
  created_at: string;
}

// Predefined Habits
export interface PredefinedHabit {
  name: string;
  description: string;
  category: HabitCategory;
}

// Progress Types
export interface DailyProgress {
  date: string;
  total_habits: number;
  completed_habits: number;
  percentage: number;
}

export interface WeeklyProgress {
  start_date: string;
  end_date: string;
  total_habits: number;
  completed_habits: number;
  percentage: number;
}

export interface MonthlyProgress {
  month: number;
  year: number;
  total_habits: number;
  completed_habits: number;
  percentage: number;
}

// Community Types
export interface CommunityPost {
  id: string;
  user_id: string;
  content: string;
  is_anonymous: boolean;
  category: HabitCategory | null;
  likes_count: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  user_name?: string;
  user_avatar_id?: number;
  is_liked_by_me?: boolean;
}

export interface PostLike {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

// Leaderboard Types
export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  user_name: string;
  avatar_id: number;
  current_streak: number;
  total_completions: number;
}

export interface LeaderboardReward {
  id: string;
  rank: number; // 1, 2, or 3
  title: string;
  description: string;
  updated_at: string;
}

// Streak Types
export interface StreakInfo {
  user_id: string;
  current_streak: number;
  best_streak: number;
  last_completion_date: string | null;
  streak_updated_at: string;
}

export interface StreakRestore {
  id: string;
  user_id: string;
  days_restored: number;
  amount_paid: number;
  restored_at: string;
}

// Settings Types
export interface UserSettings {
  id: string;
  user_id: string;
  notifications_enabled: boolean;
  daily_reminder_time: string | null; // HH:MM format
  notification_sound: 'voice' | 'silent';
  theme: 'light' | 'dark' | 'system';
  created_at: string;
  updated_at: string;
}

// Ad Types
export interface AdState {
  last_ad_shown_at: string | null;
  ad_cooldown_minutes: number;
}

// Offline Sync Types
export interface SyncQueueItem {
  id: string;
  action: 'create' | 'update' | 'delete';
  table: string;
  data: Record<string, unknown>;
  created_at: string;
  synced: boolean;
}

// Navigation Types
export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Signup: undefined;
  EmailVerification: { email: string };
  MainTabs: undefined;
  TrialExpired: undefined;
  Subscription: undefined;
  HabitDetail: { habitId: string };
  AddHabit: undefined;
  SelectCategory: undefined;
  SelectPredefinedHabit: { category: HabitCategory };
  CreateCustomHabit: { category: HabitCategory };
  EditHabit: { habitId: string };
  DetailedReport: undefined;
  EditProfile: undefined;
  NotificationSettings: undefined;
  AppearanceSettings: undefined;
  About: undefined;
  TermsOfService: undefined;
  HelpSupport: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Habits: undefined;
  Community: undefined;
  Leaderboard: undefined;
  Profile: undefined;
};

// API Response Types
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  name: string;
  email: string;
  password: string;
}

export interface HabitFormData {
  name: string;
  description: string;
  category: HabitCategory;
}

export interface PostFormData {
  content: string;
  is_anonymous: boolean;
  category: HabitCategory | null;
}

