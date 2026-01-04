import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from '../../components/common';
import { useAuthStore } from '../../store';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type TrialExpiredScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'TrialExpired'>;
};

export const TrialExpiredScreen: React.FC<TrialExpiredScreenProps> = ({
  navigation,
}) => {
  const { theme } = useTheme();
  const { signOut } = useAuthStore();

  const handleSubscribe = () => {
    navigation.navigate('Subscription');
  };

  const handleLogout = async () => {
    await signOut();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Welcome' }],
    });
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.content}>
        {/* Icon */}
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: theme.colors.warning + '30' },
          ]}
        >
          <Text style={styles.icon}>⏰</Text>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Trial Expired
        </Text>

        {/* Description */}
        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
          Your 3-day free trial has ended. Subscribe to continue building habits and tracking your progress.
        </Text>

        {/* Features */}
        <View
          style={[
            styles.featuresBox,
            { backgroundColor: theme.colors.backgroundSecondary },
          ]}
        >
          <Text style={[styles.featuresTitle, { color: theme.colors.text }]}>
            Unlock all features:
          </Text>
          {[
            '✅ Unlimited habit tracking',
            '✅ Progress visualization',
            '✅ Community access',
            '✅ Leaderboard participation',
            '✅ Streak restoration',
          ].map((feature, index) => (
            <Text
              key={index}
              style={[styles.featureItem, { color: theme.colors.textSecondary }]}
            >
              {feature}
            </Text>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="View Subscription Plans"
            onPress={handleSubscribe}
            fullWidth
            size="large"
          />
          
          <Button
            title="Sign Out"
            onPress={handleLogout}
            variant="ghost"
            fullWidth
            size="large"
            style={{ marginTop: Spacing.md }}
          />
        </View>

        {/* Note */}
        <Text style={[styles.note, { color: theme.colors.textTertiary }]}>
          Your data is safe. Subscribe anytime to continue where you left off.
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  icon: {
    fontSize: 48,
  },
  title: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
    marginBottom: Spacing.base,
    textAlign: 'center',
  },
  description: {
    fontSize: Typography.fontSizes.base,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  featuresBox: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    width: '100%',
  },
  featuresTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.md,
  },
  featureItem: {
    fontSize: Typography.fontSizes.base,
    marginBottom: Spacing.sm,
    lineHeight: 24,
  },
  actions: {
    width: '100%',
    marginBottom: Spacing.lg,
  },
  note: {
    fontSize: Typography.fontSizes.sm,
    textAlign: 'center',
  },
});

