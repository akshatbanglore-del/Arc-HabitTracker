import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from '../../components/common';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type WelcomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Welcome'>;
};

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.content}>
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View
            style={[
              styles.logoContainer,
              { backgroundColor: theme.colors.primaryGlow },
            ]}
          >
            <Text style={styles.logoIcon}>🎯</Text>
          </View>
          <Text style={[styles.title, { color: theme.colors.text }]}>Arc</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Build discipline, one habit at a time
          </Text>
        </View>

        {/* Features Preview */}
        <View style={styles.featuresSection}>
          {[
            { icon: '📊', text: 'Track daily habits' },
            { icon: '🔥', text: 'Build powerful streaks' },
            { icon: '🏆', text: 'Compete on leaderboards' },
            { icon: '💬', text: 'Learn from the community' },
          ].map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <Text style={styles.featureIcon}>{feature.icon}</Text>
              <Text
                style={[styles.featureText, { color: theme.colors.textSecondary }]}
              >
                {feature.text}
              </Text>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonSection}>
          <Button
            title="Sign Up"
            onPress={() => navigation.navigate('Signup')}
            fullWidth
            size="large"
          />
          <Button
            title="Login"
            onPress={() => navigation.navigate('Login')}
            variant="outline"
            fullWidth
            size="large"
            style={{ marginTop: Spacing.md }}
          />
        </View>

        {/* Footer */}
        <Text style={[styles.footer, { color: theme.colors.textTertiary }]}>
          By continuing, you agree to our Terms of Service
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
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: Spacing['4xl'],
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  logoIcon: {
    fontSize: 48,
  },
  title: {
    fontSize: Typography.fontSizes['4xl'],
    fontWeight: Typography.fontWeights.bold,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: Typography.fontSizes.base,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  featuresSection: {
    marginBottom: Spacing['4xl'],
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  featureText: {
    fontSize: Typography.fontSizes.base,
  },
  buttonSection: {
    marginBottom: Spacing.xl,
  },
  footer: {
    fontSize: Typography.fontSizes.sm,
    textAlign: 'center',
  },
});

