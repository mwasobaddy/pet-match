import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '@/store/auth.store';
import { supabase } from '@/lib/supabase';

interface UserProfile {
  first_name: string;
  last_name: string;
  bio: string;
  avatar_url: string;
  phone: string;
}

export default function EditProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200');
  const [phone, setPhone] = useState('');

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

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (!error && data) {
        setFirstName(data.first_name || '');
        setLastName(data.last_name || '');
        setBio(data.bio || '');
        setAvatar(data.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200');
        setPhone(data.phone || 'No phone added');
      }
      setLoading(false);
    };
    
    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: firstName,
          last_name: lastName,
          bio: bio,
          avatar_url: avatar,
        })
        .eq('id', user.id);

      if (error) {
        Alert.alert('Error', 'Failed to update profile. Please try again.');
      } else {
        Alert.alert('Success', 'Profile updated successfully!');
        router.back();
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator size="small" color="#F59245" />
          ) : (
            <Text className="text-[#F59245] font-semibold">Save</Text>
          )}
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#F59245" />
        </View>
      ) : (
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
                onChangeText={(text) => setBio(text.slice(0, 150))}
                placeholder="Tell us about yourself..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
              />
              <Text className="text-xs text-gray-400 mt-1 text-right">{bio.length}/150</Text>
            </View>

            {/* Phone */}
            <View>
              <Text className="text-sm font-medium text-gray-600 mb-1">Phone</Text>
              <View className="bg-gray-100 rounded-lg px-4 py-3 flex-row items-center">
                <Ionicons name="call" size={20} color="#999" />
                <Text className="ml-2 text-gray-700">{phone}</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}