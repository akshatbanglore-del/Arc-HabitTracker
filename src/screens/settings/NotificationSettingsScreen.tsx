import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../contexts/ThemeContext';
import { Card } from '../../components/common';
import { useAuthStore } from '../../store';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type NotificationSettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'NotificationSettings'>;
};

export const NotificationSettingsScreen: React.FC<NotificationSettingsScreenProps> = ({
  navigation,
}) => {
  const { theme } = useTheme();
  const { settings, updateSettings } = useAuthStore();
  
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    settings?.notifications_enabled ?? true
  );
  const [notificationSound, setNotificationSound] = useState<'voice' | 'silent'>(
    (settings?.notification_sound as 'voice' | 'silent') ?? 'voice'
  );

  const handleToggleNotifications = async (value: boolean) => {
    setNotificationsEnabled(value);
    const result = await updateSettings({ notifications_enabled: value });
    
    if (!result.success) {
      setNotificationsEnabled(!value);
      Alert.alert('Error', 'Failed to update settings');
    }
  };

  const handleSoundChange = async (sound: 'voice' | 'silent') => {
    setNotificationSound(sound);
    const result = await updateSettings({ notification_sound: sound });
    
    if (!result.success) {
      setNotificationSound(notificationSound);
      Alert.alert('Error', 'Failed to update settings');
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
        >
          <Text style={[styles.backIcon, { color: theme.colors.text }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Notifications
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Enable Notifications */}
        <Card style={styles.settingCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: theme.colors.text }]}>
                Daily Reminders
              </Text>
              <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
                Get notified to complete your habits
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={handleToggleNotifications}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.primaryLight,
              }}
              thumbColor={
                notificationsEnabled
                  ? theme.colors.primary
                  : theme.colors.backgroundSecondary
              }
            />
          </View>
        </Card>

        {/* Notification Sound */}
        {notificationsEnabled && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Notification Mode
            </Text>
            
            <Card style={styles.soundCard}>
              <TouchableOpacity
                onPress={() => handleSoundChange('voice')}
                style={[
                  styles.soundOption,
                  { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
                ]}
              >
                <View style={styles.soundInfo}>
                  <Text style={styles.soundIcon}>🔊</Text>
                  <View>
                    <Text style={[styles.soundTitle, { color: theme.colors.text }]}>
                      Voice
                    </Text>
                    <Text style={[styles.soundDescription, { color: theme.colors.textSecondary }]}>
                      Sound and vibration
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.radio,
                    {
                      borderColor:
                        notificationSound === 'voice'
                          ? theme.colors.primary
                          : theme.colors.border,
                    },
                  ]}
                >
                  {notificationSound === 'voice' && (
                    <View
                      style={[
                        styles.radioInner,
                        { backgroundColor: theme.colors.primary },
                      ]}
                    />
                  )}
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleSoundChange('silent')}
                style={styles.soundOption}
              >
                <View style={styles.soundInfo}>
                  <Text style={styles.soundIcon}>🔕</Text>
                  <View>
                    <Text style={[styles.soundTitle, { color: theme.colors.text }]}>
                      Silent
                    </Text>
                    <Text style={[styles.soundDescription, { color: theme.colors.textSecondary }]}>
                      No sound, only vibration
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.radio,
                    {
                      borderColor:
                        notificationSound === 'silent'
                          ? theme.colors.primary
                          : theme.colors.border,
                    },
                  ]}
                >
                  {notificationSound === 'silent' && (
                    <View
                      style={[
                        styles.radioInner,
                        { backgroundColor: theme.colors.primary },
                      ]}
                    />
                  )}
                </View>
              </TouchableOpacity>
            </Card>
          </View>
        )}

        {/* Info */}
        <View style={styles.infoSection}>
          <Text style={styles.infoIcon}>💡</Text>
          <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
            You'll receive reminders for incomplete habits at the end of each day.
          </Text>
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
  settingCard: {
    marginBottom: Spacing.xl,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
  },
  settingDescription: {
    fontSize: Typography.fontSizes.sm,
    marginTop: 4,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
    marginBottom: Spacing.md,
  },
  soundCard: {
    padding: 0,
  },
  soundOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
  },
  soundInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  soundIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  soundTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
  },
  soundDescription: {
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
  infoSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.base,
    borderRadius: BorderRadius.md,
  },
  infoIcon: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: Typography.fontSizes.sm,
    lineHeight: 20,
  },
});

