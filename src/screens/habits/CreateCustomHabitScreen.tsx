import React, { useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { Input, Button, CategoryBadge } from '../../components/common';
import { useAuthStore, useHabitStore } from '../../store';
import { getCategoryInfo } from '../../constants/categories';
import { Spacing, Typography } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type CreateCustomHabitScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CreateCustomHabit'>;
  route: RouteProp<RootStackParamList, 'CreateCustomHabit'>;
};

export const CreateCustomHabitScreen: React.FC<CreateCustomHabitScreenProps> = ({
  navigation,
  route,
}) => {
  const { theme } = useTheme();
  const { user } = useAuthStore();
  const { createHabit, habits } = useHabitStore();
  const { category } = route.params;
  
  const categoryInfo = getCategoryInfo(category);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ name?: string }>({});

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

  const handleCreate = async () => {
    if (!validateForm() || !user) return;

    // Check if habit already exists
    const existingHabit = habits.find(
      h => h.name.toLowerCase() === name.trim().toLowerCase() && h.is_active
    );
    
    if (existingHabit) {
      Alert.alert('Habit Exists', 'You already have a habit with this name.');
      return;
    }

    setIsSubmitting(true);
    const result = await createHabit({
      user_id: user.id,
      name: name.trim(),
      description: description.trim() || null,
      category,
      is_custom: true,
      is_active: true,
    });
    setIsSubmitting(false);

    if (result.success) {
      navigation.popToTop();
    } else {
      Alert.alert('Error', result.error || 'Failed to create habit');
    }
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
          disabled={isSubmitting}
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Custom Habit
        </Text>
        <View style={styles.placeholder} />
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
          {/* Category Badge */}
          <View style={styles.categoryContainer}>
            <CategoryBadge category={category} size="large" selected />
          </View>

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
              containerStyle={{ marginBottom: 0 }}
            />
            <Text style={[styles.charCount, { color: theme.colors.textTertiary }]}>
              {description.length}/200
            </Text>
          </View>

          {/* Tips */}
          <View
            style={[
              styles.tipsContainer,
              { backgroundColor: theme.colors.backgroundSecondary },
            ]}
          >
            <View style={styles.tipsHeader}>
              <Ionicons name="bulb-outline" size={18} color={theme.colors.primary} />
              <Text style={[styles.tipsTitle, { color: theme.colors.text }]}>
                Tips for effective habits
              </Text>
            </View>
            <Text style={[styles.tipItem, { color: theme.colors.textSecondary }]}>
              • Be specific and measurable
            </Text>
            <Text style={[styles.tipItem, { color: theme.colors.textSecondary }]}>
              • Start small and build up
            </Text>
            <Text style={[styles.tipItem, { color: theme.colors.textSecondary }]}>
              • Make it achievable daily
            </Text>
          </View>

          {/* Submit Button */}
          <Button
            title="Create Habit"
            onPress={handleCreate}
            loading={isSubmitting}
            fullWidth
            size="large"
            style={{ marginTop: Spacing.xl }}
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
  title: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
  },
  placeholder: {
    width: 40,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  categoryContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  form: {
    marginBottom: Spacing.xl,
  },
  charCount: {
    fontSize: Typography.fontSizes.sm,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
  tipsContainer: {
    padding: Spacing.base,
    borderRadius: 12,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.sm,
  },
  tipsTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
  },
  tipItem: {
    fontSize: Typography.fontSizes.sm,
    lineHeight: 22,
  },
});

