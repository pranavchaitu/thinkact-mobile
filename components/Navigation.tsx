import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TabBarProps {
  activeTab: string;
  onTabPress: (tab: string) => void;
}

const TabBar: React.FC<TabBarProps> = ({ activeTab, onTabPress }) => {
  const tabs = [
    { id: 'content', label: 'Content', icon: 'library-outline' as const },
    { id: 'profile', label: 'Profile', icon: 'person-outline' as const },
    { id: 'chat', label: 'Chat', icon: 'chatbubble-outline' as const },
    { id: 'settings', label: 'Settings', icon: 'settings-outline' as const },
  ];

  return (
    <View className="flex-row bg-white border-t border-gray-200 pb-safe">
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.id}
          onPress={() => onTabPress(tab.id)}
          className="flex-1 items-center py-3"
        >
          <Ionicons
            name={tab.icon}
            size={24}
            color={activeTab === tab.id ? '#2563eb' : '#6b7280'}
          />
          <Text
            className={`text-xs mt-1 ${
              activeTab === tab.id ? 'text-primary-600 font-medium' : 'text-gray-500'
            }`}
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default TabBar;