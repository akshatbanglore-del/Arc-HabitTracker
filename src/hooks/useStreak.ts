import { useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore, useHabitStore } from '../store';
import { format, parseISO, differenceInDays, subDays } from 'date-fns';

export const useStreak = () => {
  const { user, streak, refreshUser } = useAuthStore();
  const { habits, completions, dailyProgress } = useHabitStore();

  const checkAndUpdateStreak = useCallback(async () => {
    if (!user || !streak) return;

    const today = format(new Date(), 'yyyy-MM-dd');
    const totalHabits = habits.filter(h => h.is_active).length;
    
    if (totalHabits === 0) return;

    // Check if all habits are completed today
    const todayCompletions = completions.filter(c => c.completed_at === today);
    const allCompletedToday = todayCompletions.length >= totalHabits;

    // Get the last completion date
    const lastCompletionDate = streak.last_completion_date;

    if (allCompletedToday) {
      // User completed all habits today
      if (lastCompletionDate === today) {
        // Already updated for today
        return;
      }

      let newStreak = 1;

      if (lastCompletionDate) {
        const lastDate = parseISO(lastCompletionDate);
        const daysDiff = differenceInDays(new Date(), lastDate);

        if (daysDiff === 1) {
          // Consecutive day, increment streak
          newStreak = streak.current_streak + 1;
        } else if (daysDiff === 0) {
          // Same day, keep current streak
          newStreak = streak.current_streak;
        }
        // If daysDiff > 1, streak resets to 1
      }

      const newBestStreak = Math.max(newStreak, streak.best_streak);

      await supabase
        .from('streaks')
        .update({
          current_streak: newStreak,
          best_streak: newBestStreak,
          last_completion_date: today,
          streak_updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      await refreshUser();
    } else if (lastCompletionDate) {
      // Check if streak should be reset due to missed day
      const lastDate = parseISO(lastCompletionDate);
      const daysDiff = differenceInDays(new Date(), lastDate);

      if (daysDiff > 1 && streak.current_streak > 0) {
        // Missed a day, reset streak
        await supabase
          .from('streaks')
          .update({
            current_streak: 0,
            streak_updated_at: new Date().toISOString(),
          })
          .eq('user_id', user.id);

        await refreshUser();
      }
    }
  }, [user, streak, habits, completions, refreshUser]);

  const restoreStreak = useCallback(async (daysToRestore: number): Promise<{ success: boolean; error?: string }> => {
    if (!user || !streak) {
      return { success: false, error: 'Not authenticated' };
    }

    if (daysToRestore < 1 || daysToRestore > 5) {
      return { success: false, error: 'Can only restore 1-5 days' };
    }

    const amountToPay = daysToRestore * 1; // $1 per day

    try {
      // Record the restore
      const { error: restoreError } = await supabase
        .from('streak_restores')
        .insert({
          user_id: user.id,
          days_restored: daysToRestore,
          amount_paid: amountToPay,
        });

      if (restoreError) {
        return { success: false, error: restoreError.message };
      }

      // Calculate the new streak
      // The streak continues from where it was + restored days
      const today = format(new Date(), 'yyyy-MM-dd');
      const restoredDate = format(subDays(new Date(), daysToRestore), 'yyyy-MM-dd');

      await supabase
        .from('streaks')
        .update({
          current_streak: streak.current_streak + daysToRestore,
          last_completion_date: today,
          streak_updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      await refreshUser();
      return { success: true };

    } catch (error) {
      return { success: false, error: 'Failed to restore streak' };
    }
  }, [user, streak, refreshUser]);

  return {
    currentStreak: streak?.current_streak || 0,
    bestStreak: streak?.best_streak || 0,
    lastCompletionDate: streak?.last_completion_date,
    checkAndUpdateStreak,
    restoreStreak,
    canRestoreStreak: streak?.current_streak === 0 && streak?.best_streak > 0,
  };
};

