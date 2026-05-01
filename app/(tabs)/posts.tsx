import ContentCreation from '@/components/content-creation';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  Alert,
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/auth.store';

const { width: screenWidth } = Dimensions.get('window');

const DEFAULT_PET_IMAGE = 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=200';

// Types
interface Post {
  id: string;
  petId: string;
  petName: string;
  petImage: string;
  ownerName: string;
  ownerId: string;
  petCategory: string;
  timestamp: Date;
  location?: string;
  text: string;
  hashtags: string[];
  media?: string[];
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  isSaved: boolean;
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userImage: string;
  text: string;
  timestamp: Date;
  likes: number;
  replies: Reply[];
}

interface Reply {
  id: string;
  userId: string;
  userName: string;
  userImage: string;
  text: string;
  timestamp: Date;
}

// Pet categories
const petCategories = [
  { id: 'all', label: 'All', icon: 'apps' },
  { id: 'dog', label: 'Dogs', icon: '🐕' },
  { id: 'cat', label: 'Cats', icon: '🐈' },
  { id: 'bird', label: 'Birds', icon: '🦜' },
  { id: 'other', label: 'Other', icon: '🐾' },
];

// Sort options
const sortOptions = [
  { id: 'latest', label: 'Latest' },
  { id: 'popular', label: 'Popular' },
  { id: 'following', label: 'Following' },
];

export default function MessageWall() {
  const user = useAuthStore((state) => state.user);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSort, setActiveSort] = useState('latest');
  const [activeCategory, setActiveCategory] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Fetch posts from database
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // Fetch posts with pet and profile info
        const { data: postsData, error } = await supabase
          .from('posts')
          .select(`
            *,
            pet:pet_id(id, name, photos, type),
            user:user_id(id, first_name, last_name, avatar_url)
          `)
          .eq('is_public', true)
          .order('created_at', { ascending: false })
          .limit(50);

        if (error) {
          console.log('Error fetching posts:', error.message);
          setPosts([]);
        } else if (postsData) {
          // Get user's likes to determine which posts are liked
          let userLikedPosts: string[] = [];
          if (user) {
            const { data: likesData } = await supabase
              .from('post_likes')
              .select('post_id')
              .eq('user_id', user.id);
            userLikedPosts = likesData?.map((l) => l.post_id) || [];
          }

          const transformedPosts: Post[] = postsData.map((post: any) => ({
            id: post.id,
            petId: post.pet?.id || '',
            petName: post.pet?.name || 'Unknown',
            petImage: post.pet?.photos?.[0] || DEFAULT_PET_IMAGE,
            ownerName: post.user ? `${post.user.first_name || ''} ${post.user.last_name || ''}`.trim() || 'Pet Owner' : 'Pet Owner',
            ownerId: post.user?.id || '',
            petCategory: post.pet?.type || 'other',
            timestamp: new Date(post.created_at),
            location: post.location || undefined,
            text: post.content || '',
            hashtags: post.hashtags || [],
            media: post.images || [],
            likesCount: post.likes_count || 0,
            commentsCount: post.comments_count || 0,
            isLiked: userLikedPosts.includes(post.id),
            isSaved: false,
          }));
          setPosts(transformedPosts);
        }
      } catch (error) {
        console.error('Error fetching posts:', error);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();

    // Real-time subscription for post updates
    const channel = supabase
      .channel('public-posts')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'posts',
        },
        (payload) => {
          if (payload.eventType === 'UPDATE') {
            setPosts((prev) =>
              prev.map((post) =>
                post.id === payload.new.id
                  ? {
                    ...post,
                    likesCount: payload.new.likes_count ?? post.likesCount,
                    commentsCount: payload.new.comments_count ?? post.commentsCount,
                  }
                  : post
              )
            );
          } else if (payload.eventType === 'INSERT') {
            // Fetch the new post with pet and user info
            const fetchNewPost = async () => {
              const { data: newPostData } = await supabase
                .from('posts')
                .select(`
                  *,
                  pet:pet_id(id, name, photos, type),
                  user:user_id(id, first_name, last_name, avatar_url)
                `)
                .eq('id', payload.new.id)
                .single();

              if (newPostData) {
                const newPost: Post = {
                  id: newPostData.id,
                  petId: newPostData.pet?.id || '',
                  petName: newPostData.pet?.name || 'Unknown',
                  petImage: newPostData.pet?.photos?.[0] || DEFAULT_PET_IMAGE,
                  ownerName: newPostData.user ? `${newPostData.user.first_name || ''} ${newPostData.user.last_name || ''}`.trim() || 'Pet Owner' : 'Pet Owner',
                  ownerId: newPostData.user?.id || '',
                  petCategory: newPostData.pet?.type || 'other',
                  timestamp: new Date(newPostData.created_at),
                  location: newPostData.location || undefined,
                  text: newPostData.content || '',
                  hashtags: newPostData.hashtags || [],
                  media: newPostData.images || [],
                  likesCount: newPostData.likes_count || 0,
                  commentsCount: newPostData.comments_count || 0,
                  isLiked: false,
                  isSaved: false,
                };
                setPosts((prev) => [newPost, ...prev]);
              }
            };
            fetchNewPost();
          } else if (payload.eventType === 'DELETE') {
            setPosts((prev) => prev.filter((post) => post.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCreatePost = async (newPost: {
    text: string;
    hashtags: string[];
    location: string;
    petCategory: string;
    tags: string[];
    media: { uri: string; type: string; duration?: number }[];
    isPrivate: boolean;
  }) => {
    if (!user) {
      Alert.alert('Error', 'Please sign in to create a post');
      return;
    }

    try {
      // Get user's default pet
      const { data: pets } = await supabase
        .from('pets')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_default', true)
        .limit(1);

      const petId = pets && pets.length > 0 ? pets[0].id : null;

      const { error } = await supabase
        .from('posts')
        .insert({
          user_id: user.id,
          pet_id: petId,
          content: newPost.text,
          hashtags: newPost.hashtags,
          location: newPost.location || null,
          category: newPost.petCategory,
          images: newPost.media.map((m) => m.uri),
          is_public: !newPost.isPrivate,
          likes_count: 0,
          comments_count: 0,
        });

      if (error) {
        Alert.alert('Error', 'Failed to create post. Please try again.');
      } else {
        Alert.alert('Success', 'Your post has been published!');
        // Refresh posts
        const { data: postsData } = await supabase
          .from('posts')
          .select('*, pet:pet_id(id, name, photos, type), user:user_id(id, first_name, last_name, avatar_url)')
          .eq('is_public', true)
          .order('created_at', { ascending: false })
          .limit(50);

        if (postsData) {
          const transformedPosts: Post[] = postsData.map((post: any) => ({
            id: post.id,
            petId: post.pet?.id || '',
            petName: post.pet?.name || 'Unknown',
            petImage: post.pet?.photos?.[0] || DEFAULT_PET_IMAGE,
            ownerName: post.user ? `${post.user.first_name || ''} ${post.user.last_name || ''}`.trim() || 'Pet Owner' : 'Pet Owner',
            ownerId: post.user?.id || '',
            petCategory: post.pet?.type || 'other',
            timestamp: new Date(post.created_at),
            location: post.location || undefined,
            text: post.content || '',
            hashtags: post.hashtags || [],
            media: post.images || [],
            likesCount: post.likes_count || 0,
            commentsCount: post.comments_count || 0,
            isLiked: false,
            isSaved: false,
          }));
          setPosts(transformedPosts);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString();
  };

  const handleLike = async (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post || !user) return;
    
    const wasLiked = post.isLiked;
    
    // Optimistic update
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
            ...p,
            isLiked: !p.isLiked,
            likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1,
          }
          : p
      )
    );
    
    try {
      if (!wasLiked) {
        // Add like to database
        const { error } = await supabase
          .from('post_likes')
          .insert({
            post_id: postId,
            user_id: user.id,
          });
        // Ignore duplicate key error - post is already liked
        if (error && error.code !== '23505') throw error;
      } else {
        // Remove like from database
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);
        if (error) throw error;
      }
    } catch (error: any) {
      console.error('Error toggling like:', error.message);
      // Revert on error
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
              ...p,
              isLiked: wasLiked,
              likesCount: wasLiked ? p.likesCount + 1 : p.likesCount - 1,
            }
            : p
        )
      );
    }
  };

  const handleSave = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, isSaved: !post.isSaved } : post
      )
    );
  };

  const handleShare = (post: Post) => {
    Alert.alert('Share', `Share ${post.petName}'s post?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Share', onPress: () => Alert.alert('Shared!', 'Post shared successfully') },
    ]);
  };

  const handleComment = () => {
    if (!commentText.trim() || !selectedPost) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      userId: 'me',
      userName: 'You',
      userImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
      text: commentText.trim(),
      timestamp: new Date(),
      likes: 0,
      replies: [],
    };

    setPosts((prev) =>
      prev.map((post) =>
        post.id === selectedPost.id
          ? { ...post, comments: [...post.comments, newComment] }
          : post
      )
    );

    setCommentText('');
    Alert.alert('Success', 'Comment added!');
  };

  const filteredPosts = posts
    .filter((post) => activeCategory === 'all' || post.petCategory === activeCategory)
    .sort((a, b) => {
      if (activeSort === 'latest') return b.timestamp.getTime() - a.timestamp.getTime();
      if (activeSort === 'popular') return b.likesCount - a.likesCount;
      return 0; // Following - would need follow logic
    });

  const renderPost = ({ item }: { item: Post }) => (
    <View className="bg-white mb-3 border-b border-gray-100">
      {/* Header */}
      <View className="flex-row items-center px-4 py-3">
        <Image source={{ uri: item.petImage }} className="w-10 h-10 rounded-full" />
        <View className="ml-3 flex-1">
          <View className="flex-row items-center">
            <Text className="font-semibold text-gray-900">{item.petName}</Text>
            <View className="ml-2 bg-[#F59245]/10 px-2 py-0.5 rounded-full">
              <Text className="text-[#F59245] text-xs">
                {item.petCategory === 'dog' ? '🐕' : item.petCategory === 'cat' ? '🐈' : '🐾'}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center">
            <Text className="text-xs text-gray-500">by {item.ownerName}</Text>
            <Text className="text-xs text-gray-400 mx-1">•</Text>
            <Text className="text-xs text-gray-400">{formatTime(item.timestamp)}</Text>
          </View>
        </View>
        <TouchableOpacity className="p-2">
          <Ionicons name="ellipsis-horizontal" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Location */}
      {item.location && (
        <View className="flex-row items-center px-4 pb-2">
          <Ionicons name="location-sharp" size={14} color="#F59245" />
          <Text className="text-sm text-gray-600 ml-1">{item.location}</Text>
        </View>
      )}

      {/* Media */}
      {item.media && item.media.length > 0 && (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          className="mb-3"
        >
          {item.media.map((media, index) => (
            <Image
              key={index}
              source={{ uri: media }}
              style={{ width: screenWidth, height: screenWidth * 0.75 }}
              resizeMode="cover"
            />
          ))}
        </ScrollView>
      )}

      {/* Content */}
      <View className="px-4 pb-2">
        <Text className="text-gray-800 text-base leading-relaxed">{item.text}</Text>
        <View className="flex-row flex-wrap mt-2">
          {item.hashtags.map((tag, index) => (
            <Text key={index} className="text-[#F59245] text-sm mr-2">
              {tag}
            </Text>
          ))}
        </View>
      </View>

      {/* Actions */}
      <View className="flex-row items-center px-4 py-2 border-t border-gray-100">
        <TouchableOpacity
          className="flex-row items-center mr-6"
          onPress={() => handleLike(item.id)}
        >
          <Ionicons
            name={item.isLiked ? 'heart' : 'heart-outline'}
            size={24}
            color={item.isLiked ? '#F59245' : '#666'}
          />
          <Text className={`ml-1 ${item.isLiked ? 'text-[#F59245]' : 'text-gray-600'}`}>
            {item.likesCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-row items-center mr-6"
          onPress={() => {
            setSelectedPost(item);
            router.push(`/comments?postId=${item.id}`);
          }}
        >
          <Ionicons name="chatbubble-outline" size={22} color="#666" />
          <Text className="ml-1 text-gray-600">{item.commentsCount}</Text>
        </TouchableOpacity>

        <TouchableOpacity className="flex-row items-center mr-6" onPress={() => handleShare(item)}>
          <Ionicons name="paper-plane-outline" size={22} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity className="ml-auto" onPress={() => handleSave(item.id)}>
          <Ionicons
            name={item.isSaved ? 'bookmark' : 'bookmark-outline'}
            size={22}
            color={item.isSaved ? '#F59245' : '#666'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  // Comments Modal - Using Animated View instead of Modal for stability
  const CommentsModal = () => {
    if (!showComments) return null;
    
    return (
      <View className="absolute inset-0 bg-white">
        <SafeAreaView className="flex-1" edges={['top']}>
          <View className="flex-row items-center px-4 py-3 border-b border-gray-200">
            <TouchableOpacity onPress={() => setShowComments(false)} className="p-2 -ml-2">
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text className="text-lg font-semibold ml-2">Comments</Text>
          </View>

          <FlatList
            data={selectedPost?.comments || []}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View className="px-4 py-3 border-b border-gray-100">
                <View className="flex-row">
                  <Image source={{ uri: item.userImage }} className="w-8 h-8 rounded-full" />
                  <View className="ml-2 flex-1">
                    <View className="flex-row items-center">
                      <Text className="font-medium text-gray-900 text-sm">{item.userName}</Text>
                      <Text className="text-xs text-gray-400 ml-2">{formatTime(item.timestamp)}</Text>
                    </View>
                    <Text className="text-gray-700 mt-1">{item.text}</Text>
                    <View className="flex-row items-center mt-2">
                      <TouchableOpacity className="flex-row items-center mr-4">
                        <Ionicons name="heart-outline" size={16} color="#666" />
                        <Text className="text-xs text-gray-500 ml-1">{item.likes}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity>
                        <Text className="text-xs text-gray-500 font-medium">Reply</Text>
                      </TouchableOpacity>
                    </View>

                    {item.replies.length > 0 && (
                      <View className="mt-3 pl-3 border-l-2 border-gray-200">
                        {item.replies.map((reply) => (
                          <View key={reply.id} className="flex-row mt-2">
                            <Image source={{ uri: reply.userImage }} className="w-6 h-6 rounded-full" />
                            <View className="ml-2 flex-1">
                              <Text className="text-sm">
                                <Text className="font-medium">{reply.userName}</Text>{' '}
                                <Text className="text-gray-700">{reply.text}</Text>
                              </Text>
                            </View>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <View className="items-center py-10">
                <Ionicons name="chatbubbles-outline" size={48} color="#ddd" />
                <Text className="text-gray-500 mt-2">No comments yet</Text>
                <Text className="text-gray-400 text-sm">Be the first to comment!</Text>
              </View>
            }
          />
        </SafeAreaView>

        <SafeAreaView edges={['bottom']} className="bg-white">
          <View className="flex-row items-center px-4 py-3 border-t border-gray-200">
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Add a comment..."
              className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-gray-800"
              placeholderTextColor="#999"
            />
            <TouchableOpacity
              className={`ml-2 p-2 rounded-full ${commentText.trim() ? 'bg-[#F59245]' : 'bg-gray-200'}`}
              onPress={handleComment}
              disabled={!commentText.trim()}
            >
              <Ionicons
                name="send"
                size={20}
                color={commentText.trim() ? 'white' : '#999'}
              />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']} style={{ overflow: 'visible' }}>
      {/* Header */}
      <View className="bg-white px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <Text className="text-xl font-bold text-gray-900">Message Wall</Text>
          <View className="flex-row items-center">
            <TouchableOpacity
              className={`p-2 rounded-full ${showFilters ? 'bg-[#F59245]' : 'bg-gray-100'}`}
              onPress={() => setShowFilters(!showFilters)}
            >
              <Ionicons
                name="options"
                size={22}
                color={showFilters ? 'white' : '#666'}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sort Options */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-3"
        >
          {sortOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              className={`px-4 py-1.5 rounded-full mr-2 ${activeSort === option.id ? 'bg-[#F59245]' : 'bg-gray-100'
                }`}
              onPress={() => setActiveSort(option.id)}
            >
              <Text
                className={`text-sm font-medium ${activeSort === option.id ? 'text-white' : 'text-gray-600'
                  }`}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Category Filters */}
      {showFilters && (
        <View className="bg-white px-4 py-3 border-b border-gray-200">
          <Text className="text-sm font-medium text-gray-600 mb-2">Filter by Pet</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {petCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                className={`px-4 py-2 rounded-full mr-2 flex-row items-center ${activeCategory === category.id
                    ? 'bg-[#F59245]'
                    : 'bg-gray-100'
                  }`}
                onPress={() => setActiveCategory(category.id)}
              >
                <Text className="text-lg mr-1">{category.icon}</Text>
                <Text
                  className={`text-sm font-medium ${activeCategory === category.id ? 'text-white' : 'text-gray-600'
                    }`}
                >
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Feed */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#F59245" />
          <Text className="text-gray-500 mt-4">Loading posts...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredPosts}
          renderItem={renderPost}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerClassName="py-2"
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Ionicons name="newspaper-outline" size={64} color="#ddd" />
              <Text className="text-gray-500 mt-4">No posts yet</Text>
              <Text className="text-gray-400 text-sm mt-1">
                Be the first to share something!
              </Text>
            </View>
          }
        />
      )}

      {/* Floating Create Button - positioned outside the conditional */}
      <View className="absolute bottom-6 right-6 z-50">
        <TouchableOpacity
          className="w-14 h-14 bg-[#F59245] rounded-full items-center justify-center shadow-lg"
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>
      </View>

      <ContentCreation
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreatePost}
      />

      {showComments && (
        <View className="absolute inset-0 z-50">
          <CommentsModal />
        </View>
      )}
    </SafeAreaView>
  );
}