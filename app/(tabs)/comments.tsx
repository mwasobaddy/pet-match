import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Comment {
  id: string;
  userName: string;
  userImage: string;
  text: string;
  timestamp: Date;
  likes: number;
  replies: Reply[];
}

interface Reply {
  id: string;
  userName: string;
  userImage: string;
  text: string;
}

const MOCK_COMMENTS: Comment[] = [
  {
    id: '1',
    userName: 'Sarah Miller',
    userImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29338?w=100',
    text: 'So cute! 🐕',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    likes: 5,
    replies: [
      {
        id: 'r1',
        userName: 'Mike Johnson',
        userImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f0d?w=100',
        text: 'Thanks!',
      },
    ],
  },
  {
    id: '2',
    userName: 'Emma Wilson',
    userImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
    text: 'What a beautiful puppy!',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    likes: 3,
    replies: [],
  },
  {
    id: '3',
    userName: 'David Lee',
    userImage: 'https://images.unsplash.com/photo-1500648767791-00bccb433c47?w=100',
    text: 'Love golden retrievers! ❤️',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    likes: 8,
    replies: [],
  },
];

const formatTime = (date: Date) => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor(diff / (1000 * 60));

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

export default function CommentsScreen() {
  const router = useRouter();
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const [comments, setComments] = useState<Comment[]>(MOCK_COMMENTS);
  const [commentText, setCommentText] = useState('');

  const handleComment = () => {
    if (!commentText.trim()) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      userName: 'You',
      userImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
      text: commentText.trim(),
      timestamp: new Date(),
      likes: 0,
      replies: [],
    };

    setComments([newComment, ...comments]);
    setCommentText('');
  };

  const renderComment = ({ item }: { item: Comment }) => (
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
  );

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold ml-2">Comments</Text>
      </View>

      <FlatList
        data={comments}
        keyExtractor={(item) => item.id}
        renderItem={renderComment}
        ListEmptyComponent={
          <View className="items-center py-10">
            <Ionicons name="chatbubbles-outline" size={48} color="#ddd" />
            <Text className="text-gray-500 mt-2">No comments yet</Text>
            <Text className="text-gray-400 text-sm">Be the first to comment!</Text>
          </View>
        }
      />

      <SafeAreaView edges={['bottom']} className="bg-white border-t border-gray-200">
        <View className="flex-row items-center px-4 py-3">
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
            <Ionicons name="send" size={20} color={commentText.trim() ? 'white' : '#999'} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}