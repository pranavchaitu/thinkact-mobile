import React, { useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import ContentLibraryScreen from './components/ContentLibraryScreen';
import ProfileScreen from './components/ProfileScreen';
import ChatScreen from './components/ChatScreen';
import SettingsScreen from './components/SettingsScreen';
import TabBar from './components/Navigation';
import SplashScreen from './components/SplashScreen';
import { AuthProvider, useAuth } from './components/AuthProvider';
import { ThemeProvider } from './components/ThemeProvider';
import { LoginScreen } from './components/LoginScreen';

import './global.css';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('content');
  const [chatQuery, setChatQuery] = useState('');
  const [showSplash, setShowSplash] = useState(true);

  const handleNavigateToChat = (query: string) => {
    setChatQuery(query);
    setActiveTab('chat');
  };

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  // if (!isAuthenticated) {
  //   return <LoginScreen />;
  // }

  const renderScreen = () => {
    switch (activeTab) {
      case 'content':
        return <ContentLibraryScreen onNavigateToChat={handleNavigateToChat} />;
      case 'profile':
        return <ProfileScreen />;
      case 'chat':
        return <ChatScreen initialQuery={chatQuery} onQueryProcessed={() => setChatQuery('')} />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <ContentLibraryScreen onNavigateToChat={handleNavigateToChat} />;
    }
  };

  return (
    <View className="flex-1">
      {renderScreen()}
      <TabBar activeTab={activeTab} onTabPress={setActiveTab} />
      <StatusBar style="auto" />
    </View>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
