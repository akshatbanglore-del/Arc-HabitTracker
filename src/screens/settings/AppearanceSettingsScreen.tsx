import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../contexts/ThemeContext';
import { Card } from '../../components/common';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList } from '../../types';
import { ThemeMode } from '../../constants/theme';

type AppearanceSettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AppearanceSettings'>;
};

interface ThemeOption {
  id: ThemeMode;
  name: string;
  icon: string;
  description: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'light',
    name: 'Light',
    icon: '☀️',
    description: 'Bright and clean',
  },
  {
    id: 'dark',
    name: 'Dark',
    icon: '🌙',
    description: 'Easy on the eyes',
  },
  {
    id: 'system',
    name: 'System',
    icon: '⚙️',
    description: 'Follow device settings',
  },
];

export const AppearanceSettingsScreen: React.FC<AppearanceSettingsScreenProps> = ({
  navigation,
}) => {
  const { theme, themeMode, setThemeMode } = useTheme();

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
          Appearance
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Theme
        </Text>
        <Text style={[styles.sectionDescription, { color: theme.colors.textSecondary }]}>
          Choose your preferred appearance
        </Text>

        <View style={styles.optionsContainer}>
          {THEME_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.id}
              onPress={() => setThemeMode(option.id)}
            >
              <Card
                style={[
                  styles.optionCard,
                  themeMode === option.id && {
                    borderColor: theme.colors.primary,
                    borderWidth: 2,
                  },
                ]}
              >
                <View style={styles.optionContent}>
                  <Text style={styles.optionIcon}>{option.icon}</Text>
                  <View style={styles.optionInfo}>
                    <Text style={[styles.optionName, { color: theme.colors.text }]}>
                      {option.name}
                    </Text>
                    <Text style={[styles.optionDescription, { color: theme.colors.textSecondary }]}>
                      {option.description}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      {
                        borderColor:
                          themeMode === option.id
                            ? theme.colors.primary
                            : theme.colors.border,
                      },
                    ]}
                  >
                    {themeMode === option.id && (
                      <View
                        style={[
                          styles.radioInner,
                          { backgroundColor: theme.colors.primary },
                        ]}
                      />
                    )}
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        {/* Preview */}
        <View style={styles.previewSection}>
          <Text style={[styles.previewTitle, { color: theme.colors.text }]}>
            Preview
          </Text>
          <Card
            style={[
              styles.previewCard,
              { backgroundColor: theme.colors.backgroundSecondary },
            ]}
          >
            <View style={styles.previewContent}>
              <View
                style={[
                  styles.previewCircle,
                  { backgroundColor: theme.colors.primary },
                ]}
              />
              <View style={styles.previewLines}>
                <View
                  style={[
                    styles.previewLine,
                    { backgroundColor: theme.colors.text, width: '80%' },
                  ]}
                />
                <View
                  style={[
                    styles.previewLine,
                    { backgroundColor: theme.colors.textSecondary, width: '60%' },
                  ]}
                />
              </View>
            </View>
          </Card>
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
  sectionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.xs,
  },
  sectionDescription: {
    fontSize: Typography.fontSizes.base,
    marginBottom: Spacing.xl,
  },
  optionsContainer: {
    gap: Spacing.sm,
  },
  optionCard: {
    marginBottom: 0,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    fontSize: 28,
    marginRight: Spacing.md,
  },
  optionInfo: {
    flex: 1,
  },
  optionName: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
  },
  optionDescription: {
    fontSize: Typography.fontSizes.sm,
    marginTop: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  previewSection: {
    marginTop: Spacing['2xl'],
  },
  previewTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
    marginBottom: Spacing.md,
  },
  previewCard: {
    paddingVertical: Spacing.xl,
  },
  previewContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: Spacing.md,
  },
  previewLines: {
    flex: 1,
    gap: Spacing.sm,
  },
  previewLine: {
    height: 12,
    borderRadius: 6,
  },
});

