import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../contexts/ThemeContext';
import { Card, Button } from '../../components/common';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type HelpSupportScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'HelpSupport'>;
};

export const HelpSupportScreen: React.FC<HelpSupportScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();

  const handleEmailSupport = () => {
    Linking.openURL('mailto:support@arc.app?subject=Arc%20Support%20Request');
  };

  const faqItems = [
    {
      question: 'How do I add a new habit?',
      answer: 'Go to the Habits tab and tap the + button. Select a category and choose a predefined habit or create your own.',
    },
    {
      question: 'What happens if I miss a day?',
      answer: 'Your streak will reset to zero. However, you can pay to restore up to 5 missed days from the Leaderboard screen.',
    },
    {
      question: 'How is progress calculated?',
      answer: 'Daily progress shows the percentage of habits completed today. Weekly and monthly progress are based on all possible habit completions since you started.',
    },
    {
      question: 'Can I use the app offline?',
      answer: 'Yes! Arc works offline. Your changes will automatically sync when you reconnect to the internet.',
    },
    {
      question: 'How do I cancel my subscription?',
      answer: 'Subscriptions can be cancelled through your device\'s app store settings (App Store or Google Play).',
    },
  ];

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
          Help & Support
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Contact */}
        <Card style={styles.contactCard}>
          <Text style={styles.contactIcon}>📧</Text>
          <Text style={[styles.contactTitle, { color: theme.colors.text }]}>
            Need Help?
          </Text>
          <Text style={[styles.contactText, { color: theme.colors.textSecondary }]}>
            We're here to help! Send us an email and we'll get back to you as soon as possible.
          </Text>
          <Button
            title="Contact Support"
            onPress={handleEmailSupport}
            style={{ marginTop: Spacing.lg }}
          />
          <Text style={[styles.emailText, { color: theme.colors.primary }]}>
            support@arc.app
          </Text>
        </Card>

        {/* FAQ */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Frequently Asked Questions
        </Text>

        {faqItems.map((item, index) => (
          <Card key={index} style={styles.faqCard}>
            <Text style={[styles.question, { color: theme.colors.text }]}>
              {item.question}
            </Text>
            <Text style={[styles.answer, { color: theme.colors.textSecondary }]}>
              {item.answer}
            </Text>
          </Card>
        ))}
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
  contactCard: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  contactIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  contactTitle: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
    marginBottom: Spacing.sm,
  },
  contactText: {
    fontSize: Typography.fontSizes.base,
    textAlign: 'center',
    lineHeight: 22,
  },
  emailText: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
    marginTop: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.md,
  },
  faqCard: {
    marginBottom: Spacing.md,
  },
  question: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.sm,
  },
  answer: {
    fontSize: Typography.fontSizes.base,
    lineHeight: 22,
  },
});

