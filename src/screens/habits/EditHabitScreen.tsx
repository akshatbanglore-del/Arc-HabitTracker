import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { Input, Button, CategoryBadge } from '../../components/common';
import { useHabitStore } from '../../store';
import { getCategoryInfo, HABIT_CATEGORIES } from '../../constants/categories';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList, HabitCategory } from '../../types';

type EditHabitScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'EditHabit'>;
  route: RouteProp<RootStackParamList, 'EditHabit'>;
};

export const EditHabitScreen: React.FC<EditHabitScreenProps> = ({
  navigation,
  route,
}) => {
  const { theme } = useTheme();
  const { habits, updateHabit, deleteHabit } = useHabitStore();
  const { habitId } = route.params;
  
  const habit = habits.find(h => h.id === habitId);
  
  const [name, setName] = useState(habit?.name || '');
  const [description, setDescription] = useState(habit?.description || '');
  const [category, setCategory] = useState<HabitCategory>(habit?.category || 'lifestyle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ name?: string }>({});

  useEffect(() => {
    if (!habit) {
      navigation.goBack();
    }
  }, [habit]);

  const validateForm = () => {
    const newErrors: { name?: string } = {};
    
    if (!name.trim()) {
      newErrors.name = 'Habit name is required';
    } else if (name.trim().length < 3) {
      newErrors.name = 'Name must be at least 3 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm() || !habit) return;

    setIsSubmitting(true);
    const result = await updateHabit(habitId, {
      name: name.trim(),
      description: description.trim() || null,
      category,
    });
    setIsSubmitting(false);

    if (result.success) {
      navigation.goBack();
    } else {
      Alert.alert('Error', result.error || 'Failed to update habit');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Habit',
      `Are you sure you want to delete "${habit?.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteHabit(habitId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (!habit) {
    return null;
  }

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
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Edit Habit
        </Text>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
          <Text style={{ color: theme.colors.error }}>🗑️</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Form */}
          <View style={styles.form}>
            <Input
              label="Habit Name"
              placeholder="e.g., Morning stretches"
              value={name}
              onChangeText={setName}
              error={errors.name}
              maxLength={50}
            />
            
            <Input
              label="Description (optional)"
              placeholder="Why is this habit important to you?"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              maxLength={200}
            />

            {/* Category Selection */}
            <Text style={[styles.label, { color: theme.colors.text }]}>
              Category
            </Text>
            <View style={styles.categoryGrid}>
              {HABIT_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setCategory(cat.id)}
                  style={[
                    styles.categoryOption,
                    {
                      backgroundColor:
                        category === cat.id
                          ? cat.color
                          : theme.colors.backgroundSecondary,
                      borderColor: cat.color,
                    },
                  ]}
                >
                  <Text style={styles.categoryIcon}>{cat.icon}</Text>
                  <Text
                    style={[
                      styles.categoryName,
                      {
                        color: category === cat.id ? '#FFFFFF' : theme.colors.text,
                      },
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Submit Button */}
          <Button
            title="Save Changes"
            onPress={handleSave}
            loading={isSubmitting}
            fullWidth
            size="large"
          />

          {/* Delete Button */}
          <Button
            title="Delete Habit"
            onPress={handleDelete}
            variant="ghost"
            fullWidth
            size="large"
            style={{ marginTop: Spacing.md }}
            textStyle={{ color: theme.colors.error }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
  title: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
  },
  deleteButton: {
    padding: Spacing.sm,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  form: {
    marginBottom: Spacing.xl,
  },
  label: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    marginBottom: Spacing.sm,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryName: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
  },
});

