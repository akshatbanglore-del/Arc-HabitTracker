import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../contexts/ThemeContext';
import { Card } from '../../components/common';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type AboutScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'About'>;
};

export const AboutScreen: React.FC<AboutScreenProps> = ({ navigation }) => {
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
          About
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* App Info */}
        <View style={styles.appInfo}>
          <View
            style={[
              styles.logoContainer,
              { backgroundColor: theme.colors.primaryGlow },
            ]}
          >
            <Text style={styles.logoIcon}>🎯</Text>
          </View>
          <Text style={[styles.appName, { color: theme.colors.text }]}>
            Arc
          </Text>
          <Text style={[styles.tagline, { color: theme.colors.textSecondary }]}>
            Build discipline, one habit at a time
          </Text>
          <Text style={[styles.version, { color: theme.colors.textTertiary }]}>
            Version 1.0.0
          </Text>
        </View>

        {/* Description */}
        <Card style={styles.descriptionCard}>
          <Text style={[styles.descriptionTitle, { color: theme.colors.text }]}>
            What is Arc?
          </Text>
          <Text style={[styles.descriptionText, { color: theme.colors.textSecondary }]}>
            Arc is a habit tracking app designed to help you build lasting habits through daily tracking, progress visualization, community support, and friendly competition.
          </Text>
          <Text style={[styles.descriptionText, { color: theme.colors.textSecondary, marginTop: Spacing.md }]}>
            Whether you're looking to improve your health, boost productivity, or develop new skills, Arc provides the tools and motivation you need to succeed.
          </Text>
        </Card>

        {/* Features */}
        <Card style={styles.featuresCard}>
          <Text style={[styles.featuresTitle, { color: theme.colors.text }]}>
            Features
          </Text>
          {[
            { icon: '📊', text: 'Daily, weekly, and monthly progress tracking' },
            { icon: '🔥', text: 'Streak system to build consistency' },
            { icon: '🏆', text: 'Leaderboard to compete with others' },
            { icon: '💬', text: 'Community for sharing experiences' },
            { icon: '🌙', text: 'Dark and light mode support' },
            { icon: '📱', text: 'Offline support with sync' },
          ].map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <Text style={styles.featureIcon}>{feature.icon}</Text>
              <Text style={[styles.featureText, { color: theme.colors.textSecondary }]}>
                {feature.text}
              </Text>
            </View>
          ))}
        </Card>

        {/* Credits */}
        <Text style={[styles.credits, { color: theme.colors.textTertiary }]}>
          Made with ❤️ for habit builders everywhere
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
  appInfo: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  logoIcon: {
    fontSize: 40,
  },
  appName: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: Typography.fontSizes.base,
    marginTop: Spacing.xs,
  },
  version: {
    fontSize: Typography.fontSizes.sm,
    marginTop: Spacing.sm,
  },
  descriptionCard: {
    marginBottom: Spacing.lg,
  },
  descriptionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.md,
  },
  descriptionText: {
    fontSize: Typography.fontSizes.base,
    lineHeight: 24,
  },
  featuresCard: {
    marginBottom: Spacing.xl,
  },
  featuresTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  featureIcon: {
    fontSize: 20,
    marginRight: Spacing.md,
  },
  featureText: {
    fontSize: Typography.fontSizes.base,
    flex: 1,
  },
  credits: {
    fontSize: Typography.fontSizes.sm,
    textAlign: 'center',
  },
});

