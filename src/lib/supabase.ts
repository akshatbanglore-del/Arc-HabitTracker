import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// =============================================
// SUPABASE CONFIGURATION
// =============================================
// 
// Replace these with your actual Supabase credentials
// from your Supabase project dashboard.
// 
// IMPORTANT: In production, use environment variables
// =============================================

const SUPABASE_URL = 'https://ifsfwomhaebhbzdhkjpe.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_N3cRmSmh9yKTyB2GNBxNJg_yG3nOjoR';

// Custom storage adapter using Expo SecureStore for mobile
// and localStorage for web
const ExpoSecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    return await SecureStore.getItemAsync(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Database type definitions for Supabase
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          avatar_id: number;
          created_at: string;
          email_verified: boolean;
          is_admin: boolean;
          trial_started_at: string | null;
          trial_expires_at: string | null;
        };
        Insert: {
          id?: string;
          email: string;
          name: string;
          avatar_id?: number;
          created_at?: string;
          email_verified?: boolean;
          is_admin?: boolean;
          trial_started_at?: string | null;
          trial_expires_at?: string | null;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          avatar_id?: number;
          email_verified?: boolean;
          is_admin?: boolean;
          trial_started_at?: string | null;
          trial_expires_at?: string | null;
        };
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan: string;
          status: string;
          started_at: string;
          expires_at: string | null;
          revenue_cat_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan: string;
          status?: string;
          started_at?: string;
          expires_at?: string | null;
          revenue_cat_id?: string | null;
        };
        Update: {
          plan?: string;
          status?: string;
          expires_at?: string | null;
          revenue_cat_id?: string | null;
          updated_at?: string;
        };
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          category: string;
          is_custom: boolean;
          created_at: string;
          updated_at: string;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          category: string;
          is_custom?: boolean;
          is_active?: boolean;
        };
        Update: {
          name?: string;
          description?: string | null;
          category?: string;
          is_active?: boolean;
          updated_at?: string;
        };
      };
      habit_completions: {
        Row: {
          id: string;
          habit_id: string;
          user_id: string;
          completed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          habit_id: string;
          user_id: string;
          completed_at: string;
        };
        Update: {
          completed_at?: string;
        };
      };
      streaks: {
        Row: {
          id: string;
          user_id: string;
          current_streak: number;
          best_streak: number;
          last_completion_date: string | null;
          streak_updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          current_streak?: number;
          best_streak?: number;
          last_completion_date?: string | null;
        };
        Update: {
          current_streak?: number;
          best_streak?: number;
          last_completion_date?: string | null;
          streak_updated_at?: string;
        };
      };
      streak_restores: {
        Row: {
          id: string;
          user_id: string;
          days_restored: number;
          amount_paid: number;
          restored_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          days_restored: number;
          amount_paid: number;
        };
        Update: never;
      };
      community_posts: {
        Row: {
          id: string;
          user_id: string;
          content: string;
          is_anonymous: boolean;
          category: string | null;
          likes_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          content: string;
          is_anonymous?: boolean;
          category?: string | null;
        };
        Update: {
          content?: string;
          is_anonymous?: boolean;
          category?: string | null;
          likes_count?: number;
          updated_at?: string;
        };
      };
      post_likes: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
        };
        Update: never;
      };
      user_settings: {
        Row: {
          id: string;
          user_id: string;
          notifications_enabled: boolean;
          daily_reminder_time: string | null;
          notification_sound: string;
          theme: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          notifications_enabled?: boolean;
          daily_reminder_time?: string | null;
          notification_sound?: string;
          theme?: string;
        };
        Update: {
          notifications_enabled?: boolean;
          daily_reminder_time?: string | null;
          notification_sound?: string;
          theme?: string;
          updated_at?: string;
        };
      };
      leaderboard_rewards: {
        Row: {
          id: string;
          rank: number;
          title: string;
          description: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          rank: number;
          title: string;
          description: string;
        };
        Update: {
          title?: string;
          description?: string;
          updated_at?: string;
        };
      };
      ad_tracking: {
        Row: {
          id: string;
          user_id: string;
          last_ad_shown_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          last_ad_shown_at: string;
        };
        Update: {
          last_ad_shown_at?: string;
        };
      };
    };
  };
};

