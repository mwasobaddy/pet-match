import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

type IconName = ComponentProps<typeof IconSymbol>['name'];

interface CustomTabIconProps {
  name: IconName;
  color: string;
  focused: boolean;
}

export function CustomTabIcon({ name, color, focused }: CustomTabIconProps) {
  return (
    <View style={styles.container}>
      {focused && (
        <View style={styles.activeBackground}>
          <View style={styles.activeBackgroundInner} />
        </View>
      )}
      <IconSymbol 
        size={28} 
        name={name} 
        color={focused ? '#1a1a1a' : color} 
        style={styles.icon}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    height: 70,
    marginTop: -35, // Increased from -25 to elevate more
  },
  activeBackground: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#e36222', // Orange color
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#e36222',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  activeBackgroundInner: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: '#e36222',
  },
  icon: {
    zIndex: 10,
  },
});