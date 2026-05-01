import { useAuthStore } from '@/store/auth.store';
import { supabase } from '@/lib/supabase';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useFocusEffect } from 'expo-router';
import React, { useState, useCallback } from 'react';
import { Alert, Image, Pressable, ScrollView, Switch, Text, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface UserProfile {
  first_name: string;
  last_name: string;
  email: string;
  avatar_url: string;
  bio: string;
  created_at: string;
}

interface MenuItemProps {
  icon: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  danger?: boolean;
}

function MenuItem({ icon, iconColor = '#F59245', title, subtitle, onPress, rightElement, danger }: MenuItemProps) {
  return (
    <Pressable 
      onPress={onPress}
      className="flex-row items-center py-4 px-4 bg-white border-b border-gray-100"
    >
      <View className={`w-10 h-10 rounded-full items-center justify-center ${danger ? 'bg-red-50' : 'bg-[#F59245]/10'}`}>
        <MaterialIcons name={icon as any} size={22} color={danger ? '#EF4444' : iconColor} />
      </View>
      <View className="flex-1 ml-3">
        <Text className={`text-base font-medium ${danger ? 'text-red-500' : 'text-gray-800'}`}>
          {title}
        </Text>
        {subtitle && <Text className="text-gray-500 text-sm mt-0.5">{subtitle}</Text>}
      </View>
      {rightElement || <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />}
    </Pressable>
  );
}

function MenuSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mb-6">
      <Text className="text-sm font-semibold text-gray-500 uppercase px-4 mb-2">
        {title}
      </Text>
      <View className="bg-white border border-gray-200 rounded-2xl mx-4 overflow-hidden">
        {children}
      </View>
    </View>
  );
}

export default function MoreScreen() {
  const user = useAuthStore((state) => state.user);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [notifications, setNotifications] = React.useState({
    matches: true,
    messages: true,
    superLikes: true,
    promotions: false,
  });
  
  const [privacy, setPrivacy] = React.useState({
    showOnlineStatus: true,
    showDistance: true,
    showLastActive: true,
  });

  useFocusEffect(
    useCallback(() => {
      const fetchProfile = async () => {
        if (!user) return;
        
        setLoading(true);
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (!error && data) {
          setProfile(data);
        }
        setLoading(false);
      };
      
      fetchProfile();
    }, [user])
  );

  const userName = profile?.first_name && profile?.last_name 
    ? `${profile.first_name} ${profile.last_name}` 
    : 'User';
  const userEmail = user?.email || 'No email';
  const userAvatar = profile?.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200';
  const joinedDate = profile?.created_at 
    ? new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'N/A';

  const handleClose = () => {
    router.back();
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await useAuthStore.getState().signOut();
            router.replace('/welcome');
          }
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Account Deleted', 'Your account has been deleted.');
            router.replace('/(auth)/signin');
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-6 pb-4 flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-gray-800">More</Text>
          <Pressable 
            onPress={handleClose}
            className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center"
          >
            <MaterialIcons name="close" size={24} color="#6B7280" />
          </Pressable>
        </View>

        {/* Profile Card */}
        <View className="mx-4 mb-6 bg-white p-4 rounded-2xl border border-gray-200">
          {loading ? (
            <View className="items-center py-4">
              <ActivityIndicator size="small" color="#F59245" />
            </View>
          ) : (
            <View className="flex-row items-center">
              <Image 
                source={{ uri: userAvatar }}
                className="w-16 h-16 rounded-full"
              />
              <View className="flex-1 ml-4">
                <Text className="text-lg font-bold text-gray-800">{userName}</Text>
                <Text className="text-gray-500">{userEmail}</Text>
                <View className="flex-row items-center mt-1">
                  <View className="bg-[#F59245]/10 px-2 py-0.5 rounded-full">
                    <Text className="text-[#F59245] text-xs font-medium">Free</Text>
                  </View>
                  <Text className="text-gray-400 text-xs ml-2">Joined {joinedDate}</Text>
                </View>
              </View>
              <Pressable 
                onPress={() => router.push('/profile/edit')}
                className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center"
              >
                <MaterialIcons name="edit" size={20} color="#6B7280" />
              </Pressable>
            </View>
          )}
        </View>

        {/* Extra Pages Section - Links to moved pages */}
        <MenuSection title="More Options">
          <MenuItem 
            icon="map" 
            title="Map" 
            subtitle="Find pet-friendly places"
            onPress={() => router.push('/extra/map')}
          />
          <MenuItem 
            icon="people" 
            title="Owner Profiles" 
            subtitle="Browse other pet owners"
            onPress={() => router.push('/extra/owner-profile')}
          />
        </MenuSection>

        {/* Account Section */}
        <MenuSection title="Account">
          <MenuItem 
            icon="person" 
            title="Edit Profile" 
            subtitle="Change name, photo, bio"
            onPress={() => router.push('/profile/edit')}
          />
          <MenuItem 
            icon="pets" 
            title="My Pets" 
            subtitle="Manage your pet profiles"
            onPress={() => router.push('/profile/pets')}
          />
          <MenuItem 
            icon="vpn-key" 
            title="Change Password" 
            onPress={() => router.push('/profile/reset-password')}
          />
          <MenuItem 
            icon="email" 
            title="Email" 
            subtitle={userEmail}
            onPress={() => router.push('/profile/change-email')}
          />
          <MenuItem 
            icon="phone" 
            title="Phone Number" 
            subtitle="+1 234 567 8900"
            onPress={() => router.push('/profile/change-phone')}
          />
        </MenuSection>

        {/* Discover Section */}
        <MenuSection title="Discover">
          <MenuItem 
            icon="explore" 
            title="Explore" 
            subtitle="Discover new pets nearby"
            onPress={() => router.push('/(tabs)/explore')}
          />
          <MenuItem 
            icon="tune" 
            title="Preferences" 
            subtitle="Customize your matching"
            onPress={() => router.push('/preferences')}
          />
        </MenuSection>

        {/* Privacy Section */}
        <MenuSection title="Privacy">
          <View className="flex-row items-center justify-between py-4 px-4 bg-white border-b border-gray-100">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full items-center justify-center bg-[#F59245]/10">
                <MaterialIcons name="visibility" size={22} color="#F59245" />
              </View>
              <View className="ml-3">
                <Text className="text-base font-medium text-gray-800">Show Online Status</Text>
              </View>
            </View>
            <Switch
              value={privacy.showOnlineStatus}
              onValueChange={(val) => setPrivacy(p => ({ ...p, showOnlineStatus: val }))}
              trackColor={{ false: '#E5E7EB', true: '#F59245' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View className="flex-row items-center justify-between py-4 px-4 bg-white border-b border-gray-100">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full items-center justify-center bg-[#F59245]/10">
                <MaterialIcons name="location-on" size={22} color="#F59245" />
              </View>
              <View className="ml-3">
                <Text className="text-base font-medium text-gray-800">Show Distance</Text>
              </View>
            </View>
            <Switch
              value={privacy.showDistance}
              onValueChange={(val) => setPrivacy(p => ({ ...p, showDistance: val }))}
              trackColor={{ false: '#E5E7EB', true: '#F59245' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View className="flex-row items-center justify-between py-4 px-4 bg-white">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full items-center justify-center bg-[#F59245]/10">
                <MaterialIcons name="access-time" size={22} color="#F59245" />
              </View>
              <View className="ml-3">
                <Text className="text-base font-medium text-gray-800">Show Last Active</Text>
              </View>
            </View>
            <Switch
              value={privacy.showLastActive}
              onValueChange={(val) => setPrivacy(p => ({ ...p, showLastActive: val }))}
              trackColor={{ false: '#E5E7EB', true: '#F59245' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </MenuSection>

        {/* Notifications Section */}
        <MenuSection title="Notifications">
          <View className="flex-row items-center justify-between py-4 px-4 bg-white border-b border-gray-100">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full items-center justify-center bg-[#F59245]/10">
                <MaterialIcons name="favorite" size={22} color="#F59245" />
              </View>
              <View className="ml-3">
                <Text className="text-base font-medium text-gray-800">New Matches</Text>
              </View>
            </View>
            <Switch
              value={notifications.matches}
              onValueChange={(val) => setNotifications(n => ({ ...n, matches: val }))}
              trackColor={{ false: '#E5E7EB', true: '#F59245' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View className="flex-row items-center justify-between py-4 px-4 bg-white border-b border-gray-100">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full items-center justify-center bg-[#F59245]/10">
                <MaterialIcons name="chat-bubble" size={22} color="#F59245" />
              </View>
              <View className="ml-3">
                <Text className="text-base font-medium text-gray-800">Messages</Text>
              </View>
            </View>
            <Switch
              value={notifications.messages}
              onValueChange={(val) => setNotifications(n => ({ ...n, messages: val }))}
              trackColor={{ false: '#E5E7EB', true: '#F59245' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View className="flex-row items-center justify-between py-4 px-4 bg-white border-b border-gray-100">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full items-center justify-center bg-[#F59245]/10">
                <MaterialIcons name="star" size={22} color="#F59245" />
              </View>
              <View className="ml-3">
                <Text className="text-base font-medium text-gray-800">Super Likes</Text>
              </View>
            </View>
            <Switch
              value={notifications.superLikes}
              onValueChange={(val) => setNotifications(n => ({ ...n, superLikes: val }))}
              trackColor={{ false: '#E5E7EB', true: '#F59245' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View className="flex-row items-center justify-between py-4 px-4 bg-white">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full items-center justify-center bg-[#F59245]/10">
                <MaterialIcons name="campaign" size={22} color="#F59245" />
              </View>
              <View className="ml-3">
                <Text className="text-base font-medium text-gray-800">Promotions</Text>
              </View>
            </View>
            <Switch
              value={notifications.promotions}
              onValueChange={(val) => setNotifications(n => ({ ...n, promotions: val }))}
              trackColor={{ false: '#E5E7EB', true: '#F59245' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </MenuSection>

        {/* Premium Section */}
        <MenuSection title="Premium">
          <MenuItem 
            icon="star" 
            title="Upgrade to Premium" 
            subtitle="Get unlimited likes & more"
            onPress={() => router.push('/subscription')}
            iconColor="#FFD700"
          />
          <MenuItem 
            icon="monetization-on" 
            title="Buy Credits" 
            subtitle="Get more Super Likes"
            onPress={() => router.push('/credits')}
          />
        </MenuSection>

        {/* Support Section */}
        <MenuSection title="Support">
          <MenuItem 
            icon="help" 
            title="Help Center" 
            onPress={() => router.push('/help')}
          />
          <MenuItem 
            icon="description" 
            title="Terms of Service" 
            onPress={() => router.push('/(terms&conditions)/terms')}
          />
          <MenuItem 
            icon="privacy-tip" 
            title="Privacy Policy" 
            onPress={() => router.push('/(terms&conditions)/privacy')}
          />
        </MenuSection>

        {/* Logout & Delete */}
        <View className="px-4 mb-6">
          <Pressable 
            onPress={handleLogout}
            className="py-3 border border-red-500 rounded-lg items-center mb-3"
          >
            <Text className="text-red-500 font-semibold">Log Out</Text>
          </Pressable>
          <Pressable 
            onPress={handleDeleteAccount}
            className="py-3 border border-red-200 rounded-lg items-center"
          >
            <Text className="text-red-400 font-semibold text-sm">Delete Account</Text>
          </Pressable>
        </View>

        <View className="h-10" />
      </ScrollView>
    </SafeAreaView>
  );
}