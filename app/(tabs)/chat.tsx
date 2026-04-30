import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { useTabBar } from '@/hooks/use-tab-bar';

// Types
interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  type: 'text' | 'image' | 'voice' | 'sticker';
  imageUrl?: string;
  voiceDuration?: number;
  stickerUrl?: string;
}

interface Chat {
  id: string;
  petName: string;
  petImage: string;
  lastMessage: string;
  timestamp: Date;
  unreadCount: number;
  isOnline: boolean;
  messages: Message[];
}

// Mock data
const mockChats: Chat[] = [
  {
    id: '1',
    petName: 'Luna',
    petImage: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200',
    lastMessage: 'Hey! Luna would love to play with Max 🐕',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    unreadCount: 2,
    isOnline: true,
    messages: [
      {
        id: '1',
        senderId: 'other',
        text: "Hi! I saw you're near the park. Want to set up a playdate?",
        timestamp: new Date(Date.now() - 60 * 60 * 1000),
        type: 'text',
      },
      {
        id: '2',
        senderId: 'me',
        text: "That sounds great! Max loves playing with other dogs 🐕",
        timestamp: new Date(Date.now() - 55 * 60 * 1000),
        type: 'text',
      },
      {
        id: '3',
        senderId: 'other',
        text: "Hey! Luna would love to play with Max",
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        type: 'text',
      },
    ],
  },
  {
    id: '2',
    petName: 'Charlie',
    petImage: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200',
    lastMessage: '🐾',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    unreadCount: 0,
    isOnline: false,
    messages: [
      {
        id: '1',
        senderId: 'other',
        text: "Hey there! Charlie is looking for friends",
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        type: 'text',
      },
    ],
  },
  {
    id: '3',
    petName: 'Bella',
    petImage: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=200',
    lastMessage: 'Sent a photo',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    unreadCount: 1,
    isOnline: true,
    messages: [
      {
        id: '1',
        senderId: 'other',
        text: '',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        type: 'image',
        imageUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400',
      },
    ],
  },
];

const { width: screenWidth } = Dimensions.get('window');

// Emoji stickers
const stickers = ['🐾', '🐕', '🐈', '🦜', '🐰', '❤️', '🎉', '🥰'];

export default function ChatList() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { hideTabBar, showTabBar } = useTabBar();
  const [chats, setChats] = useState<Chat[]>(mockChats);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messageText, setMessageText] = useState('');
  const [showStickers, setShowStickers] = useState(false);
  const [showMediaOptions, setShowMediaOptions] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // Hide/show tab bar when chat is selected
  useEffect(() => {
    if (selectedChat) {
      hideTabBar();
    } else {
      showTabBar();
    }
  }, [selectedChat]);

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (minutes < 1) return 'Now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    return date.toLocaleDateString();
  };

  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedChat) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      text: messageText.trim(),
      timestamp: new Date(),
      type: 'text',
    };

    setSelectedChat((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: [...prev.messages, newMessage],
        lastMessage: messageText.trim(),
        timestamp: new Date(),
      };
    });

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === selectedChat.id
          ? { ...chat, messages: [...chat.messages, newMessage], lastMessage: messageText.trim(), timestamp: new Date() }
          : chat
      )
    );

    setMessageText('');
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleSendSticker = (sticker: string) => {
    if (!selectedChat) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      text: sticker,
      timestamp: new Date(),
      type: 'sticker',
      stickerUrl: sticker,
    };

    setSelectedChat((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: [...prev.messages, newMessage],
        lastMessage: sticker,
        timestamp: new Date(),
      };
    });

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === selectedChat.id
          ? { ...chat, messages: [...chat.messages, newMessage], lastMessage: sticker, timestamp: new Date() }
          : chat
      )
    );

    setShowStickers(false);
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleSendImage = (imageUrl: string) => {
    if (!selectedChat) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      text: '',
      timestamp: new Date(),
      type: 'image',
      imageUrl,
    };

    setSelectedChat((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: [...prev.messages, newMessage],
        lastMessage: 'Sent a photo',
        timestamp: new Date(),
      };
    });

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === selectedChat.id
          ? { ...chat, messages: [...chat.messages, newMessage], lastMessage: 'Sent a photo', timestamp: new Date() }
          : chat
      )
    );

    setShowMediaOptions(false);
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const renderChatItem = ({ item }: { item: Chat }) => (
    <TouchableOpacity
      className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100"
      onPress={() => setSelectedChat(item)}
      activeOpacity={0.7}
    >
      <View className="relative">
        <Image
          source={{ uri: item.petImage }}
          className="w-14 h-14 rounded-full"
        />
        {item.isOnline && (
          <View className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
        )}
      </View>
      <View className="flex-1 ml-3">
        <View className="flex-row justify-between items-center">
          <Text className="font-semibold text-base text-gray-900">{item.petName}</Text>
          <Text className="text-xs text-gray-500">{formatTime(item.timestamp)}</Text>
        </View>
        <View className="flex-row items-center mt-1">
          <Text className="flex-1 text-sm text-gray-600" numberOfLines={1}>
            {item.lastMessage}
          </Text>
          {item.unreadCount > 0 && (
            <View className="ml-2 bg-[#F59245] rounded-full min-w-[20px] h-5 px-1.5 items-center justify-center">
              <Text className="text-white text-xs font-medium">{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.senderId === 'me';

    if (item.type === 'image') {
      return (
        <View className={`flex-row ${isMe ? 'justify-end' : 'justify-start'} mb-3 px-4`}>
          <View className={`${isMe ? '' : 'items-start'}`}>
            <Image
              source={{ uri: item.imageUrl }}
              className="rounded-2xl"
              style={{ width: screenWidth * 0.6, height: screenWidth * 0.45 }}
              resizeMode="cover"
            />
            <Text className="text-[10px] text-gray-400 mt-1">
              {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
        </View>
      );
    }

    if (item.type === 'sticker') {
      return (
        <View className={`flex-row ${isMe ? 'justify-end' : 'justify-start'} mb-3 px-4`}>
          <View
            className={`px-4 py-2 rounded-2xl ${isMe ? 'bg-[#F59245]' : 'bg-gray-100'}`}
          >
            <Text className="text-3xl">{item.stickerUrl}</Text>
          </View>
        </View>
      );
    }

    return (
      <View className={`flex-row ${isMe ? 'justify-end' : 'justify-start'} mb-3 px-4`}>
        {!isMe && (
          <Image
            source={{ uri: selectedChat?.petImage }}
            className="w-8 h-8 rounded-full self-end mb-1"
          />
        )}
        <View
          className={`max-w-[70%] px-4 py-2.5 rounded-2xl ${
            isMe ? 'bg-[#F59245]' : 'bg-gray-100'
          }`}
        >
          <Text className={`${isMe ? 'text-white' : 'text-gray-900'} text-base`}>
            {item.text}
          </Text>
          <Text
            className={`text-[10px] mt-1 ${
              isMe ? 'text-white/70' : 'text-gray-400'
            }`}
          >
            {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  // Individual chat view
  if (selectedChat) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        {/* Header */}
        <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
          <TouchableOpacity onPress={() => setSelectedChat(null)} className="mr-3">
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <View className="relative">
            <Image
              source={{ uri: selectedChat.petImage }}
              className="w-10 h-10 rounded-full"
            />
            {selectedChat.isOnline && (
              <View className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
            )}
          </View>
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-lg text-gray-900">{selectedChat.petName}</Text>
            <Text className="text-xs text-green-600">
              {selectedChat.isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>
          <TouchableOpacity className="p-2">
            <Ionicons name="call-outline" size={22} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity className="p-2 ml-1">
            <Ionicons name="videocam-outline" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={selectedChat.messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerClassName="py-4"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />

        {/* Media Options Popup */}
        {showMediaOptions && (
          <View className="absolute bottom-20 left-4 right-4 bg-white rounded-xl shadow-lg p-4 z-10">
            <View className="flex-row justify-around">
              <TouchableOpacity
                className="items-center"
                onPress={() => handleSendImage('https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400')}
              >
                <View className="w-12 h-12 bg-purple-100 rounded-full items-center justify-center mb-1">
                  <Ionicons name="image" size={24} color="#9333ea" />
                </View>
                <Text className="text-xs text-gray-600">Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity className="items-center">
                <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center mb-1">
                  <Ionicons name="videocam" size={24} color="#3b82f6" />
                </View>
                <Text className="text-xs text-gray-600">Video</Text>
              </TouchableOpacity>
              <TouchableOpacity className="items-center">
                <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center mb-1">
                  <MaterialIcons name="location-on" size={24} color="#ef4444" />
                </View>
                <Text className="text-xs text-gray-600">Location</Text>
              </TouchableOpacity>
              <TouchableOpacity className="items-center">
                <View className="w-12 h-12 bg-yellow-100 rounded-full items-center justify-center mb-1">
                  <Ionicons name="mic" size={24} color="#eab308" />
                </View>
                <Text className="text-xs text-gray-600">Voice</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Stickers Panel */}
        {showStickers && (
          <View className="absolute bottom-20 left-4 right-4 bg-white rounded-xl shadow-lg p-4 z-10">
            <Text className="text-sm font-medium text-gray-600 mb-3">Send a sticker</Text>
            <View className="flex-row flex-wrap justify-center gap-3">
              {stickers.map((sticker, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleSendSticker(sticker)}
                  className="w-12 h-12 items-center justify-center bg-gray-50 rounded-lg"
                >
                  <Text className="text-2xl">{sticker}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Input Area */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={90}
        >
          <View className="flex-row items-center px-4 py-2 bg-gray-50 border-t border-gray-200">
            <TouchableOpacity
              className="p-2"
              onPress={() => {
                setShowMediaOptions(!showMediaOptions);
                setShowStickers(false);
              }}
            >
              <Ionicons name="add-circle-outline" size={28} color="#666" />
            </TouchableOpacity>

            <View className="flex-1 bg-white rounded-full px-4 py-2 mx-2 border border-gray-200">
              <TextInput
                value={messageText}
                onChangeText={setMessageText}
                placeholder="Message..."
                className="text-base text-gray-800"
                placeholderTextColor="#999"
                multiline
                maxLength={500}
              />
            </View>

            <TouchableOpacity
              className="p-2"
              onPress={() => {
                setShowStickers(!showStickers);
                setShowMediaOptions(false);
              }}
            >
              <Text className="text-2xl">🐾</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`ml-2 p-3 rounded-full ${messageText.trim() ? 'bg-[#F59245]' : 'bg-gray-300'}`}
              onPress={handleSendMessage}
              disabled={!messageText.trim()}
            >
              <Ionicons
                name="send"
                size={18}
                color={messageText.trim() ? 'white' : '#666'}
              />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // Chat list view
  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="px-4 py-4 bg-white border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">Messages</Text>
        <Text className="text-sm text-gray-500 mt-1">Match with other pet owners</Text>
      </View>

      {/* Search */}
      <View className="px-4 py-2">
        <View className="flex-row items-center bg-gray-100 rounded-full px-4 py-2">
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            placeholder="Search conversations"
            className="flex-1 ml-2 text-base text-gray-700"
            placeholderTextColor="#999"
          />
        </View>
      </View>

      {/* Chat List */}
      <FlatList
        data={chats}
        renderItem={renderChatItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <Ionicons name="chatbubbles-outline" size={64} color="#ddd" />
            <Text className="text-gray-500 mt-4">No conversations yet</Text>
            <Text className="text-sm text-gray-400 mt-1">Match with pets to start chatting!</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}