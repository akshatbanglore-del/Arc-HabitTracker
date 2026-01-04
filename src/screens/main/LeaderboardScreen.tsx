import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { Card, Avatar, Button } from '../../components/common';
import { useAuthStore, useLeaderboardStore } from '../../store';
import { useStreak } from '../../hooks';
import { Spacing, Typography, BorderRadius, Colors } from '../../constants/theme';
import { LeaderboardEntry } from '../../types';

export const LeaderboardScreen: React.FC = () => {
  const { theme } = useTheme();
  const { user } = useAuthStore();
  const {
    entries,
    rewards,
    isLoading,
    userRank,
    fetchLeaderboard,
    fetchRewards,
    getUserRank,
    subscribeToRealtime,
  } = useLeaderboardStore();
  const { currentStreak, canRestoreStreak, restoreStreak } = useStreak();

  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [daysToRestore, setDaysToRestore] = useState(1);

  useEffect(() => {
    fetchLeaderboard();
    fetchRewards();
    if (user) {
      getUserRank(user.id);
    }
    const unsubscribe = subscribeToRealtime();
    return () => unsubscribe();
  }, [user]);

  const handleRestore = async () => {
    const result = await restoreStreak(daysToRestore);
    setShowRestoreModal(false);
    
    if (result.success) {
      Alert.alert('Success', `Your streak has been restored by ${daysToRestore} day(s)!`);
    } else {
      Alert.alert('Error', result.error || 'Failed to restore streak');
    }
  };

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return { color: Colors.gold, icon: '🥇' };
      case 2:
        return { color: Colors.silver, icon: '🥈' };
      case 3:
        return { color: Colors.bronze, icon: '🥉' };
      default:
        return { color: theme.colors.textSecondary, icon: null };
    }
  };

  const renderLeaderboardItem = ({ item }: { item: LeaderboardEntry }) => {
    const rankStyle = getRankStyle(item.rank);
    const isCurrentUser = item.user_id === user?.id;

    return (
      <Card
        style={[
          styles.entryCard,
          isCurrentUser && {
            borderColor: theme.colors.primary,
            borderWidth: 2,
          },
        ]}
      >
        <View style={styles.rankContainer}>
          {rankStyle.icon ? (
            <Text style={styles.rankIcon}>{rankStyle.icon}</Text>
          ) : (
            <Text style={[styles.rankNumber, { color: rankStyle.color }]}>
              #{item.rank}
            </Text>
          )}
        </View>

        <Avatar avatarId={item.avatar_id} size={44} />

        <View style={styles.entryInfo}>
          <Text style={[styles.entryName, { color: theme.colors.text }]}>
            {item.user_name}
            {isCurrentUser && (
              <Text style={{ color: theme.colors.primary }}> (You)</Text>
            )}
          </Text>
          <Text style={[styles.entryStats, { color: theme.colors.textSecondary }]}>
            {item.total_completions} completions
          </Text>
        </View>

        <View style={styles.streakContainer}>
          <Text style={styles.streakIcon}>🔥</Text>
          <Text style={[styles.streakValue, { color: theme.colors.primary }]}>
            {item.current_streak}
          </Text>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Leaderboard
        </Text>
        {canRestoreStreak && (
          <TouchableOpacity
            onPress={() => setShowRestoreModal(true)}
            style={[styles.restoreButton, { backgroundColor: theme.colors.primaryGlow }]}
          >
            <Text style={[styles.restoreButtonText, { color: theme.colors.primary }]}>
              Restore Streak
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* User Rank Card */}
      {userRank && (
        <Card
          style={[
            styles.userRankCard,
            { backgroundColor: theme.colors.primaryGlow },
          ]}
        >
          <View style={styles.userRankContent}>
            <Text style={[styles.userRankLabel, { color: theme.colors.textSecondary }]}>
              Your Rank
            </Text>
            <Text style={[styles.userRankValue, { color: theme.colors.primary }]}>
              #{userRank}
            </Text>
          </View>
          <View style={styles.userRankContent}>
            <Text style={[styles.userRankLabel, { color: theme.colors.textSecondary }]}>
              Current Streak
            </Text>
            <View style={styles.userStreakRow}>
              <Text style={styles.streakIcon}>🔥</Text>
              <Text style={[styles.userRankValue, { color: theme.colors.primary }]}>
                {currentStreak}
              </Text>
            </View>
          </View>
        </Card>
      )}

      {/* Rewards Section */}
      {rewards.length > 0 && (
        <View style={styles.rewardsSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Rewards
          </Text>
          <View style={styles.rewardsRow}>
            {rewards.map((reward) => (
              <Card
                key={reward.id}
                style={[
                  styles.rewardCard,
                  {
                    borderColor:
                      reward.rank === 1
                        ? Colors.gold
                        : reward.rank === 2
                        ? Colors.silver
                        : Colors.bronze,
                    borderWidth: 2,
                  },
                ]}
              >
                <Text style={styles.rewardRankIcon}>
                  {getRankStyle(reward.rank).icon}
                </Text>
                <Text style={[styles.rewardTitle, { color: theme.colors.text }]}>
                  {reward.title}
                </Text>
                <Text
                  style={[styles.rewardDescription, { color: theme.colors.textSecondary }]}
                  numberOfLines={2}
                >
                  {reward.description}
                </Text>
              </Card>
            ))}
          </View>
        </View>
      )}

      {/* Leaderboard List */}
      <FlatList
        data={entries}
        renderItem={renderLeaderboardItem}
        keyExtractor={(item) => item.user_id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={fetchLeaderboard}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🏆</Text>
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                No rankings yet. Complete habits to appear on the leaderboard!
              </Text>
            </View>
          ) : null
        }
      />

      {/* Restore Streak Modal */}
      <Modal
        visible={showRestoreModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRestoreModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { backgroundColor: theme.colors.card }]}
          >
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              Restore Your Streak
            </Text>
            <Text style={[styles.modalDescription, { color: theme.colors.textSecondary }]}>
              You can restore up to 5 missed days for $1 per day.
            </Text>

            <View style={styles.daysSelector}>
              {[1, 2, 3, 4, 5].map((days) => (
                <TouchableOpacity
                  key={days}
                  onPress={() => setDaysToRestore(days)}
                  style={[
                    styles.dayOption,
                    {
                      backgroundColor:
                        daysToRestore === days
                          ? theme.colors.primary
                          : theme.colors.backgroundSecondary,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: daysToRestore === days ? '#FFFFFF' : theme.colors.text,
                      fontWeight: Typography.fontWeights.semibold,
                    }}
                  >
                    {days}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.totalPrice, { color: theme.colors.primary }]}>
              Total: ${daysToRestore}
            </Text>

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                onPress={() => setShowRestoreModal(false)}
                variant="outline"
                style={{ flex: 1, marginRight: Spacing.sm }}
              />
              <Button
                title="Restore"
                onPress={handleRestore}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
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
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
  },
  restoreButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  restoreButtonText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
  },
  userRankCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.lg,
  },
  userRankContent: {
    alignItems: 'center',
  },
  userRankLabel: {
    fontSize: Typography.fontSizes.sm,
    marginBottom: Spacing.xs,
  },
  userRankValue: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
  },
  userStreakRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rewardsSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
    marginBottom: Spacing.md,
  },
  rewardsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  rewardCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.md,
  },
  rewardRankIcon: {
    fontSize: 28,
    marginBottom: Spacing.xs,
  },
  rewardTitle: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
    textAlign: 'center',
  },
  rewardDescription: {
    fontSize: Typography.fontSizes.xs,
    textAlign: 'center',
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  entryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rankIcon: {
    fontSize: 24,
  },
  rankNumber: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
  },
  entryInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  entryName: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
  },
  entryStats: {
    fontSize: Typography.fontSizes.sm,
    marginTop: 2,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakIcon: {
    fontSize: 18,
    marginRight: 4,
  },
  streakValue: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  emptyText: {
    fontSize: Typography.fontSizes.base,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
  },
  modalTitle: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  modalDescription: {
    fontSize: Typography.fontSizes.base,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  daysSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  dayOption: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  totalPrice: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  modalActions: {
    flexDirection: 'row',
  },
});

