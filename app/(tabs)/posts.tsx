import ContentCreation from '@/components/content-creation';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: screenWidth } = Dimensions.get('window');

// Types
interface Post {
  id: string;
  petId: string;
  petName: string;
  petImage: string;
  ownerName: string;
  petCategory: 'dog' | 'cat' | 'bird' | 'other';
  timestamp: Date;
  location?: string;
  text: string;
  hashtags: string[];
  media?: string[];
  likes: number;
  comments: Comment[];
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

// Mock data
const mockPosts: Post[] = [
  {
    id: '1',
    petId: '1',
    petName: 'Luna',
    petImage: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=200',
    ownerName: 'Sarah M.',
    petCategory: 'dog',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    location: 'Central Park, NYC',
    text: 'Luna had the best day at the park today! She made so many new friends 🐕❤️',
    hashtags: ['#DogLife', '#ParkDay', '#GoldenRetriever'],
    media: ['https://images.unsplash.com/photo-1552053831-71594a27632d?w=800'],
    likes: 124,
    comments: [
      {
        id: 'c1',
        userId: 'u2',
        userName: 'Mike T.',
        userImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
        text: 'So adorable! Luna looks so happy 💕',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        likes: 8,
        replies: [],
      },
    ],
    isLiked: false,
    isSaved: false,
  },
  {
    id: '2',
    petId: '2',
    petName: 'Whiskers',
    petImage: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200',
    ownerName: 'Emma K.',
    petCategory: 'cat',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    text: 'Anyone else\'s cat a total weirdo at 3am? 🐱🌙 #CatLife #NightOwl',
    hashtags: ['#CatLife', '#NightOwl', '#WeirdCat'],
    likes: 89,
    comments: [
      {
        id: 'c2',
        userId: 'u3',
        userName: 'Jessica L.',
        userImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
        text: 'LOL yes! My cat does the same thing 😂',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        likes: 5,
        replies: [
          {
            id: 'r1',
            userId: 'u2',
            userName: 'Mike T.',
            userImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
            text: 'Cats are nocturnal by nature!',
            timestamp: new Date(Date.now() - 30 * 60 * 1000),
          },
        ],
      },
    ],
    isLiked: true,
    isSaved: false,
  },
  {
    id: '3',
    petId: '3',
    petName: 'Coco',
    petImage: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200',
    ownerName: 'David R.',
    petCategory: 'dog',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    location: 'Beach Boardwalk',
    text: 'Beach day with my best friend! Nothing beats summer vibes with Coco 🏖️🐶',
    hashtags: ['#BeachDog', '#SummerVibes', '#Labrador'],
    media: [
      'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
      'https://images.unsplash.com/photo-1543071220-6ee5bf71a54e?w=800',
    ],
    likes: 256,
    comments: [],
    isLiked: false,
    isSaved: true,
  },
  {
    id: '4',
    petId: '4',
    petName: 'Tweety',
    petImage: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=200',
    ownerName: 'Lisa P.',
    petCategory: 'bird',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    text: 'Tweety learned a new trick today! She can now say "Good Morning" 🐦✨',
    hashtags: ['#BirdLife', '#Parrot', '#TalkingBird'],
    likes: 178,
    comments: [
      {
        id: 'c3',
        userId: 'u4',
        userName: 'Tom H.',
        userImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
        text: 'That\'s amazing! What a smart bird 🐦',
        timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000),
        likes: 12,
        replies: [],
      },
    ],
    isLiked: false,
    isSaved: false,
  },
];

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
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  const [activeSort, setActiveSort] = useState('latest');
  const [activeCategory, setActiveCategory] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleCreatePost = (newPost: {
    text: string;
    hashtags: string[];
    location: string;
    petCategory: string;
    tags: string[];
    media: { uri: string; type: string; duration?: number }[];
    isPrivate: boolean;
  }) => {
    const post: Post = {
      id: Date.now().toString(),
      petId: 'my-pet',
      petName: 'My Pet',
      petImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
      ownerName: 'Me',
      petCategory: newPost.petCategory as 'dog' | 'cat' | 'bird' | 'other',
      timestamp: new Date(),
      location: newPost.location || undefined,
      text: newPost.text,
      hashtags: newPost.hashtags,
      media: newPost.media.map((m) => m.uri),
      likes: 0,
      comments: [],
      isLiked: false,
      isSaved: false,
    };

    setPosts([post, ...posts]);
    Alert.alert('Success', 'Your post has been published!');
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

  const handleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
            ...post,
            isLiked: !post.isLiked,
            likes: post.isLiked ? post.likes - 1 : post.likes + 1,
          }
          : post
      )
    );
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
      if (activeSort === 'popular') return b.likes - a.likes;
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
            {item.likes}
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
          <Text className="ml-1 text-gray-600">{item.comments.length}</Text>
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
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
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

      {/* Floating Create Button */}
      <TouchableOpacity
        className="absolute bottom-6 right-6 w-14 h-14 bg-[#F59245] rounded-full items-center justify-center shadow-lg"
        onPress={() => setShowCreateModal(true)}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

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