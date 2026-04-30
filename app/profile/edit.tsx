import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function EditProfileScreen() {
  const [firstName, setFirstName] = useState('John');
  const [lastName, setLastName] = useState('Doe');
  const [bio, setBio] = useState('Pet lover from San Francisco');
  const [avatar, setAvatar] = useState('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200');

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    Alert.alert('Success', 'Profile updated successfully!');
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">Edit Profile</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text className="text-[#F59245] font-semibold">Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View className="items-center py-8">
          <TouchableOpacity onPress={pickImage}>
            <Image
              source={{ uri: avatar }}
              className="w-24 h-24 rounded-full border-4 border-[#F59245]"
            />
            <View className="absolute bottom-0 right-0 bg-[#F59245] p-2 rounded-full">
              <Ionicons name="camera" size={16} color="white" />
            </View>
          </TouchableOpacity>
          <TouchableOpacity className="mt-2" onPress={pickImage}>
            <Text className="text-[#F59245] font-medium">Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View className="px-4 space-y-4">
          {/* First Name */}
          <View>
            <Text className="text-sm font-medium text-gray-600 mb-1">First Name</Text>
            <TextInput
              className="bg-gray-100 rounded-lg px-4 py-3 text-gray-800"
              value={firstName}
              onChangeText={setFirstName}
              placeholder="First name"
              placeholderTextColor="#999"
            />
          </View>

          {/* Last Name */}
          <View>
            <Text className="text-sm font-medium text-gray-600 mb-1">Last Name</Text>
            <TextInput
              className="bg-gray-100 rounded-lg px-4 py-3 text-gray-800"
              value={lastName}
              onChangeText={setLastName}
              placeholder="Last name"
              placeholderTextColor="#999"
            />
          </View>

          {/* Bio */}
          <View>
            <Text className="text-sm font-medium text-gray-600 mb-1">Bio</Text>
            <TextInput
              className="bg-gray-100 rounded-lg px-4 py-3 text-gray-800 h-24 text-top"
              value={bio}
              onChangeText={setBio}
              placeholder="Tell us about yourself..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
            />
            <Text className="text-xs text-gray-400 mt-1 text-right">{bio.length}/150</Text>
          </View>

          {/* Location */}
          <View>
            <Text className="text-sm font-medium text-gray-600 mb-1">Location</Text>
            <View className="bg-gray-100 rounded-lg px-4 py-3 flex-row items-center">
              <Ionicons name="location" size={20} color="#999" />
              <Text className="ml-2 text-gray-700">San Francisco, CA</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}