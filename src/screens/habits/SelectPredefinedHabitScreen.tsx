import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { Card, Button } from '../../components/common';
import { useAuthStore, useHabitStore } from '../../store';
import { PREDEFINED_HABITS, getCategoryInfo } from '../../constants/categories';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList, PredefinedHabit } from '../../types';

type SelectPredefinedHabitScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SelectPredefinedHabit'>;
  route: RouteProp<RootStackParamList, 'SelectPredefinedHabit'>;
};

export const SelectPredefinedHabitScreen: React.FC<SelectPredefinedHabitScreenProps> = ({
  navigation,
  route,
}) => {
  const { theme } = useTheme();
  const { user } = useAuthStore();
  const { createHabit, habits } = useHabitStore();
  const { category } = route.params;
  
  const categoryInfo = getCategoryInfo(category);
  const predefinedHabits = PREDEFINED_HABITS[category];

  const handleSelectHabit = async (habit: PredefinedHabit) => {
    if (!user) return;

    // Check if habit already exists
    const existingHabit = habits.find(
      h => h.name.toLowerCase() === habit.name.toLowerCase() && h.is_active
    );
    
    if (existingHabit) {
      Alert.alert('Habit Exists', 'You already have this habit in your list.');
      return;
    }

    const result = await createHabit({
      user_id: user.id,
      name: habit.name,
      description: habit.description,
      category: habit.category,
      is_custom: false,
      is_active: true,
    });

    if (result.success) {
      navigation.popToTop();
    } else {
      Alert.alert('Error', result.error || 'Failed to add habit');
    }
  };

  const handleCreateCustom = () => {
    navigation.navigate('CreateCustomHabit', { category });
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={[styles.backIcon, { color: theme.colors.text }]}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.categoryIcon}>{categoryInfo.icon}</Text>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            {categoryInfo.name}
          </Text>
        </View>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Select a habit or create your own
        </Text>

        {/* Predefined Habits */}
        {predefinedHabits.map((habit, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => handleSelectHabit(habit)}
          >
            <Card style={styles.habitCard}>
              <View style={styles.habitContent}>
                <View
                  style={[
                    styles.habitIndicator,
                    { backgroundColor: categoryInfo.color },
                  ]}
                />
                <View style={styles.habitInfo}>
                  <Text style={[styles.habitName, { color: theme.colors.text }]}>
                    {habit.name}
                  </Text>
                  <Text
                    style={[styles.habitDescription, { color: theme.colors.textSecondary }]}
                    numberOfLines={2}
                  >
                    {habit.description}
                  </Text>
                </View>
                <Text style={[styles.addIcon, { color: theme.colors.primary }]}>
                  +
                </Text>
              </View>
            </Card>
          </TouchableOpacity>
        ))}

        {/* Create Custom */}
        <View style={styles.customSection}>
          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
            <Text style={[styles.dividerText, { color: theme.colors.textTertiary }]}>
              or
            </Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
          </View>

          <Button
            title="Create Custom Habit"
            onPress={handleCreateCustom}
            variant="outline"
            fullWidth
          />
        </View>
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
    paddingVertical: Spacing.md,
  },
  backButton: {
    padding: Spacing.sm,
    marginLeft: -Spacing.sm,
  },
  backIcon: {
    fontSize: 28,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: Spacing.sm,
  },
  title: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
  },
  placeholder: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  subtitle: {
    fontSize: Typography.fontSizes.base,
    marginBottom: Spacing.xl,
  },
  habitCard: {
    marginBottom: Spacing.sm,
  },
  habitContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  habitIndicator: {
    width: 4,
    height: '100%',
    minHeight: 50,
    borderRadius: 2,
    marginRight: Spacing.md,
  },
  habitInfo: {
    flex: 1,
  },
  habitName: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
    marginBottom: 4,
  },
  habitDescription: {
    fontSize: Typography.fontSizes.sm,
    lineHeight: 18,
  },
  addIcon: {
    fontSize: 24,
    fontWeight: Typography.fontWeights.medium,
    marginLeft: Spacing.md,
  },
  customSection: {
    marginTop: Spacing.xl,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: Spacing.base,
    fontSize: Typography.fontSizes.sm,
  },
});

