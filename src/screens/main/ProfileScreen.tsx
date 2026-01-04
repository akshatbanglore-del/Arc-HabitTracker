import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { Card, Avatar, Button } from '../../components/common';
import { useAuthStore } from '../../store';
import { useStreak } from '../../hooks';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList, MainTabParamList } from '../../types';

type ProfileScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Profile'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type ProfileScreenProps = {
  navigation: ProfileScreenNavigationProp;
};

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress: () => void;
  showArrow?: boolean;
  danger?: boolean;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const { user, subscription, signOut } = useAuthStore();
  const { currentStreak, bestStreak } = useStreak();

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
          },
        },
      ]
    );
  };

  const handleRateApp = () => {
    // TODO: Replace with actual store URLs
    Alert.alert('Rate App', 'This will open the app store to rate Arc.');
  };

  const handleSupport = () => {
    Linking.openURL('mailto:support@arc.app');
  };

  const profileSections: { title: string; items: MenuItem[] }[] = [
    {
      title: 'Profile',
      items: [
        {
          icon: 'person-outline',
          title: 'Edit Profile',
          subtitle: 'Avatar, name, email',
          onPress: () => navigation.navigate('EditProfile'),
          showArrow: true,
        },
      ],
    },
    {
      title: 'Settings',
      items: [
        {
          icon: 'notifications-outline',
          title: 'Notifications',
          subtitle: 'Reminders and alerts',
          onPress: () => navigation.navigate('NotificationSettings'),
          showArrow: true,
        },
        {
          icon: 'color-palette-outline',
          title: 'Appearance',
          subtitle: 'Theme and display',
          onPress: () => navigation.navigate('AppearanceSettings'),
          showArrow: true,
        },
      ],
    },
    {
      title: 'Subscription',
      items: [
        {
          icon: 'card-outline',
          title: 'Subscription',
          subtitle: subscription?.plan === 'free' ? 'Free Plan' : `${subscription?.plan}`,
          onPress: () => navigation.navigate('Subscription'),
          showArrow: true,
        },
      ],
    },
    {
      title: 'About',
      items: [
        {
          icon: 'star-outline',
          title: 'Rate App',
          onPress: handleRateApp,
          showArrow: true,
        },
        {
          icon: 'document-text-outline',
          title: 'Terms of Service',
          onPress: () => navigation.navigate('TermsOfService'),
          showArrow: true,
        },
        {
          icon: 'help-circle-outline',
          title: 'Help & Support',
          onPress: () => navigation.navigate('HelpSupport'),
          showArrow: true,
        },
        {
          icon: 'information-circle-outline',
          title: 'About App',
          onPress: () => navigation.navigate('About'),
          showArrow: true,
        },
      ],
    },
    {
      title: '',
      items: [
        {
          icon: 'log-out-outline',
          title: 'Sign Out',
          onPress: handleSignOut,
          danger: true,
        },
      ],
    },
  ];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={[styles.title, { color: theme.colors.text }]}>
          My Profile
        </Text>

        {/* User Info Card */}
        <Card style={styles.userCard}>
          <View style={styles.userInfo}>
            <Avatar avatarId={user?.avatar_id || 1} size={72} showBorder />
            <View style={styles.userDetails}>
              <Text style={[styles.userName, { color: theme.colors.text }]}>
                {user?.name || 'User'}
              </Text>
              <Text style={[styles.userEmail, { color: theme.colors.textSecondary }]}>
                {user?.email}
              </Text>
            </View>
          </View>

          {/* Stats */}
          <View style={[styles.statsContainer, { borderTopColor: theme.colors.border }]}>
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: theme.colors.primary + '15' }]}>
                <Ionicons name="flame" size={22} color={theme.colors.primary} />
              </View>
              <Text style={[styles.statValue, { color: theme.colors.text }]}>
                {currentStreak}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Current Streak
              </Text>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: theme.colors.border }]}
            />
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: theme.colors.gold + '20' }]}>
                <Ionicons name="trophy" size={22} color={theme.colors.gold} />
              </View>
              <Text style={[styles.statValue, { color: theme.colors.text }]}>
                {bestStreak}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Best Streak
              </Text>
            </View>
          </View>
        </Card>

        {/* Menu Sections */}
        {profileSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            {section.title && (
              <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
                {section.title}
              </Text>
            )}
            <Card style={styles.menuCard} padding="none">
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  onPress={item.onPress}
                  style={[
                    styles.menuItem,
                    itemIndex < section.items.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.colors.border,
                    },
                  ]}
                >
                  <View style={[
                    styles.menuIconContainer, 
                    { backgroundColor: item.danger ? theme.colors.error + '15' : theme.colors.backgroundSecondary }
                  ]}>
                    <Ionicons 
                      name={item.icon} 
                      size={20} 
                      color={item.danger ? theme.colors.error : theme.colors.primary} 
                    />
                  </View>
                  <View style={styles.menuContent}>
                    <Text
                      style={[
                        styles.menuTitle,
                        { color: item.danger ? theme.colors.error : theme.colors.text },
                      ]}
                    >
                      {item.title}
                    </Text>
                    {item.subtitle && (
                      <Text style={[styles.menuSubtitle, { color: theme.colors.textSecondary }]}>
                        {item.subtitle}
                      </Text>
                    )}
                  </View>
                  {item.showArrow && (
                    <Ionicons name="chevron-forward" size={20} color={theme.colors.textTertiary} />
                  )}
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        ))}

        {/* App Version */}
        <Text style={[styles.versionText, { color: theme.colors.textTertiary }]}>
          Arc v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  title: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  userCard: {
    marginBottom: Spacing.xl,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  userDetails: {
    marginLeft: Spacing.lg,
    flex: 1,
  },
  userName: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
  },
  userEmail: {
    fontSize: Typography.fontSizes.base,
    marginTop: Spacing.xs,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
  },
  statLabel: {
    fontSize: Typography.fontSizes.xs,
    marginTop: 2,
    fontWeight: Typography.fontWeights.medium,
  },
  statDivider: {
    width: 1,
    height: 60,
    marginHorizontal: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: Spacing.sm,
    paddingLeft: Spacing.sm,
  },
  menuCard: {},
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  menuIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
  },
  menuSubtitle: {
    fontSize: Typography.fontSizes.sm,
    marginTop: 2,
  },
  versionText: {
    fontSize: Typography.fontSizes.sm,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
});
