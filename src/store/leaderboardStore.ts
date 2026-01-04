import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { LeaderboardEntry, LeaderboardReward } from '../types';

interface LeaderboardState {
  entries: LeaderboardEntry[];
  rewards: LeaderboardReward[];
  isLoading: boolean;
  userRank: number | null;
  
  // Actions
  fetchLeaderboard: () => Promise<void>;
  fetchRewards: () => Promise<void>;
  getUserRank: (userId: string) => Promise<number | null>;
  subscribeToRealtime: () => () => void;
}

export const useLeaderboardStore = create<LeaderboardState>((set, get) => ({
  entries: [],
  rewards: [],
  isLoading: false,
  userRank: null,

  fetchLeaderboard: async () => {
    try {
      set({ isLoading: true });

      const { data, error } = await supabase
        .from('leaderboard')
        .select('*')
        .limit(100);

      if (error) throw error;

      set({
        entries: data as LeaderboardEntry[],
        isLoading: false,
      });

    } catch (error) {
      console.error('Fetch leaderboard error:', error);
      set({ isLoading: false });
    }
  },

  fetchRewards: async () => {
    try {
      const { data, error } = await supabase
        .from('leaderboard_rewards')
        .select('*')
        .order('rank', { ascending: true });

      if (error) throw error;

      set({ rewards: data as LeaderboardReward[] });

    } catch (error) {
      console.error('Fetch rewards error:', error);
    }
  },

  getUserRank: async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('leaderboard')
        .select('rank')
        .eq('user_id', userId)
        .single();

      if (error) {
        set({ userRank: null });
        return null;
      }

      const rank = data?.rank || null;
      set({ userRank: rank });
      return rank;

    } catch (error) {
      console.error('Get user rank error:', error);
      return null;
    }
  },

  subscribeToRealtime: () => {
    const streaksChannel = supabase
      .channel('leaderboard-streaks-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'streaks',
        },
        () => {
          // Refresh leaderboard when streaks change
          get().fetchLeaderboard();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(streaksChannel);
    };
  },
}));

