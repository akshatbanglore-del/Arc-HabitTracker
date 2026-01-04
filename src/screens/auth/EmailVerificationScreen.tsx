import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from '../../components/common';
import { useAuthStore } from '../../store';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type EmailVerificationScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'EmailVerification'>;
  route: RouteProp<RootStackParamList, 'EmailVerification'>;
};

export const EmailVerificationScreen: React.FC<EmailVerificationScreenProps> = ({
  navigation,
  route,
}) => {
  const { theme } = useTheme();
  const { resendVerificationEmail, signOut } = useAuthStore();
  const [isResending, setIsResending] = useState(false);
  const { email } = route.params;

  const handleResendEmail = async () => {
    setIsResending(true);
    const result = await resendVerificationEmail();
    setIsResending(false);

    if (result.success) {
      Alert.alert('Email Sent', 'A new verification email has been sent.');
    } else {
      Alert.alert('Error', result.error || 'Failed to resend email');
    }
  };

  const handleBackToLogin = async () => {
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
            { backgroundColor: theme.colors.primaryGlow },
          ]}
        >
          <Text style={styles.icon}>✉️</Text>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Verify Your Email
        </Text>

        {/* Description */}
        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
          We've sent a verification link to
        </Text>
        <Text style={[styles.email, { color: theme.colors.primary }]}>
          {email}
        </Text>
        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
          Please click the link in your email to verify your account and start using Arc.
        </Text>

        {/* Info Box */}
        <View
          style={[
            styles.infoBox,
            { backgroundColor: theme.colors.backgroundSecondary },
          ]}
        >
          <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
            💡 Check your spam folder if you don't see the email in your inbox.
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Resend Verification Email"
            onPress={handleResendEmail}
            loading={isResending}
            fullWidth
            size="large"
          />
          
          <Button
            title="Back to Login"
            onPress={handleBackToLogin}
            variant="ghost"
            fullWidth
            size="large"
            style={{ marginTop: Spacing.md }}
          />
        </View>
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
    marginBottom: Spacing.sm,
  },
  email: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.base,
  },
  infoBox: {
    padding: Spacing.base,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl,
    width: '100%',
  },
  infoText: {
    fontSize: Typography.fontSizes.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  actions: {
    width: '100%',
  },
});

