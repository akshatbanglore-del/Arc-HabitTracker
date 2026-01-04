import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { CommunityPost, HabitCategory } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface CommunityState {
  posts: CommunityPost[];
  isLoading: boolean;
  hasMore: boolean;
  currentPage: number;
  selectedCategory: HabitCategory | null;
  
  // Actions
  fetchPosts: (reset?: boolean) => Promise<void>;
  fetchMorePosts: () => Promise<void>;
  createPost: (content: string, isAnonymous: boolean, category: HabitCategory | null, userId: string) => Promise<{ success: boolean; error?: string }>;
  deletePost: (postId: string) => Promise<{ success: boolean; error?: string }>;
  toggleLike: (postId: string, userId: string) => Promise<{ success: boolean; error?: string }>;
  setCategory: (category: HabitCategory | null) => void;
  subscribeToRealtime: () => () => void;
}

const POSTS_PER_PAGE = 100;

export const useCommunityStore = create<CommunityState>((set, get) => ({
  posts: [],
  isLoading: false,
  hasMore: true,
  currentPage: 0,
  selectedCategory: null,

  fetchPosts: async (reset = true) => {
    try {
      set({ isLoading: true });
      if (reset) {
        set({ currentPage: 0, posts: [] });
      }

      const { selectedCategory } = get();
      
      let query = supabase
        .from('community_posts')
        .select(`
          *,
          users!community_posts_user_id_fkey (
            name,
            avatar_id
          )
        `)
        .order('created_at', { ascending: false })
        .range(0, POSTS_PER_PAGE - 1);

      if (selectedCategory) {
        query = query.eq('category', selectedCategory);
      }

      const { data, error } = await query;

      if (error) throw error;

      const posts = (data || []).map(post => ({
        ...post,
        user_name: post.users?.name,
        user_avatar_id: post.users?.avatar_id,
      })) as CommunityPost[];

      set({
        posts,
        isLoading: false,
        hasMore: posts.length === POSTS_PER_PAGE,
        currentPage: 1,
      });

    } catch (error) {
      console.error('Fetch posts error:', error);
      set({ isLoading: false });
    }
  },

  fetchMorePosts: async () => {
    const { isLoading, hasMore, currentPage, posts, selectedCategory } = get();
    
    if (isLoading || !hasMore) return;

    try {
      set({ isLoading: true });

      const start = currentPage * POSTS_PER_PAGE;
      const end = start + POSTS_PER_PAGE - 1;

      let query = supabase
        .from('community_posts')
        .select(`
          *,
          users!community_posts_user_id_fkey (
            name,
            avatar_id
          )
        `)
        .order('created_at', { ascending: false })
        .range(start, end);

      if (selectedCategory) {
        query = query.eq('category', selectedCategory);
      }

      const { data, error } = await query;

      if (error) throw error;

      const newPosts = (data || []).map(post => ({
        ...post,
        user_name: post.users?.name,
        user_avatar_id: post.users?.avatar_id,
      })) as CommunityPost[];

      set({
        posts: [...posts, ...newPosts],
        isLoading: false,
        hasMore: newPosts.length === POSTS_PER_PAGE,
        currentPage: currentPage + 1,
      });

    } catch (error) {
      console.error('Fetch more posts error:', error);
      set({ isLoading: false });
    }
  },

  createPost: async (content: string, isAnonymous: boolean, category: HabitCategory | null, userId: string) => {
    const newPost: Omit<CommunityPost, 'updated_at'> = {
      id: uuidv4(),
      user_id: userId,
      content,
      is_anonymous: isAnonymous,
      category,
      likes_count: 0,
      created_at: new Date().toISOString(),
    };

    // Optimistic update
    set(state => ({
      posts: [newPost as CommunityPost, ...state.posts],
    }));

    try {
      const { error } = await supabase
        .from('community_posts')
        .insert({
          id: newPost.id,
          user_id: userId,
          content,
          is_anonymous: isAnonymous,
          category,
        });

      if (error) {
        // Rollback
        set(state => ({
          posts: state.posts.filter(p => p.id !== newPost.id),
        }));
        return { success: false, error: error.message };
      }

      return { success: true };

    } catch (error) {
      set(state => ({
        posts: state.posts.filter(p => p.id !== newPost.id),
      }));
      return { success: false, error: 'Failed to create post' };
    }
  },

  deletePost: async (postId: string) => {
    const { posts } = get();
    const post = posts.find(p => p.id === postId);

    // Optimistic update
    set(state => ({
      posts: state.posts.filter(p => p.id !== postId),
    }));

    try {
      const { error } = await supabase
        .from('community_posts')
        .delete()
        .eq('id', postId);

      if (error) {
        // Rollback
        if (post) {
          set(state => ({ posts: [post, ...state.posts] }));
        }
        return { success: false, error: error.message };
      }

      return { success: true };

    } catch (error) {
      if (post) {
        set(state => ({ posts: [post, ...state.posts] }));
      }
      return { success: false, error: 'Failed to delete post' };
    }
  },

  toggleLike: async (postId: string, userId: string) => {
    const { posts } = get();
    const post = posts.find(p => p.id === postId);
    
    if (!post) return { success: false, error: 'Post not found' };

    // Check if already liked
    const { data: existingLike } = await supabase
      .from('post_likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .single();

    if (existingLike) {
      // Unlike
      set(state => ({
        posts: state.posts.map(p => 
          p.id === postId 
            ? { ...p, likes_count: p.likes_count - 1, is_liked_by_me: false }
            : p
        ),
      }));

      try {
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .eq('id', existingLike.id);

        if (error) {
          // Rollback
          set(state => ({
            posts: state.posts.map(p => 
              p.id === postId 
                ? { ...p, likes_count: p.likes_count + 1, is_liked_by_me: true }
                : p
            ),
          }));
          return { success: false, error: error.message };
        }

        return { success: true };

      } catch (error) {
        return { success: false, error: 'Failed to unlike post' };
      }
    } else {
      // Like
      set(state => ({
        posts: state.posts.map(p => 
          p.id === postId 
            ? { ...p, likes_count: p.likes_count + 1, is_liked_by_me: true }
            : p
        ),
      }));

      try {
        const { error } = await supabase
          .from('post_likes')
          .insert({
            id: uuidv4(),
            post_id: postId,
            user_id: userId,
          });

        if (error) {
          // Rollback
          set(state => ({
            posts: state.posts.map(p => 
              p.id === postId 
                ? { ...p, likes_count: p.likes_count - 1, is_liked_by_me: false }
                : p
            ),
          }));
          return { success: false, error: error.message };
        }

        return { success: true };

      } catch (error) {
        return { success: false, error: 'Failed to like post' };
      }
    }
  },

  setCategory: (category: HabitCategory | null) => {
    set({ selectedCategory: category });
    get().fetchPosts(true);
  },

  subscribeToRealtime: () => {
    const postsChannel = supabase
      .channel('community-posts-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'community_posts',
        },
        async (payload) => {
          if (payload.eventType === 'INSERT') {
            // Fetch the new post with user info
            const { data } = await supabase
              .from('community_posts')
              .select(`
                *,
                users!community_posts_user_id_fkey (
                  name,
                  avatar_id
                )
              `)
              .eq('id', (payload.new as CommunityPost).id)
              .single();

            if (data) {
              const newPost = {
                ...data,
                user_name: data.users?.name,
                user_avatar_id: data.users?.avatar_id,
              } as CommunityPost;

              set(state => {
                // Avoid duplicates
                if (state.posts.some(p => p.id === newPost.id)) {
                  return state;
                }
                return { posts: [newPost, ...state.posts] };
              });
            }
          } else if (payload.eventType === 'UPDATE') {
            set(state => ({
              posts: state.posts.map(p => 
                p.id === (payload.new as CommunityPost).id 
                  ? { ...p, ...(payload.new as CommunityPost) }
                  : p
              ),
            }));
          } else if (payload.eventType === 'DELETE') {
            set(state => ({
              posts: state.posts.filter(p => p.id !== (payload.old as CommunityPost).id),
            }));
          }
        }
      )
      .subscribe();

    const likesChannel = supabase
      .channel('post-likes-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'post_likes',
        },
        (payload) => {
          // Likes count is updated via trigger, so we just need to refresh
          // The posts will be updated by the community_posts channel
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(postsChannel);
      supabase.removeChannel(likesChannel);
    };
  },
}));

