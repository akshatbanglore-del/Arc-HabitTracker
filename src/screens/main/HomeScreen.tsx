import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { useTheme } from '../../contexts/ThemeContext';
import { Card, ProgressRing, Button } from '../../components/common';
import { useAuthStore, useHabitStore } from '../../store';
import { useGreeting, useStreak } from '../../hooks';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList, MainTabParamList } from '../../types';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type HomeScreenProps = {
  navigation: HomeScreenNavigationProp;
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const { user, isTrialExpired, hasActiveSubscription } = useAuthStore();
  const {
    habits,
    completions,
    dailyProgress,
    weeklyProgress,
    monthlyProgress,
    fetchHabits,
    fetchCompletions,
    toggleCompletion,
    isLoading,
    subscribeToRealtime,
  } = useHabitStore();
  const greeting = useGreeting(user?.name || 'User');
  const { currentStreak, checkAndUpdateStreak } = useStreak();

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (user) {
      fetchHabits(user.id);
      const startDate = format(startOfMonth(new Date()), 'yyyy-MM-dd');
      const endDate = format(endOfMonth(new Date()), 'yyyy-MM-dd');
      fetchCompletions(user.id, startDate, endDate);
      
      const unsubscribe = subscribeToRealtime(user.id);
      return () => unsubscribe();
    }
  }, [user]);

  useEffect(() => {
    checkAndUpdateStreak();
  }, [completions]);

  const onRefresh = useCallback(() => {
    if (user) {
      fetchHabits(user.id);
      const startDate = format(startOfMonth(new Date()), 'yyyy-MM-dd');
      const endDate = format(endOfMonth(new Date()), 'yyyy-MM-dd');
      fetchCompletions(user.id, startDate, endDate);
    }
  }, [user]);

  const isHabitCompletedToday = (habitId: string) => {
    return completions.some(c => c.habit_id === habitId && c.completed_at === today);
  };

  const handleToggleHabit = async (habitId: string) => {
    if (!user || isTrialExpired) return;
    await toggleCompletion(habitId, user.id, today);
  };

  const activeHabits = habits.filter(h => h.is_active);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.colors.text }]}>
              {greeting}
            </Text>
            <Text style={[styles.date, { color: theme.colors.textSecondary }]}>
              {format(new Date(), 'EEEE, MMMM d')}
            </Text>
          </View>
          <View style={[styles.streakContainer, { backgroundColor: theme.colors.primary + '15' }]}>
            <Ionicons name="flame" size={20} color={theme.colors.primary} />
            <Text style={[styles.streakCount, { color: theme.colors.primary }]}>
              {currentStreak}
            </Text>
          </View>
        </View>

        {/* Trial Banner */}
        {!hasActiveSubscription && !isTrialExpired && (
          <Card
            style={[
              styles.trialBanner,
              { backgroundColor: theme.colors.primaryGlow },
            ]}
          >
            <View style={styles.trialContent}>
              <Ionicons name="gift-outline" size={20} color={theme.colors.primary} />
              <Text style={[styles.trialText, { color: theme.colors.primary }]}>
                You're on a 3-day free trial
              </Text>
            </View>
          </Card>
        )}

        {/* Progress Section */}
        <View style={styles.progressSection}>
          {/* Main Day Progress */}
          <View style={styles.mainProgress}>
            <ProgressRing
              progress={dailyProgress.percentage}
              size={180}
              strokeWidth={14}
              color={theme.colors.primary}
              label="DAY"
              labelPosition="inside"
            />
          </View>

          {/* Secondary Progress */}
          <View style={styles.secondaryProgress}>
            <View style={styles.progressItem}>
              <ProgressRing
                progress={weeklyProgress.percentage}
                size={90}
                strokeWidth={8}
                color={theme.colors.accent}
                showPercentage={true}
              />
              <Text style={[styles.progressLabel, { color: theme.colors.textSecondary }]}>
                WEEK
              </Text>
            </View>
            <View style={styles.progressItem}>
              <ProgressRing
                progress={monthlyProgress.percentage}
                size={90}
                strokeWidth={8}
                color={theme.colors.accentDark}
                showPercentage={true}
              />
              <Text style={[styles.progressLabel, { color: theme.colors.textSecondary }]}>
                MONTH
              </Text>
            </View>
          </View>
        </View>

        {/* Detailed Report Button */}
        <Button
          title="See Detailed Report"
          onPress={() => navigation.navigate('DetailedReport')}
          variant="outline"
          fullWidth
          style={{ marginBottom: Spacing.xl }}
        />

        {/* Today's Habits */}
        <View style={styles.habitsSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Today's Habits
          </Text>
          
          {activeHabits.length === 0 ? (
            <Card style={{ marginTop: Spacing.md }}>
              <View style={styles.emptyState}>
                <View style={[styles.emptyIconContainer, { backgroundColor: theme.colors.primary + '15' }]}>
                  <Ionicons name="add-circle-outline" size={40} color={theme.colors.primary} />
                </View>
                <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
                  Start Your Journey
                </Text>
                <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                  Add your first habit to begin tracking your progress
                </Text>
                <Button
                  title="Add Habit"
                  onPress={() => navigation.navigate('AddHabit')}
                  size="small"
                  style={{ marginTop: Spacing.lg }}
                  disabled={isTrialExpired}
                />
              </View>
            </Card>
          ) : (
            activeHabits.map((habit) => {
              const isCompleted = isHabitCompletedToday(habit.id);
              return (
                <TouchableOpacity
                  key={habit.id}
                  onPress={() => handleToggleHabit(habit.id)}
                  activeOpacity={0.7}
                  disabled={isTrialExpired}
                >
                  <Card
                    style={[
                      styles.habitCard,
                      isCompleted && {
                        backgroundColor: theme.colors.success + '15',
                        borderColor: theme.colors.success,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <View style={styles.habitContent}>
                      <View
                        style={[
                          styles.checkbox,
                          {
                            backgroundColor: isCompleted
                              ? theme.colors.success
                              : 'transparent',
                            borderColor: isCompleted
                              ? theme.colors.success
                              : theme.colors.border,
                          },
                        ]}
                      >
                        {isCompleted && (
                          <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                        )}
                      </View>
                      <View style={styles.habitInfo}>
                        <Text
                          style={[
                            styles.habitName,
                            { color: theme.colors.text },
                            isCompleted && styles.habitNameCompleted,
                          ]}
                        >
                          {habit.name}
                        </Text>
                        {habit.description && (
                          <Text
                            style={[
                              styles.habitDescription,
                              { color: theme.colors.textSecondary },
                            ]}
                            numberOfLines={1}
                          >
                            {habit.description}
                          </Text>
                        )}
                      </View>
                    </View>
                  </Card>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* Motivation */}
        <Card
          style={[
            styles.motivationCard,
            { backgroundColor: theme.colors.backgroundSecondary },
          ]}
        >
          <View style={styles.motivationContent}>
            <Ionicons 
              name={dailyProgress.percentage === 100 ? "star" : "rocket-outline"} 
              size={24} 
              color={theme.colors.primary} 
            />
            <View style={styles.motivationText}>
              <Text style={[styles.motivationTitle, { color: theme.colors.text }]}>
                {dailyProgress.percentage === 100
                  ? "Amazing! You're all done for today!"
                  : `Keep going! You're ${dailyProgress.percentage}% done today.`}
              </Text>
              <Text style={[styles.motivationSubtitle, { color: theme.colors.textSecondary }]}>
                Small steps lead to big changes.
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl,
    paddingTop: Spacing.md,
  },
  greeting: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
  },
  date: {
    fontSize: Typography.fontSizes.base,
    marginTop: Spacing.xs,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    gap: 6,
  },
  streakCount: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
  },
  trialBanner: {
    marginBottom: Spacing.xl,
    padding: Spacing.md,
  },
  trialContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  trialText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
  },
  progressSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  mainProgress: {
    marginBottom: Spacing.xl,
  },
  secondaryProgress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing['3xl'],
  },
  progressItem: {
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    marginTop: Spacing.sm,
    letterSpacing: 1,
  },
  habitsSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.md,
  },
  habitCard: {
    marginBottom: Spacing.sm,
  },
  habitContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  habitInfo: {
    flex: 1,
  },
  habitName: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
  },
  habitNameCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
  habitDescription: {
    fontSize: Typography.fontSizes.sm,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.xs,
  },
  emptyText: {
    fontSize: Typography.fontSizes.sm,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  motivationCard: {
    paddingVertical: Spacing.lg,
  },
  motivationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  motivationText: {
    flex: 1,
  },
  motivationTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: 2,
  },
  motivationSubtitle: {
    fontSize: Typography.fontSizes.sm,
  },
});

