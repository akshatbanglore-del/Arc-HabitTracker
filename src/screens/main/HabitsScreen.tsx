import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { format } from 'date-fns';
import { useTheme } from '../../contexts/ThemeContext';
import { Card, CategoryBadge, Button } from '../../components/common';
import { useAuthStore, useHabitStore } from '../../store';
import { getCategoryInfo, HABIT_CATEGORIES } from '../../constants/categories';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList, MainTabParamList, Habit, HabitCategory } from '../../types';

type HabitsScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Habits'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type HabitsScreenProps = {
  navigation: HabitsScreenNavigationProp;
};

export const HabitsScreen: React.FC<HabitsScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const { user, isTrialExpired } = useAuthStore();
  const {
    habits,
    completions,
    dailyProgress,
    toggleCompletion,
    deleteHabit,
    fetchHabits,
  } = useHabitStore();
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const activeHabits = habits.filter(h => h.is_active);

  // Group habits by category
  const habitsByCategory = activeHabits.reduce((acc, habit) => {
    if (!acc[habit.category]) {
      acc[habit.category] = [];
    }
    acc[habit.category].push(habit);
    return acc;
  }, {} as Record<HabitCategory, Habit[]>);

  const isHabitCompletedToday = (habitId: string) => {
    return completions.some(c => c.habit_id === habitId && c.completed_at === today);
  };

  const handleToggleHabit = async (habitId: string) => {
    if (!user || isTrialExpired) return;
    await toggleCompletion(habitId, user.id, today);
  };

  const handleDeleteHabit = (habit: Habit) => {
    if (isTrialExpired) return;
    
    Alert.alert(
      'Delete Habit',
      `Are you sure you want to delete "${habit.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteHabit(habit.id);
          },
        },
      ]
    );
  };

  const handleEditHabit = (habitId: string) => {
    if (isTrialExpired) return;
    navigation.navigate('EditHabit', { habitId });
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          My Habits
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('AddHabit')}
          style={[
            styles.addButton,
            { backgroundColor: theme.colors.primary },
          ]}
          disabled={isTrialExpired}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressLabel, { color: theme.colors.textSecondary }]}>
            Today's Progress
          </Text>
          <Text style={[styles.progressValue, { color: theme.colors.primary }]}>
            {dailyProgress.completed_habits}/{dailyProgress.total_habits} completed
          </Text>
        </View>
        <View
          style={[
            styles.progressBar,
            { backgroundColor: theme.colors.backgroundSecondary },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: theme.colors.primary,
                width: `${dailyProgress.percentage}%`,
              },
            ]}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeHabits.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🌱</Text>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              No habits yet
            </Text>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              Start building your daily routine by adding your first habit.
            </Text>
            <Button
              title="Add Your First Habit"
              onPress={() => navigation.navigate('AddHabit')}
              style={{ marginTop: Spacing.lg }}
              disabled={isTrialExpired}
            />
          </View>
        ) : (
          Object.entries(habitsByCategory).map(([category, categoryHabits]) => {
            const categoryInfo = getCategoryInfo(category as HabitCategory);
            
            return (
              <View key={category} style={styles.categorySection}>
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryIcon}>{categoryInfo.icon}</Text>
                  <Text style={[styles.categoryName, { color: theme.colors.text }]}>
                    {categoryInfo.name}
                  </Text>
                  <View
                    style={[
                      styles.categoryCount,
                      { backgroundColor: categoryInfo.color + '20' },
                    ]}
                  >
                    <Text style={[styles.categoryCountText, { color: categoryInfo.color }]}>
                      {categoryHabits.length}
                    </Text>
                  </View>
                </View>

                {categoryHabits.map((habit) => {
                  const isCompleted = isHabitCompletedToday(habit.id);
                  
                  return (
                    <TouchableOpacity
                      key={habit.id}
                      onPress={() => handleToggleHabit(habit.id)}
                      onLongPress={() => handleDeleteHabit(habit)}
                      activeOpacity={0.7}
                      disabled={isTrialExpired}
                    >
                      <Card
                        style={[
                          styles.habitCard,
                          isCompleted && {
                            backgroundColor: theme.colors.success + '10',
                            borderColor: theme.colors.success,
                            borderWidth: 1,
                          },
                        ]}
                      >
                        <View style={styles.habitContent}>
                          <TouchableOpacity
                            onPress={() => handleToggleHabit(habit.id)}
                            disabled={isTrialExpired}
                          >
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
                                <Text style={styles.checkmark}>✓</Text>
                              )}
                            </View>
                          </TouchableOpacity>
                          
                          <TouchableOpacity
                            style={styles.habitInfo}
                            onPress={() => handleEditHabit(habit.id)}
                            disabled={isTrialExpired}
                          >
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
                                numberOfLines={2}
                              >
                                {habit.description}
                              </Text>
                            )}
                          </TouchableOpacity>
                          
                          <TouchableOpacity
                            onPress={() => handleEditHabit(habit.id)}
                            style={styles.editButton}
                            disabled={isTrialExpired}
                          >
                            <Text style={{ color: theme.colors.textSecondary }}>
                              ✏️
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </Card>
                    </TouchableOpacity>
                  );
                })}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: Typography.fontWeights.medium,
  },
  progressContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  progressLabel: {
    fontSize: Typography.fontSizes.sm,
  },
  progressValue: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
  },
  progressBar: {
    height: 8,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  categorySection: {
    marginBottom: Spacing.xl,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  categoryIcon: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  categoryName: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    flex: 1,
  },
  categoryCount: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  categoryCountText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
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
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: Typography.fontWeights.bold,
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
  editButton: {
    padding: Spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: Typography.fontSizes.base,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
});

