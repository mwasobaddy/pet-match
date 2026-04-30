# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

// Tab icon component with badge support
function TabIcon({
name,
color,
focused,
badgeCount = 0,
isCenter = false,
isMore = false
}: {
name: string;
color: string;
focused: boolean;
badgeCount?: number;
isCenter?: boolean;
isMore?: boolean;
}) {
const iconSize = 26;

if (isCenter) {
return (
<View style={styles.centerTabWrapper}>
<View style={[styles.centerTabOuter, focused && styles.centerTabOuterActive]}>
<View style={[styles.centerTabInner, focused && styles.centerTabInnerActive]}>
<MaterialCommunityIcons
name={name as any}
size={iconSize}
color={focused ? '#FFFFFF' : color}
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
color={focused ? '#e36222' : color}
/>
</View>
);
}

return (
<View style={styles.tabIconWrapper}>
<MaterialCommunityIcons
name={name as any}
size={iconSize}
color={focused ? '#e36222' : color}
/>
{badgeCount > 0 && (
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

return (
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
          position: 'absolute',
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
            <TabIcon name="home" color={color} focused={focused} isCenter={true} />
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
);
}

const styles = StyleSheet.create({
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
