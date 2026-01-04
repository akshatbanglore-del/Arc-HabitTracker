import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { format } from 'date-fns';
import { useTheme } from '../../contexts/ThemeContext';
import { Card, Button } from '../../components/common';
import { useAuthStore } from '../../store';
import { Spacing, Typography, BorderRadius, Colors } from '../../constants/theme';
import { RootStackParamList, SubscriptionPlan } from '../../types';

type SubscriptionScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Subscription'>;
};

interface PlanInfo {
  id: SubscriptionPlan;
  name: string;
  price: string;
  period: string;
  features: string[];
  hasAds: boolean;
  popular?: boolean;
}

const PLANS: PlanInfo[] = [
  {
    id: 'monthly_with_ads',
    name: 'Monthly Basic',
    price: '$2.99',
    period: '/month',
    features: ['Unlimited habits', 'Progress tracking', 'Community access'],
    hasAds: true,
  },
  {
    id: 'monthly_no_ads',
    name: 'Monthly Pro',
    price: '$4.99',
    period: '/month',
    features: ['Unlimited habits', 'Progress tracking', 'Community access', 'No ads'],
    hasAds: false,
    popular: true,
  },
  {
    id: 'yearly_with_ads',
    name: 'Yearly Basic',
    price: '$24.99',
    period: '/year',
    features: ['Unlimited habits', 'Progress tracking', 'Community access', 'Save 30%'],
    hasAds: true,
  },
  {
    id: 'yearly_no_ads',
    name: 'Yearly Pro',
    price: '$39.99',
    period: '/year',
    features: ['Unlimited habits', 'Progress tracking', 'Community access', 'No ads', 'Save 33%'],
    hasAds: false,
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    price: '$79.99',
    period: 'one-time',
    features: ['All Pro features forever', 'No recurring payments', 'Priority support'],
    hasAds: false,
  },
];

export const SubscriptionScreen: React.FC<SubscriptionScreenProps> = ({
  navigation,
}) => {
  const { theme } = useTheme();
  const { subscription, user } = useAuthStore();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePurchase = async () => {
    if (!selectedPlan) return;

    setIsProcessing(true);
    
    // TODO: Integrate with RevenueCat
    // For now, show a placeholder message
    Alert.alert(
      'Coming Soon',
      'In-app purchases will be available in the next update. This will be integrated with RevenueCat for secure payment processing.',
      [{ text: 'OK' }]
    );
    
    setIsProcessing(false);
  };

  const isCurrentPlan = (planId: SubscriptionPlan) => {
    return subscription?.plan === planId && subscription?.status === 'active';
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
          <Text style={[styles.backIcon, { color: theme.colors.text }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Subscription
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Current Plan */}
        {subscription && subscription.plan !== 'free' && (
          <Card
            style={[
              styles.currentPlanCard,
              { backgroundColor: theme.colors.primaryGlow },
            ]}
          >
            <Text style={[styles.currentPlanLabel, { color: theme.colors.textSecondary }]}>
              Current Plan
            </Text>
            <Text style={[styles.currentPlanName, { color: theme.colors.primary }]}>
              {PLANS.find(p => p.id === subscription.plan)?.name || subscription.plan}
            </Text>
            {subscription.expires_at && subscription.plan !== 'lifetime' && (
              <Text style={[styles.expiryText, { color: theme.colors.textSecondary }]}>
                Expires: {format(new Date(subscription.expires_at), 'MMM d, yyyy')}
              </Text>
            )}
          </Card>
        )}

        {/* Benefits */}
        <View style={styles.benefitsSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Go Premium
          </Text>
          <Text style={[styles.benefitsText, { color: theme.colors.textSecondary }]}>
            Unlock all features and build habits without interruptions.
          </Text>
        </View>

        {/* Plans */}
        {PLANS.map((plan) => {
          const isCurrent = isCurrentPlan(plan.id);
          const isSelected = selectedPlan === plan.id;
          
          return (
            <TouchableOpacity
              key={plan.id}
              onPress={() => !isCurrent && setSelectedPlan(plan.id)}
              disabled={isCurrent}
            >
              <Card
                style={[
                  styles.planCard,
                  isSelected && {
                    borderColor: theme.colors.primary,
                    borderWidth: 2,
                  },
                  isCurrent && {
                    borderColor: theme.colors.success,
                    borderWidth: 2,
                    opacity: 0.7,
                  },
                ]}
              >
                {plan.popular && !isCurrent && (
                  <View
                    style={[
                      styles.popularBadge,
                      { backgroundColor: theme.colors.primary },
                    ]}
                  >
                    <Text style={styles.popularText}>Most Popular</Text>
                  </View>
                )}
                
                {isCurrent && (
                  <View
                    style={[
                      styles.currentBadge,
                      { backgroundColor: theme.colors.success },
                    ]}
                  >
                    <Text style={styles.popularText}>Current</Text>
                  </View>
                )}

                <View style={styles.planHeader}>
                  <View>
                    <Text style={[styles.planName, { color: theme.colors.text }]}>
                      {plan.name}
                    </Text>
                    {plan.hasAds && (
                      <Text style={[styles.adsNote, { color: theme.colors.textTertiary }]}>
                        With ads
                      </Text>
                    )}
                  </View>
                  <View style={styles.priceContainer}>
                    <Text style={[styles.price, { color: theme.colors.primary }]}>
                      {plan.price}
                    </Text>
                    <Text style={[styles.period, { color: theme.colors.textSecondary }]}>
                      {plan.period}
                    </Text>
                  </View>
                </View>

                <View style={styles.featuresContainer}>
                  {plan.features.map((feature, index) => (
                    <View key={index} style={styles.featureRow}>
                      <Text style={[styles.checkmark, { color: theme.colors.success }]}>
                        ✓
                      </Text>
                      <Text style={[styles.featureText, { color: theme.colors.textSecondary }]}>
                        {feature}
                      </Text>
                    </View>
                  ))}
                </View>
              </Card>
            </TouchableOpacity>
          );
        })}

        {/* Purchase Button */}
        {selectedPlan && !isCurrentPlan(selectedPlan) && (
          <Button
            title={`Subscribe to ${PLANS.find(p => p.id === selectedPlan)?.name}`}
            onPress={handlePurchase}
            loading={isProcessing}
            fullWidth
            size="large"
            style={{ marginTop: Spacing.xl }}
          />
        )}

        {/* Terms */}
        <Text style={[styles.termsText, { color: theme.colors.textTertiary }]}>
          Subscriptions auto-renew unless cancelled at least 24 hours before the end of the current period. Manage subscriptions in your device settings.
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
  currentPlanCard: {
    marginBottom: Spacing.xl,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  currentPlanLabel: {
    fontSize: Typography.fontSizes.sm,
    marginBottom: Spacing.xs,
  },
  currentPlanName: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
  },
  expiryText: {
    fontSize: Typography.fontSizes.sm,
    marginTop: Spacing.sm,
  },
  benefitsSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
    marginBottom: Spacing.sm,
  },
  benefitsText: {
    fontSize: Typography.fontSizes.base,
    lineHeight: 22,
  },
  planCard: {
    marginBottom: Spacing.md,
    position: 'relative',
    overflow: 'hidden',
  },
  popularBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderBottomLeftRadius: BorderRadius.md,
  },
  currentBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderBottomLeftRadius: BorderRadius.md,
  },
  popularText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  planName: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
  },
  adsNote: {
    fontSize: Typography.fontSizes.sm,
    marginTop: 2,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
  },
  period: {
    fontSize: Typography.fontSizes.sm,
  },
  featuresContainer: {
    marginTop: Spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  checkmark: {
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  featureText: {
    fontSize: Typography.fontSizes.sm,
  },
  termsText: {
    fontSize: Typography.fontSizes.xs,
    textAlign: 'center',
    marginTop: Spacing.xl,
    lineHeight: 18,
  },
});

