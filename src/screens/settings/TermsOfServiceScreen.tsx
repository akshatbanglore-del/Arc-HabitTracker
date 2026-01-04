import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../contexts/ThemeContext';
import { Spacing, Typography } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type TermsOfServiceScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'TermsOfService'>;
};

export const TermsOfServiceScreen: React.FC<TermsOfServiceScreenProps> = ({
  navigation,
}) => {
  const { theme } = useTheme();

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
          Terms of Service
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.lastUpdated, { color: theme.colors.textTertiary }]}>
          Last updated: January 1, 2026
        </Text>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          1. Acceptance of Terms
        </Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          By accessing or using the Arc application, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the application.
        </Text>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          2. Description of Service
        </Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          Arc is a habit tracking application that allows users to create, track, and monitor daily habits. The service includes features such as progress visualization, community interaction, and leaderboard rankings.
        </Text>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          3. User Accounts
        </Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must provide accurate and complete information when creating an account.
        </Text>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          4. User Conduct
        </Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          You agree not to use the service to post harmful, offensive, or inappropriate content. We reserve the right to remove any content and suspend accounts that violate these terms.
        </Text>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          5. Subscriptions and Payments
        </Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          Subscription purchases are processed through Apple App Store or Google Play Store. Subscriptions automatically renew unless cancelled at least 24 hours before the end of the current period.
        </Text>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          6. Privacy
        </Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          Your privacy is important to us. Please refer to our Privacy Policy for information about how we collect, use, and protect your personal data.
        </Text>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          7. Limitation of Liability
        </Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          Arc is provided "as is" without any warranties. We are not liable for any damages arising from your use of the application.
        </Text>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          8. Changes to Terms
        </Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          We may update these terms from time to time. Continued use of the application after changes constitutes acceptance of the new terms.
        </Text>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          9. Contact
        </Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          For questions about these terms, please contact us at support@arc.app.
        </Text>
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
  lastUpdated: {
    fontSize: Typography.fontSizes.sm,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  paragraph: {
    fontSize: Typography.fontSizes.base,
    lineHeight: 24,
  },
});

