import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, Dimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const { width } = Dimensions.get('window');
  const logoSize = Math.min(width * 0.5, 200);

  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 3000); // Show splash for 3 seconds

    return () => clearTimeout(timer);
  }, [onFinish]);

  // Simple ThinkAct logo placeholder - you can replace with actual SVG content
  const logoSvg = `
    <svg width="200" height="80" viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="80" fill="#2563eb" rx="8"/>
      <text x="100" y="50" text-anchor="middle" fill="white" font-size="24" font-weight="bold">ThinkAct</text>
    </svg>
  `;

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <View className="items-center">
        {/* Logo */}
        <View className="mb-8">
          <SvgXml xml={logoSvg} width={logoSize} height={logoSize * 0.4} />
        </View>
        
        {/* App Name */}
        <Text className="text-3xl font-bold text-gray-900 mb-4">
          ThinkAct
        </Text>
        
        <Text className="text-lg text-gray-600 mb-12 text-center px-8">
          Content Library & AI Assistant
        </Text>
        
        {/* Loading Indicator */}
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    </View>
  );
};

export default SplashScreen;