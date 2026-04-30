import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { Animated, Platform } from 'react-native';

interface TabBarContextType {
  isVisible: boolean;
  setIsVisible: (visible: boolean) => void;
  animation: {
    translateY: Animated.Value;
    opacity: Animated.Value;
  };
  hideTabBar: () => void;
  showTabBar: () => void;
}

const TabBarContext = createContext<TabBarContextType | undefined>(undefined);

export function TabBarProvider({ children }: { children: React.ReactNode }) {
  const [isVisible, setIsVisible] = useState(true);
  
  // Shared animated values for smooth transitions
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const hideTabBar = () => {
    setIsVisible(false);
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const showTabBar = () => {
    setIsVisible(true);
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <TabBarContext.Provider value={{ 
      isVisible, 
      setIsVisible,
      animation: { translateY, opacity },
      hideTabBar,
      showTabBar
    }}>
      {children}
    </TabBarContext.Provider>
  );
}

export function useTabBar() {
  const context = useContext(TabBarContext);
  if (!context) {
    // Return default values if not in provider
    return {
      isVisible: true,
      setIsVisible: () => {},
      animation: {
        translateY: new Animated.Value(0),
        opacity: new Animated.Value(1),
      },
      hideTabBar: () => {},
      showTabBar: () => {},
    };
  }
  return context;
}