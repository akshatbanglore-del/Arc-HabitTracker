import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { User, Subscription, UserSettings, StreakInfo } from '../types';
import { addDays, isAfter, parseISO } from 'date-fns';

interface AuthState {
  user: User | null;
  subscription: Subscription | null;
  settings: UserSettings | null;
  streak: StreakInfo | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  isTrialExpired: boolean;
  hasActiveSubscription: boolean;
  showAds: boolean;
  
  // Actions
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resendVerificationEmail: () => Promise<{ success: boolean; error?: string }>;
  refreshUser: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  updateSettings: (data: Partial<UserSettings>) => Promise<{ success: boolean; error?: string }>;
  checkTrialStatus: () => boolean;
  checkSubscriptionStatus: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      subscription: null,
      settings: null,
      streak: null,
      isLoading: true,
      isAuthenticated: false,
      isEmailVerified: false,
      isTrialExpired: false,
      hasActiveSubscription: false,
      showAds: true,

      initialize: async () => {
        try {
          set({ isLoading: true });

          const { data: { session } } = await supabase.auth.getSession();
          
          if (!session?.user) {
            set({ 
              isLoading: false, 
              isAuthenticated: false,
              user: null,
              subscription: null,
              settings: null,
              streak: null,
            });
            return;
          }

          // Fetch user profile
          const { data: userData } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single();

          // Fetch subscription
          const { data: subscriptionData } = await supabase
            .from('subscriptions')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

          // Fetch settings
          const { data: settingsData } = await supabase
            .from('user_settings')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

          // Fetch streak
          const { data: streakData } = await supabase
            .from('streaks')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

          const user = userData as User;
          const subscription = subscriptionData as Subscription;
          const isTrialExpired = get().checkTrialStatus();
          const hasActiveSubscription = get().checkSubscriptionStatus();
          
          // Determine if ads should be shown
          const showAds = !hasActiveSubscription || 
            subscription?.plan === 'monthly_with_ads' || 
            subscription?.plan === 'yearly_with_ads' ||
            subscription?.plan === 'free';

          set({
            user,
            subscription,
            settings: settingsData as UserSettings,
            streak: streakData as StreakInfo,
            isLoading: false,
            isAuthenticated: true,
            isEmailVerified: user?.email_verified || false,
            isTrialExpired,
            hasActiveSubscription,
            showAds,
          });

          // Set up auth state change listener
          supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_OUT') {
              set({
                user: null,
                subscription: null,
                settings: null,
                streak: null,
                isAuthenticated: false,
                isEmailVerified: false,
              });
            } else if (event === 'SIGNED_IN' && session) {
              await get().refreshUser();
            }
          });

        } catch (error) {
          console.error('Auth initialization error:', error);
          set({ isLoading: false, isAuthenticated: false });
        }
      },

      signIn: async (email: string, password: string) => {
        try {
          set({ isLoading: true });
          
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (error) {
            set({ isLoading: false });
            return { success: false, error: error.message };
          }

          await get().initialize();
          return { success: true };

        } catch (error) {
          set({ isLoading: false });
          return { success: false, error: 'An unexpected error occurred' };
        }
      },

      signUp: async (name: string, email: string, password: string) => {
        try {
          set({ isLoading: true });

          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { name },
              emailRedirectTo: 'arc://auth/callback',
            },
          });

          if (error) {
            set({ isLoading: false });
            return { success: false, error: error.message };
          }

          set({ isLoading: false });
          return { success: true };

        } catch (error) {
          set({ isLoading: false });
          return { success: false, error: 'An unexpected error occurred' };
        }
      },

      signInWithGoogle: async () => {
        try {
          const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo: 'arc://auth/callback',
              queryParams: {
                access_type: 'offline',
                prompt: 'consent',
              },
            },
          });

          if (error) {
            return { success: false, error: error.message };
          }

          return { success: true };

        } catch (error) {
          return { success: false, error: 'An unexpected error occurred' };
        }
      },

      signOut: async () => {
        try {
          await supabase.auth.signOut();
          set({
            user: null,
            subscription: null,
            settings: null,
            streak: null,
            isAuthenticated: false,
            isEmailVerified: false,
          });
        } catch (error) {
          console.error('Sign out error:', error);
        }
      },

      resendVerificationEmail: async () => {
        try {
          const { user } = get();
          if (!user?.email) {
            return { success: false, error: 'No email found' };
          }

          const { error } = await supabase.auth.resend({
            type: 'signup',
            email: user.email,
          });

          if (error) {
            return { success: false, error: error.message };
          }

          return { success: true };

        } catch (error) {
          return { success: false, error: 'An unexpected error occurred' };
        }
      },

      refreshUser: async () => {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          
          if (!session?.user) return;

          const { data: userData } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single();

          const { data: subscriptionData } = await supabase
            .from('subscriptions')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

          const { data: settingsData } = await supabase
            .from('user_settings')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

          const { data: streakData } = await supabase
            .from('streaks')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

          const user = userData as User;
          const subscription = subscriptionData as Subscription;

          set({
            user,
            subscription,
            settings: settingsData as UserSettings,
            streak: streakData as StreakInfo,
            isEmailVerified: user?.email_verified || false,
          });

        } catch (error) {
          console.error('Refresh user error:', error);
        }
      },

      updateProfile: async (data: Partial<User>) => {
        try {
          const { user } = get();
          if (!user) return { success: false, error: 'Not authenticated' };

          const { error } = await supabase
            .from('users')
            .update(data)
            .eq('id', user.id);

          if (error) {
            return { success: false, error: error.message };
          }

          set({ user: { ...user, ...data } });
          return { success: true };

        } catch (error) {
          return { success: false, error: 'An unexpected error occurred' };
        }
      },

      updateSettings: async (data: Partial<UserSettings>) => {
        try {
          const { user, settings } = get();
          if (!user || !settings) return { success: false, error: 'Not authenticated' };

          const { error } = await supabase
            .from('user_settings')
            .update(data)
            .eq('user_id', user.id);

          if (error) {
            return { success: false, error: error.message };
          }

          set({ settings: { ...settings, ...data } });
          return { success: true };

        } catch (error) {
          return { success: false, error: 'An unexpected error occurred' };
        }
      },

      checkTrialStatus: () => {
        const { user, subscription } = get();
        
        // If user has a paid subscription, trial doesn't matter
        if (subscription && subscription.plan !== 'free' && subscription.status === 'active') {
          return false;
        }

        // Check if trial is expired
        if (user?.trial_expires_at) {
          const expiryDate = parseISO(user.trial_expires_at);
          return isAfter(new Date(), expiryDate);
        }

        return false;
      },

      checkSubscriptionStatus: () => {
        const { subscription } = get();
        
        if (!subscription || subscription.plan === 'free') {
          return false;
        }

        if (subscription.status !== 'active') {
          return false;
        }

        // Lifetime subscriptions don't expire
        if (subscription.plan === 'lifetime') {
          return true;
        }

        // Check if subscription is expired
        if (subscription.expires_at) {
          const expiryDate = parseISO(subscription.expires_at);
          return !isAfter(new Date(), expiryDate);
        }

        return true;
      },
    }),
    {
      name: 'arc-auth-storage',
      getStorage: () => AsyncStorage,
      partialize: (state) => ({
        user: state.user,
        subscription: state.subscription,
        settings: state.settings,
        streak: state.streak,
      }),
    }
  )
);

