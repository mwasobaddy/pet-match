import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: screenWidth } = Dimensions.get('window');

// Types
interface MediaItem {
  uri: string;
  type: 'image' | 'video';
  duration?: number;
}

// Pet categories
const petCategories = [
  { id: 'dog', label: 'Dog', icon: '🐕' },
  { id: 'cat', label: 'Cat', icon: '🐈' },
  { id: 'bird', label: 'Bird', icon: '🦜' },
  { id: 'fish', label: 'Fish', icon: '🐠' },
  { id: 'rabbit', label: 'Rabbit', icon: '🐰' },
  { id: 'hamster', label: 'Hamster', icon: '🐹' },
  { id: 'other', label: 'Other', icon: '🐾' },
];

// Content tags
const contentTags = [
  { id: 'knowledge', label: 'Pet Knowledge', color: '#3b82f6' },
  { id: 'behavior', label: 'Behavior Analysis', color: '#8b5cf6' },
  { id: 'care', label: 'Care Guide', color: '#10b981' },
  { id: 'funny', label: 'Funny Moment', color: '#f59e0b' },
  { id: 'cute', label: 'Too Cute', color: '#ec4899' },
  { id: 'training', label: 'Training Tips', color: '#06b6d4' },
  { id: 'health', label: 'Health & Wellness', color: '#ef4444' },
  { id: 'products', label: 'Products Review', color: '#6366f1' },
];

// Restricted keywords (demo)
const restrictedKeywords = [
  'http', 'www', '.com', '.net', '.org',
  'buy now', 'click here', 'free money',
  'spam', 'scam', 'Nigeria', 'Kenya',
];

// Popular hashtag suggestions
const hashtagSuggestions = [
  '#PetLife', '#DogLove', '#CatLife', '#Petagram',
  '#FurBaby', '#PetMom', '#PetDad', '#PetLover',
  '#Pawsome', '#FluffyFriday', '#CutePets',
  '#PetPhotography', '#AnimalLovers', '#PetSoCute',
];

interface ContentCreationProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (post: {
    text: string;
    hashtags: string[];
    location: string;
    petCategory: string;
    tags: string[];
    media: MediaItem[];
    isPrivate: boolean;
  }) => void;
}

export default function ContentCreation({
  visible,
  onClose,
  onSubmit,
}: ContentCreationProps) {
  const [text, setText] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [hashtagInput, setHashtagInput] = useState('');
  const [location, setLocation] = useState('');
  const [petCategory, setPetCategory] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [isPrivate, setIsPrivate] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showHashtagSuggestions, setShowHashtagSuggestions] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setMedia([...media, { uri: result.assets[0].uri, type: 'image' }]);
    }
  };

  const pickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: 0.8,
      videoMaxDuration: 60, // 60 seconds max for demo
    });

    if (!result.canceled && result.assets[0]) {
      // Check file size (demo - in production would check actual file size)
      if (result.assets[0].fileSize && result.assets[0].fileSize > 15 * 1024 * 1024) {
        Alert.alert('File Too Large', 'Video must be less than 15MB');
        return;
      }
      setMedia([
        ...media,
        {
          uri: result.assets[0].uri,
          type: 'video',
          duration: result.assets[0].duration,
        },
      ]);
    }
  };

  const removeMedia = (index: number) => {
    setMedia(media.filter((_, i) => i !== index));
  };

  const toggleHashtag = (tag: string) => {
    if (hashtags.includes(tag)) {
      setHashtags(hashtags.filter((h) => h !== tag));
    } else if (hashtags.length < 10) {
      setHashtags([...hashtags, tag]);
    } else {
      Alert.alert('Limit Reached', 'Maximum 10 hashtags allowed');
    }
  };

  const addCustomHashtag = () => {
    if (!hashtagInput.trim()) return;
    
    const formattedTag = hashtagInput.startsWith('#')
      ? hashtagInput
      : `#${hashtagInput}`;
    
    // Check for restricted keywords
    const containsRestricted = restrictedKeywords.some(
      (keyword) => formattedTag.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (containsRestricted) {
      Alert.alert('Restricted', 'This hashtag contains restricted content');
      return;
    }
    
    if (!hashtags.includes(formattedTag) && hashtags.length < 10) {
      setHashtags([...hashtags, formattedTag]);
    }
    
    setHashtagInput('');
    setShowHashtagSuggestions(false);
  };

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter((t) => t !== tagId));
    } else if (selectedTags.length < 5) {
      setSelectedTags([...selectedTags, tagId]);
    } else {
      Alert.alert('Limit Reached', 'Maximum 5 content tags allowed');
    }
  };

  const handleSubmit = () => {
    // Validation
    if (!text.trim() && media.length === 0) {
      Alert.alert('Missing Content', 'Please add some text or media to your post');
      return;
    }

    if (!petCategory) {
      Alert.alert('Missing Category', 'Please select a pet category');
      return;
    }

    // Content moderation check
    const containsRestricted = restrictedKeywords.some(
      (keyword) => text.toLowerCase().includes(keyword.toLowerCase())
    );

    if (containsRestricted) {
      Alert.alert(
        'Content Not Allowed',
        'Your post contains restricted content. Please review and try again.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Submit
    onSubmit({
      text: text.trim(),
      hashtags,
      location,
      petCategory,
      tags: selectedTags,
      media,
      isPrivate,
    });

    // Reset form
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setText('');
    setHashtags([]);
    setHashtagInput('');
    setLocation('');
    setPetCategory('');
    setSelectedTags([]);
    setMedia([]);
    setIsPrivate(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
      <SafeAreaView className="flex-1 bg-white">
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
          <TouchableOpacity onPress={handleClose}>
            <Text className="text-gray-600 text-base">Cancel</Text>
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">Create Post</Text>
          <TouchableOpacity
            onPress={handleSubmit}
            className="bg-[#F59245] px-4 py-1.5 rounded-full"
          >
            <Text className="text-white font-medium">Post</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Media Section */}
          <View className="px-4 py-3 border-b border-gray-100">
            <Text className="text-sm font-medium text-gray-600 mb-2">Media</Text>
            
            {media.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                {media.map((item, index) => (
                  <View key={index} className="relative mr-2">
                    {item.type === 'image' ? (
                      <Image
                        source={{ uri: item.uri }}
                        className="w-24 h-24 rounded-lg"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="w-24 h-24 rounded-lg bg-gray-200 items-center justify-center">
                        <Ionicons name="videocam" size={32} color="#666" />
                        {item.duration && (
                          <Text className="text-xs text-gray-600 mt-1">
                            {Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')}
                          </Text>
                        )}
                      </View>
                    )}
                    <TouchableOpacity
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full items-center justify-center"
                      onPress={() => removeMedia(index)}
                    >
                      <Ionicons name="close" size={14} color="white" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            )}

            <View className="flex-row">
              <TouchableOpacity
                className="flex-1 flex-row items-center justify-center py-3 bg-gray-100 rounded-lg mr-2"
                onPress={pickImage}
              >
                <Ionicons name="image-outline" size={20} color="#666" />
                <Text className="ml-2 text-gray-600">Add Image</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 flex-row items-center justify-center py-3 bg-gray-100 rounded-lg"
                onPress={pickVideo}
              >
                <Ionicons name="videocam-outline" size={20} color="#666" />
                <Text className="ml-2 text-gray-600">Add Video</Text>
              </TouchableOpacity>
            </View>
            <Text className="text-xs text-gray-400 mt-2">
              Max video size: 15MB • Up to 100 videos per user
            </Text>
          </View>

          {/* Text Content */}
          <View className="px-4 py-3 border-b border-gray-100">
            <Text className="text-sm font-medium text-gray-600 mb-2">What's on your mind?</Text>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Share something about your pet..."
              multiline
              numberOfLines={4}
              className="text-base text-gray-800 min-h-[100px] text-left"
              placeholderTextColor="#999"
              textAlignVertical="top"
            />
            <Text className="text-xs text-gray-400 mt-2 text-right">
              {text.length}/500
            </Text>
          </View>

          {/* Pet Category */}
          <View className="px-4 py-3 border-b border-gray-100">
            <Text className="text-sm font-medium text-gray-600 mb-2">Pet Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {petCategories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  className={`px-4 py-2 rounded-full mr-2 flex-row items-center ${
                    petCategory === category.id ? 'bg-[#F59245]' : 'bg-gray-100'
                  }`}
                  onPress={() => setPetCategory(category.id)}
                >
                  <Text className="text-lg mr-1">{category.icon}</Text>
                  <Text
                    className={`text-sm font-medium ${
                      petCategory === category.id ? 'text-white' : 'text-gray-600'
                    }`}
                  >
                    {category.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Content Tags */}
          <View className="px-4 py-3 border-b border-gray-100">
            <Text className="text-sm font-medium text-gray-600 mb-2">
              Content Tags ({selectedTags.length}/5)
            </Text>
            <View className="flex-row flex-wrap">
              {contentTags.map((tag) => (
                <TouchableOpacity
                  key={tag.id}
                  className={`px-3 py-1.5 rounded-full mr-2 mb-2 ${
                    selectedTags.includes(tag.id)
                      ? 'bg-[#F59245]'
                      : 'bg-gray-100'
                  }`}
                  onPress={() => toggleTag(tag.id)}
                >
                  <Text
                    className={`text-xs font-medium ${
                      selectedTags.includes(tag.id) ? 'text-white' : 'text-gray-600'
                    }`}
                  >
                    {tag.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Hashtags */}
          <View className="px-4 py-3 border-b border-gray-100">
            <Text className="text-sm font-medium text-gray-600 mb-2">
              Hashtags ({hashtags.length}/10)
            </Text>
            
            {/* Selected hashtags */}
            {hashtags.length > 0 && (
              <View className="flex-row flex-wrap mb-3">
                {hashtags.map((tag) => (
                  <View
                    key={tag}
                    className="flex-row items-center bg-[#F59245]/10 px-2 py-1 rounded-full mr-2 mb-2"
                  >
                    <Text className="text-[#F59245] text-sm">{tag}</Text>
                    <TouchableOpacity
                      className="ml-1"
                      onPress={() => toggleHashtag(tag)}
                    >
                      <Ionicons name="close-circle" size={16} color="#F59245" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Hashtag input */}
            <View className="flex-row items-center">
              <TextInput
                value={hashtagInput}
                onChangeText={(text) => {
                  setHashtagInput(text);
                  setShowHashtagSuggestions(text.length > 0);
                }}
                placeholder="Add hashtag..."
                className="flex-1 bg-gray-100 rounded-lg px-3 py-2 text-gray-800"
                placeholderTextColor="#999"
                onSubmitEditing={addCustomHashtag}
                returnKeyType="done"
              />
              <TouchableOpacity
                className="ml-2 p-2 bg-[#F59245] rounded-lg"
                onPress={addCustomHashtag}
              >
                <Ionicons name="add" size={20} color="white" />
              </TouchableOpacity>
            </View>

            {/* Suggestions */}
            <TouchableOpacity
              className="mt-3 flex-row items-center"
              onPress={() => setShowHashtagSuggestions(!showHashtagSuggestions)}
            >
              <Ionicons
                name={showHashtagSuggestions ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#666"
              />
              <Text className="text-sm text-gray-600 ml-1">Suggested hashtags</Text>
            </TouchableOpacity>

            {showHashtagSuggestions && (
              <View className="flex-row flex-wrap mt-2">
                {hashtagSuggestions
                  .filter((tag) => !hashtags.includes(tag))
                  .map((tag) => (
                    <TouchableOpacity
                      key={tag}
                      className="px-2 py-1 bg-gray-50 rounded mr-2 mb-2"
                      onPress={() => {
                        if (hashtags.length < 10) {
                          setHashtags([...hashtags, tag]);
                        }
                      }}
                    >
                      <Text className="text-xs text-gray-500">{tag}</Text>
                    </TouchableOpacity>
                  ))}
              </View>
            )}
          </View>

          {/* Location */}
          <View className="px-4 py-3 border-b border-gray-100">
            <Text className="text-sm font-medium text-gray-600 mb-2">Location (Optional)</Text>
            <TouchableOpacity
              className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2"
              onPress={() => setShowLocationModal(true)}
            >
              <Ionicons name="location-sharp" size={20} color="#F59245" />
              <Text
                className={`ml-2 flex-1 ${location ? 'text-gray-800' : 'text-gray-400'}`}
              >
                {location || 'Add location...'}
              </Text>
              {location && (
                <TouchableOpacity onPress={() => setLocation('')}>
                  <Ionicons name="close-circle" size={20} color="#999" />
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          </View>

          {/* Privacy Settings */}
          <View className="px-4 py-3">
            <Text className="text-sm font-medium text-gray-600 mb-2">Privacy</Text>
            <View className="flex-row items-center justify-between bg-gray-100 rounded-lg px-4 py-3">
              <View className="flex-row items-center">
                <Ionicons
                  name={isPrivate ? 'lock-closed' : 'globe'}
                  size={20}
                  color={isPrivate ? '#666' : '#3b82f6'}
                />
                <View className="ml-3">
                  <Text className="text-gray-900 font-medium">
                    {isPrivate ? 'Private' : 'Public'}
                  </Text>
                  <Text className="text-xs text-gray-500">
                    {isPrivate
                      ? 'Only you can see this post'
                      : 'Everyone can see this post'}
                  </Text>
                </View>
              </View>
              <Switch
                value={isPrivate}
                onValueChange={setIsPrivate}
                trackColor={{ false: '#3b82f6', true: '#9ca3af' }}
                thumbColor="white"
              />
            </View>
            <Text className="text-xs text-gray-400 mt-2">
              Privacy settings are enforced at the server level
            </Text>
          </View>

          <View className="h-10" />
        </ScrollView>

        {/* Location Modal (Simple placeholder) */}
        <Modal
          visible={showLocationModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowLocationModal(false)}
        >
          <TouchableOpacity
            className="flex-1 bg-black/50 justify-end"
            activeOpacity={1}
            onPress={() => setShowLocationModal(false)}
          >
            <View className="bg-white rounded-t-3xl p-6">
              <Text className="text-lg font-semibold text-gray-900 mb-4">Add Location</Text>
              <TextInput
                value={location}
                onChangeText={setLocation}
                placeholder="Search for a place..."
                className="bg-gray-100 rounded-lg px-4 py-3 text-gray-800 mb-4"
                placeholderTextColor="#999"
              />
              <TouchableOpacity
                className="bg-[#F59245] py-3 rounded-lg items-center"
                onPress={() => setShowLocationModal(false)}
              >
                <Text className="text-white font-medium">Done</Text>
              </TouchableOpacity>
              <Text className="text-xs text-gray-400 text-center mt-4">
                Location feature requires map integration
              </Text>
            </View>
          </TouchableOpacity>
        </Modal>
    </Modal>
      </SafeAreaView>
  );
}

// Standalone export for direct navigation
export { ContentCreation };
