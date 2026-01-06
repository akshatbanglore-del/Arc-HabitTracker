import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { Habit, HabitCompletion, HabitCategory, DailyProgress, WeeklyProgress, MonthlyProgress } from '../types';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, getDaysInMonth, differenceInDays, parseISO, isAfter, isBefore, startOfDay, addDays } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

interface HabitState {
  habits: Habit[];
  completions: HabitCompletion[];
  isLoading: boolean;
  
  // Computed progress
  dailyProgress: DailyProgress;
  weeklyProgress: WeeklyProgress;
  monthlyProgress: MonthlyProgress;
  
  // Offline queue
  syncQueue: Array<{
    id: string;
    action: 'create' | 'update' | 'delete' | 'complete' | 'uncomplete';
    table: string;
    data: Record<string, unknown>;
  }>;
  
  // Actions
  fetchHabits: (userId: string) => Promise<void>;
  fetchCompletions: (userId: string, startDate: string, endDate: string) => Promise<void>;
  createHabit: (habit: Omit<Habit, 'id' | 'created_at' | 'updated_at'>) => Promise<{ success: boolean; error?: string }>;
  updateHabit: (habitId: string, data: Partial<Habit>) => Promise<{ success: boolean; error?: string }>;
  deleteHabit: (habitId: string) => Promise<{ success: boolean; error?: string }>;
  toggleCompletion: (habitId: string, userId: string, date: string) => Promise<{ success: boolean; error?: string }>;
  calculateProgress: (userId: string) => void;
  getMonthlyReport: (userId: string, year: number, month: number) => Promise<DailyProgress[]>;
  syncOfflineChanges: () => Promise<void>;
  subscribeToRealtime: (userId: string) => () => void;
}

export const useHabitStore = create<HabitState>()(
  persist(
    (set, get) => ({
      habits: [],
      completions: [],
      isLoading: false,
      dailyProgress: { date: '', total_habits: 0, completed_habits: 0, percentage: 0 },
      weeklyProgress: { start_date: '', end_date: '', total_habits: 0, completed_habits: 0, percentage: 0 },
      monthlyProgress: { month: 0, year: 0, total_habits: 0, completed_habits: 0, percentage: 0 },
      syncQueue: [],

      fetchHabits: async (userId: string) => {
        try {
          set({ isLoading: true });

          const { data, error } = await supabase
            .from('habits')
            .select('*')
            .eq('user_id', userId)
            .eq('is_active', true)
            .order('created_at', { ascending: true });

          if (error) throw error;

          set({ habits: data as Habit[], isLoading: false });
          get().calculateProgress(userId);

        } catch (error) {
          console.error('Fetch habits error:', error);
          set({ isLoading: false });
        }
      },

      fetchCompletions: async (userId: string, startDate: string, endDate: string) => {
        try {
          const { data, error } = await supabase
            .from('habit_completions')
            .select('*')
            .eq('user_id', userId)
            .gte('completed_at', startDate)
            .lte('completed_at', endDate);

          if (error) throw error;

          set({ completions: data as HabitCompletion[] });
          get().calculateProgress(userId);

        } catch (error) {
          console.error('Fetch completions error:', error);
        }
      },

      createHabit: async (habit) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        
        const newHabit: Habit = {
          ...habit,
          id,
          created_at: now,
          updated_at: now,
        };

        // Optimistic update
        set(state => ({ habits: [...state.habits, newHabit] }));

        try {
          const { error } = await supabase
            .from('habits')
            .insert(newHabit);

          if (error) {
            // Rollback and queue for sync
            set(state => ({
              habits: state.habits.filter(h => h.id !== id),
              syncQueue: [...state.syncQueue, {
                id: uuidv4(),
                action: 'create',
                table: 'habits',
                data: newHabit,
              }],
            }));
            return { success: false, error: error.message };
          }

          get().calculateProgress(habit.user_id);
          return { success: true };

        } catch (error) {
          // Queue for offline sync
          set(state => ({
            syncQueue: [...state.syncQueue, {
              id: uuidv4(),
              action: 'create',
              table: 'habits',
              data: newHabit,
            }],
          }));
          return { success: true }; // Return success for offline mode
        }
      },

      updateHabit: async (habitId: string, data: Partial<Habit>) => {
        const { habits } = get();
        const habit = habits.find(h => h.id === habitId);
        
        if (!habit) return { success: false, error: 'Habit not found' };

        // Optimistic update
        set(state => ({
          habits: state.habits.map(h => 
            h.id === habitId ? { ...h, ...data, updated_at: new Date().toISOString() } : h
          ),
        }));

        try {
          const { error } = await supabase
            .from('habits')
            .update({ ...data, updated_at: new Date().toISOString() })
            .eq('id', habitId);

          if (error) {
            // Rollback
            set(state => ({
              habits: state.habits.map(h => h.id === habitId ? habit : h),
            }));
            return { success: false, error: error.message };
          }

          return { success: true };

        } catch (error) {
          set(state => ({
            syncQueue: [...state.syncQueue, {
              id: uuidv4(),
              action: 'update',
              table: 'habits',
              data: { id: habitId, ...data },
            }],
          }));
          return { success: true };
        }
      },

      deleteHabit: async (habitId: string) => {
        const { habits } = get();
        const habit = habits.find(h => h.id === habitId);

        // Optimistic update - soft delete
        set(state => ({
          habits: state.habits.filter(h => h.id !== habitId),
        }));

        try {
          const { error } = await supabase
            .from('habits')
            .update({ is_active: false })
            .eq('id', habitId);

          if (error) {
            // Rollback
            if (habit) {
              set(state => ({ habits: [...state.habits, habit] }));
            }
            return { success: false, error: error.message };
          }

          if (habit) {
            get().calculateProgress(habit.user_id);
          }
          return { success: true };

        } catch (error) {
          set(state => ({
            syncQueue: [...state.syncQueue, {
              id: uuidv4(),
              action: 'delete',
              table: 'habits',
              data: { id: habitId },
            }],
          }));
          return { success: true };
        }
      },

      toggleCompletion: async (habitId: string, userId: string, date: string) => {
        const { completions } = get();
        const existingCompletion = completions.find(
          c => c.habit_id === habitId && c.completed_at === date
        );

        if (existingCompletion) {
          // Uncomplete - remove the completion
          set(state => ({
            completions: state.completions.filter(c => c.id !== existingCompletion.id),
          }));

          try {
            const { error } = await supabase
              .from('habit_completions')
              .delete()
              .eq('id', existingCompletion.id);

            if (error) {
              // Rollback
              set(state => ({ completions: [...state.completions, existingCompletion] }));
              return { success: false, error: error.message };
            }

            get().calculateProgress(userId);
            return { success: true };

          } catch (error) {
            set(state => ({
              syncQueue: [...state.syncQueue, {
                id: uuidv4(),
                action: 'uncomplete',
                table: 'habit_completions',
                data: { id: existingCompletion.id },
              }],
            }));
            get().calculateProgress(userId);
            return { success: true };
          }
        } else {
          // Complete - add new completion
          const newCompletion: HabitCompletion = {
            id: uuidv4(),
            habit_id: habitId,
            user_id: userId,
            completed_at: date,
            created_at: new Date().toISOString(),
          };

          set(state => ({ completions: [...state.completions, newCompletion] }));

          try {
            const { error } = await supabase
              .from('habit_completions')
              .insert(newCompletion);

            if (error) {
              // Rollback
              set(state => ({
                completions: state.completions.filter(c => c.id !== newCompletion.id),
              }));
              return { success: false, error: error.message };
            }

            get().calculateProgress(userId);
            return { success: true };

          } catch (error) {
            set(state => ({
              syncQueue: [...state.syncQueue, {
                id: uuidv4(),
                action: 'complete',
                table: 'habit_completions',
                data: newCompletion,
              }],
            }));
            get().calculateProgress(userId);
            return { success: true };
          }
        }
      },

      calculateProgress: (userId: string) => {
        const { habits, completions } = get();
        const today = format(new Date(), 'yyyy-MM-dd');
        const activeHabits = habits.filter(h => h.is_active);
        const totalHabits = activeHabits.length;

        if (totalHabits === 0) {
          set({
            dailyProgress: { date: today, total_habits: 0, completed_habits: 0, percentage: 0 },
            weeklyProgress: { start_date: '', end_date: '', total_habits: 0, completed_habits: 0, percentage: 0 },
            monthlyProgress: { month: 0, year: 0, total_habits: 0, completed_habits: 0, percentage: 0 },
          });
          return;
        }

        // Daily progress
        const todayCompletions = completions.filter(c => c.completed_at === today);
        const dailyCompleted = todayCompletions.length;
        const dailyPercentage = Math.round((dailyCompleted / totalHabits) * 100);

        // Weekly progress - from user's first habit creation or start of week
        const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
        const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
        
        // Find the earliest habit creation date
        const earliestHabit = activeHabits.reduce((earliest, habit) => {
          const habitDate = parseISO(habit.created_at);
          return !earliest || isBefore(habitDate, earliest) ? habitDate : earliest;
        }, null as Date | null);

        // Calculate days user has been active this week
        let weeklyStartDate = weekStart;
        if (earliestHabit && isAfter(earliestHabit, weekStart)) {
          weeklyStartDate = startOfDay(earliestHabit);
        }
        
        const daysActiveThisWeek = differenceInDays(new Date(), weeklyStartDate) + 1;
        const weeklyTotalPossible = totalHabits * Math.min(daysActiveThisWeek, 7);
        
        const weeklyCompletions = completions.filter(c => {
          const completedDate = parseISO(c.completed_at);
          return !isBefore(completedDate, weeklyStartDate) && !isAfter(completedDate, weekEnd);
        });
        const weeklyCompleted = weeklyCompletions.length;
        const weeklyPercentage = weeklyTotalPossible > 0 
          ? Math.round((weeklyCompleted / weeklyTotalPossible) * 100) 
          : 0;

        // Monthly progress
        const monthStart = startOfMonth(new Date());
        const monthEnd = endOfMonth(new Date());
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();

        let monthlyStartDate = monthStart;
        if (earliestHabit && isAfter(earliestHabit, monthStart)) {
          monthlyStartDate = startOfDay(earliestHabit);
        }

        const daysActiveThisMonth = differenceInDays(new Date(), monthlyStartDate) + 1;
        const monthlyTotalPossible = totalHabits * Math.min(daysActiveThisMonth, getDaysInMonth(new Date()));
        
        const monthlyCompletions = completions.filter(c => {
          const completedDate = parseISO(c.completed_at);
          return !isBefore(completedDate, monthlyStartDate) && !isAfter(completedDate, monthEnd);
        });
        const monthlyCompleted = monthlyCompletions.length;
        const monthlyPercentage = monthlyTotalPossible > 0 
          ? Math.round((monthlyCompleted / monthlyTotalPossible) * 100) 
          : 0;

        set({
          dailyProgress: {
            date: today,
            total_habits: totalHabits,
            completed_habits: dailyCompleted,
            percentage: dailyPercentage,
          },
          weeklyProgress: {
            start_date: format(weeklyStartDate, 'yyyy-MM-dd'),
            end_date: format(weekEnd, 'yyyy-MM-dd'),
            total_habits: weeklyTotalPossible,
            completed_habits: weeklyCompleted,
            percentage: weeklyPercentage,
          },
          monthlyProgress: {
            month: currentMonth,
            year: currentYear,
            total_habits: monthlyTotalPossible,
            completed_habits: monthlyCompleted,
            percentage: monthlyPercentage,
          },
        });
      },

      getMonthlyReport: async (userId: string, year: number, month: number) => {
        const startDate = format(new Date(year, month - 1, 1), 'yyyy-MM-dd');
        const endDate = format(endOfMonth(new Date(year, month - 1, 1)), 'yyyy-MM-dd');
        const daysInMonth = getDaysInMonth(new Date(year, month - 1, 1));

        try {
          // Get habits that existed during this month
          const { data: habitsData } = await supabase
            .from('habits')
            .select('*')
            .eq('user_id', userId)
            .lte('created_at', endDate + 'T23:59:59.999Z');

          // Get completions for the month
          const { data: completionsData } = await supabase
            .from('habit_completions')
            .select('*')
            .eq('user_id', userId)
            .gte('completed_at', startDate)
            .lte('completed_at', endDate);

          const habits = habitsData as Habit[] || [];
          const completions = completionsData as HabitCompletion[] || [];

          // Build daily report
          const report: DailyProgress[] = [];
          
          for (let day = 1; day <= daysInMonth; day++) {
            const date = format(new Date(year, month - 1, day), 'yyyy-MM-dd');
            
            // Count habits that existed on this day
            const habitsOnDay = habits.filter(h => {
              const createdDate = format(parseISO(h.created_at), 'yyyy-MM-dd');
              return createdDate <= date && h.is_active;
            });
            
            const completionsOnDay = completions.filter(c => c.completed_at === date);
            const totalHabits = habitsOnDay.length;
            const completedHabits = completionsOnDay.length;
            
            report.push({
              date,
              total_habits: totalHabits,
              completed_habits: completedHabits,
              percentage: totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0,
            });
          }

          return report;

        } catch (error) {
          console.error('Get monthly report error:', error);
          return [];
        }
      },

      syncOfflineChanges: async () => {
        const { syncQueue } = get();
        
        if (syncQueue.length === 0) return;

        const successfulSyncs: string[] = [];

        for (const item of syncQueue) {
          try {
            switch (item.action) {
              case 'create':
                await supabase.from(item.table).insert(item.data);
                break;
              case 'update':
                const { id, ...updateData } = item.data as { id: string } & Record<string, unknown>;
                await supabase.from(item.table).update(updateData).eq('id', id);
                break;
              case 'delete':
                await supabase.from(item.table).update({ is_active: false }).eq('id', item.data.id);
                break;
              case 'complete':
                await supabase.from(item.table).insert(item.data);
                break;
              case 'uncomplete':
                await supabase.from(item.table).delete().eq('id', item.data.id);
                break;
            }
            successfulSyncs.push(item.id);
          } catch (error) {
            console.error('Sync error:', error);
          }
        }

        // Remove successfully synced items
        set(state => ({
          syncQueue: state.syncQueue.filter(item => !successfulSyncs.includes(item.id)),
        }));
      },

      subscribeToRealtime: (userId: string) => {
        const habitsChannel = supabase
          .channel('habits-changes')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'habits',
              filter: `user_id=eq.${userId}`,
            },
            (payload) => {
              const { habits } = get();
              
              if (payload.eventType === 'INSERT') {
                const newHabit = payload.new as Habit;
                // Check if habit already exists (from optimistic update)
                const exists = habits.some(h => h.id === newHabit.id);
                if (!exists) {
                  set(state => ({
                    habits: [...state.habits, newHabit],
                  }));
                }
              } else if (payload.eventType === 'UPDATE') {
                set(state => ({
                  habits: state.habits.map(h => 
                    h.id === (payload.new as Habit).id ? (payload.new as Habit) : h
                  ),
                }));
              } else if (payload.eventType === 'DELETE') {
                set(state => ({
                  habits: state.habits.filter(h => h.id !== (payload.old as Habit).id),
                }));
              }
              get().calculateProgress(userId);
            }
          )
          .subscribe();

        const completionsChannel = supabase
          .channel('completions-changes')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'habit_completions',
              filter: `user_id=eq.${userId}`,
            },
            (payload) => {
              const { completions } = get();
              
              if (payload.eventType === 'INSERT') {
                const newCompletion = payload.new as HabitCompletion;
                // Check if completion already exists (from optimistic update)
                const exists = completions.some(c => c.id === newCompletion.id);
                if (!exists) {
                  set(state => ({
                    completions: [...state.completions, newCompletion],
                  }));
                }
              } else if (payload.eventType === 'DELETE') {
                set(state => ({
                  completions: state.completions.filter(c => c.id !== (payload.old as HabitCompletion).id),
                }));
              }
              get().calculateProgress(userId);
            }
          )
          .subscribe();

        // Return unsubscribe function
        return () => {
          supabase.removeChannel(habitsChannel);
          supabase.removeChannel(completionsChannel);
        };
      },
    }),
    {
      name: 'arc-habits-storage',
      getStorage: () => AsyncStorage,
      partialize: (state) => ({
        habits: state.habits,
        completions: state.completions,
        syncQueue: state.syncQueue,
      }),
    }
  )
);

