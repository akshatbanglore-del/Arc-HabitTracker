import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  RefreshControl,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, formatDistanceToNow } from 'date-fns';
import { useTheme } from '../../contexts/ThemeContext';
import { Card, Avatar, CategoryBadge, CategorySelector, Button } from '../../components/common';
import { useAuthStore, useCommunityStore } from '../../store';
import { getCategoryInfo } from '../../constants/categories';
import { Spacing, Typography, BorderRadius } from '../../constants/theme';
import { CommunityPost, HabitCategory } from '../../types';

export const CommunityScreen: React.FC = () => {
  const { theme } = useTheme();
  const { user, isTrialExpired } = useAuthStore();
  const {
    posts,
    isLoading,
    hasMore,
    selectedCategory,
    fetchPosts,
    fetchMorePosts,
    createPost,
    deletePost,
    toggleLike,
    setCategory,
    subscribeToRealtime,
  } = useCommunityStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [postCategory, setPostCategory] = useState<HabitCategory | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchPosts();
    const unsubscribe = subscribeToRealtime();
    return () => unsubscribe();
  }, []);

  const handleCreatePost = async () => {
    if (!user || !newPostContent.trim()) return;
    
    setIsSubmitting(true);
    const result = await createPost(
      newPostContent.trim(),
      isAnonymous,
      postCategory,
      user.id
    );
    setIsSubmitting(false);

    if (result.success) {
      setShowCreateModal(false);
      setNewPostContent('');
      setIsAnonymous(false);
      setPostCategory(null);
    } else {
      Alert.alert('Error', result.error || 'Failed to create post');
    }
  };

  const handleDeletePost = (post: CommunityPost) => {
    if (post.user_id !== user?.id) return;

    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deletePost(post.id);
          },
        },
      ]
    );
  };

  const handleLike = async (postId: string) => {
    if (!user) return;
    await toggleLike(postId, user.id);
  };

  const renderPost = ({ item }: { item: CommunityPost }) => {
    const isOwnPost = item.user_id === user?.id;
    const displayName = item.is_anonymous ? 'Anonymous' : item.user_name || 'User';
    const timeAgo = formatDistanceToNow(new Date(item.created_at), { addSuffix: true });

    return (
      <Card style={styles.postCard}>
        <View style={styles.postHeader}>
          <View style={styles.postAuthor}>
            <Avatar avatarId={item.is_anonymous ? 1 : item.user_avatar_id || 1} size={40} />
            <View style={styles.authorInfo}>
              <Text style={[styles.authorName, { color: theme.colors.text }]}>
                {displayName}
              </Text>
              <Text style={[styles.postTime, { color: theme.colors.textTertiary }]}>
                {timeAgo}
              </Text>
            </View>
          </View>
          {item.category && (
            <CategoryBadge category={item.category} size="small" showIcon={false} />
          )}
        </View>

        <Text style={[styles.postContent, { color: theme.colors.text }]}>
          {item.content}
        </Text>

        <View style={styles.postActions}>
          <TouchableOpacity
            onPress={() => handleLike(item.id)}
            style={styles.actionButton}
          >
            <Text style={styles.actionIcon}>
              {item.is_liked_by_me ? '❤️' : '🤍'}
            </Text>
            <Text style={[styles.actionCount, { color: theme.colors.textSecondary }]}>
              {item.likes_count}
            </Text>
          </TouchableOpacity>

          {isOwnPost && !isTrialExpired && (
            <TouchableOpacity
              onPress={() => handleDeletePost(item)}
              style={styles.deleteButton}
            >
              <Text style={{ color: theme.colors.error }}>🗑️</Text>
            </TouchableOpacity>
          )}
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
          Community
        </Text>
        <TouchableOpacity
          onPress={() => setShowCreateModal(true)}
          style={[styles.createButton, { backgroundColor: theme.colors.primary }]}
          disabled={isTrialExpired}
        >
          <Text style={styles.createButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Category Filter */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[null, 'health', 'fitness', 'productivity', 'wellness', 'learning', 'mindfulness', 'lifestyle'] as (HabitCategory | null)[]}
          keyExtractor={(item) => item || 'all'}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setCategory(item)}
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    selectedCategory === item
                      ? theme.colors.primary
                      : theme.colors.backgroundSecondary,
                  borderColor:
                    selectedCategory === item
                      ? theme.colors.primary
                      : theme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color:
                      selectedCategory === item
                        ? '#FFFFFF'
                        : theme.colors.textSecondary,
                  },
                ]}
              >
                {item ? getCategoryInfo(item).icon + ' ' + getCategoryInfo(item).name : 'All'}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Posts List */}
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.postsList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => fetchPosts(true)}
            tintColor={theme.colors.primary}
          />
        }
        onEndReached={fetchMorePosts}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>💬</Text>
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                No posts yet. Be the first to share!
              </Text>
            </View>
          ) : null
        }
      />

      {/* Create Post Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Text style={[styles.modalCancel, { color: theme.colors.textSecondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              New Post
            </Text>
            <TouchableOpacity
              onPress={handleCreatePost}
              disabled={!newPostContent.trim() || isSubmitting}
            >
              <Text
                style={[
                  styles.modalPost,
                  {
                    color: newPostContent.trim()
                      ? theme.colors.primary
                      : theme.colors.textTertiary,
                  },
                ]}
              >
                {isSubmitting ? 'Posting...' : 'Post'}
              </Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={[
              styles.postInput,
              {
                color: theme.colors.text,
                backgroundColor: theme.colors.inputBackground,
              },
            ]}
            placeholder="Share your experience, tips, or motivation..."
            placeholderTextColor={theme.colors.textTertiary}
            multiline
            maxLength={1000}
            value={newPostContent}
            onChangeText={setNewPostContent}
          />

          <View style={styles.postOptions}>
            <View style={styles.optionRow}>
              <Text style={[styles.optionLabel, { color: theme.colors.text }]}>
                Post anonymously
              </Text>
              <Switch
                value={isAnonymous}
                onValueChange={setIsAnonymous}
                trackColor={{ false: theme.colors.border, true: theme.colors.primaryLight }}
                thumbColor={isAnonymous ? theme.colors.primary : theme.colors.backgroundSecondary}
              />
            </View>

            <Text style={[styles.optionLabel, { color: theme.colors.text, marginTop: Spacing.lg }]}>
              Category (optional)
            </Text>
            <View style={styles.categoryOptions}>
              <TouchableOpacity
                onPress={() => setPostCategory(null)}
                style={[
                  styles.categoryOption,
                  {
                    backgroundColor:
                      postCategory === null
                        ? theme.colors.primary
                        : theme.colors.backgroundSecondary,
                  },
                ]}
              >
                <Text
                  style={{
                    color: postCategory === null ? '#FFFFFF' : theme.colors.textSecondary,
                  }}
                >
                  None
                </Text>
              </TouchableOpacity>
              {(['health', 'fitness', 'productivity', 'wellness', 'learning', 'mindfulness', 'lifestyle'] as HabitCategory[]).map(
                (cat) => (
                  <CategoryBadge
                    key={cat}
                    category={cat}
                    selected={postCategory === cat}
                    onPress={() => setPostCategory(cat)}
                    size="small"
                  />
                )
              )}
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
  createButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: Typography.fontWeights.medium,
  },
  filterContainer: {
    marginBottom: Spacing.md,
  },
  filterList: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    marginRight: Spacing.sm,
  },
  filterChipText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
  },
  postsList: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  postCard: {
    marginBottom: Spacing.md,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  postAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorInfo: {
    marginLeft: Spacing.md,
  },
  authorName: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
  },
  postTime: {
    fontSize: Typography.fontSizes.sm,
    marginTop: 2,
  },
  postContent: {
    fontSize: Typography.fontSizes.base,
    lineHeight: 24,
    marginBottom: Spacing.md,
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 20,
    marginRight: Spacing.xs,
  },
  actionCount: {
    fontSize: Typography.fontSizes.sm,
  },
  deleteButton: {
    padding: Spacing.xs,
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
  },
  modalContainer: {
    flex: 1,
    paddingTop: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  modalCancel: {
    fontSize: Typography.fontSizes.base,
  },
  modalTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.semibold,
  },
  modalPost: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
  },
  postInput: {
    marginHorizontal: Spacing.lg,
    padding: Spacing.base,
    borderRadius: BorderRadius.md,
    fontSize: Typography.fontSizes.base,
    minHeight: 150,
    textAlignVertical: 'top',
  },
  postOptions: {
    padding: Spacing.lg,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionLabel: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.medium,
  },
  categoryOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  categoryOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
});

