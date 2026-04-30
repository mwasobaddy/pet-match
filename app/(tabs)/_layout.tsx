import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, View, Platform, Animated } from 'react-native';

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTabBar } from '@/hooks/use-tab-bar';

// Tab icon component with badge support
// For Explore tab, we always show it as active (orange background)
function TabIcon({ 
  name, 
  color, 
  focused, 
  badgeCount = 0,
  isCenter = false,
  isMore = false,
  isAlwaysActive = false
}: { 
  name: string; 
  color: string; 
  focused: boolean; 
  badgeCount?: number;
  isCenter?: boolean;
  isMore?: boolean;
  isAlwaysActive?: boolean;
}) {
  const iconSize = 26;
  // Always treat as focused if isAlwaysActive is true
  const isActive = isAlwaysActive || focused;
  
  if (isCenter) {
    return (
      <View style={styles.centerTabWrapper}>
        <View style={[styles.centerTabOuter, isActive && styles.centerTabOuterActive]}>
          <View style={[styles.centerTabInner, isActive && styles.centerTabInnerActive]}>
            <MaterialCommunityIcons 
              name={name as any} 
              size={iconSize} 
              color={isActive ? '#FFFFFF' : color} 
            />
          </View>
        </View>
      </View>
    );
  }

  if (isMore) {
    return (
      <View style={styles.moreTabWrapper}>
        <MaterialCommunityIcons 
          name="dots-horizontal" 
          size={26} 
          color={isActive ? '#e36222' : color} 
        />
      </View>
    );
  }

  return (
    <View style={styles.tabIconWrapper}>
      <MaterialCommunityIcons 
        name={name as any} 
        size={iconSize} 
        color={isActive ? '#e36222' : color} 
      />
      {badgeCount > 0 && !isAlwaysActive && (
        <View style={styles.badge}>
          <View style={styles.badgeDot} />
        </View>
      )}
    </View>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { animation } = useTabBar();

  return (
    <Animated.View 
      style={[
        styles.animatedContainer,
        {
          transform: [{ translateY: animation.translateY }],
          opacity: animation.opacity,
        }
      ]}
    >
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopWidth: 0,
          height: 85,
          paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          paddingTop: 10,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          position: 'relative',
          elevation: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
        },
        tabBarActiveTintColor: '#e36222',
        tabBarInactiveTintColor: colorScheme === 'dark' ? '#6e6865' : '#9CA3AF',
        tabBarButton: (props) => (
          <HapticTab 
            {...props} 
            style={[props.style, styles.tabButton]}
          />
        ),
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}>
      <Tabs.Screen
        name="who-likes"
        options={{
          title: 'Likes',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="heart" color={color} focused={focused} badgeCount={3} />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="chat" color={color} focused={focused} badgeCount={5} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="home" color={color} focused={focused} isCenter={true} isAlwaysActive={true} />
          ),
        }}
      />
      <Tabs.Screen
        name="posts"
        options={{
          title: 'Posts',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="account-group" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="dots-horizontal" color={color} focused={focused} isMore={true} />
          ),
        }}
      />
    </Tabs>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  animatedContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  tabButton: {
    paddingVertical: 4,
  },
  tabItem: {
    paddingTop: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  tabIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  centerTabWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -40,
  },
  centerTabOuter: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  centerTabOuterActive: {
    backgroundColor: '#e36222',
    shadowColor: '#e36222',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  centerTabInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTabInnerActive: {
    backgroundColor: '#e36222',
  },
  moreTabWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
  },
});