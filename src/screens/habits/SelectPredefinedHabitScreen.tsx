import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { Card, Button } from '../../components/common';
import { useAuthStore, useHabitStore } from '../../store';
import { PREDEFINED_HABITS, getCategoryInfo } from '../../constants/categories';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList, PredefinedHabit, HabitCategory } from '../../types';

type SelectPredefinedHabitScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'SelectPredefinedHabit'>;
  route: RouteProp<RootStackParamList, 'SelectPredefinedHabit'>;
};

// Map category to icon
const getCategoryIcon = (category: HabitCategory): keyof typeof Ionicons.glyphMap => {
  const iconMap: Record<HabitCategory, keyof typeof Ionicons.glyphMap> = {
    health: 'heart-outline',
    fitness: 'fitness-outline',
    productivity: 'rocket-outline',
    wellness: 'leaf-outline',
    learning: 'book-outline',
    mindfulness: 'flower-outline',
    lifestyle: 'star-outline',
  };
  return iconMap[category] || 'ellipse-outline';
};

export const SelectPredefinedHabitScreen: React.FC<SelectPredefinedHabitScreenProps> = ({
  navigation,
  route,
}) => {
  const { theme } = useTheme();
  const { user } = useAuthStore();
  const { createHabit, habits } = useHabitStore();
  const { category } = route.params;
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadingHabitIndex, setLoadingHabitIndex] = useState<number | null>(null);
  
  const categoryInfo = getCategoryInfo(category);
  const categoryIcon = getCategoryIcon(category);
  const predefinedHabits = PREDEFINED_HABITS[category];

  const handleSelectHabit = async (habit: PredefinedHabit, index: number) => {
    if (!user || isLoading) return;

    // Check if habit already exists
    const existingHabit = habits.find(
      h => h.name.toLowerCase() === habit.name.toLowerCase() && h.is_active
    );
    
    if (existingHabit) {
      Alert.alert('Habit Exists', 'You already have this habit in your list.');
      return;
    }

    setIsLoading(true);
    setLoadingHabitIndex(index);

    const result = await createHabit({
      user_id: user.id,
      name: habit.name,
      description: habit.description,
      category: habit.category,
      is_custom: false,
      is_active: true,
    });

    setIsLoading(false);
    setLoadingHabitIndex(null);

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
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={[styles.categoryIconContainer, { backgroundColor: categoryInfo.color + '20' }]}>
            <Ionicons name={categoryIcon} size={20} color={categoryInfo.color} />
          </View>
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
            onPress={() => handleSelectHabit(habit, index)}
            disabled={isLoading}
          >
            <Card style={[styles.habitCard, isLoading && loadingHabitIndex !== index && { opacity: 0.5 }]}>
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
                {loadingHabitIndex === index ? (
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                ) : (
                  <View style={[styles.addButton, { backgroundColor: theme.colors.primary + '15' }]}>
                    <Ionicons name="add" size={20} color={theme.colors.primary} />
                  </View>
                )}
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
            disabled={isLoading}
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
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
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
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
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
