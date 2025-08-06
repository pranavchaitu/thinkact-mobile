import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useFontSizes, colors } from './ThemeProvider';

const SettingsScreen: React.FC = () => {
  const { isDarkMode, themeMode, fontSize, setThemeMode, setFontSize } = useTheme();
  const theme = isDarkMode ? colors.dark : colors.light;
  const currentFontSizes = useFontSizes();
  
  const [settings, setSettings] = useState({
    // Notification settings
    pushNotifications: true,
    
    // Data settings - removed autoSync, wifiOnly, cacheSize
  });

  const SettingSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={{ marginTop: 24 }}>
      <Text style={{ fontSize: currentFontSizes.lg, fontWeight: '600', color: theme.text, marginBottom: 12, paddingHorizontal: 16 }}>{title}</Text>
      <View style={{ backgroundColor: theme.surface, borderRadius: 8, marginHorizontal: 16, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
        {children}
      </View>
    </View>
  );

  const SettingRow = ({ 
    title, 
    subtitle, 
    onPress, 
    showChevron = true, 
    isToggle = false, 
    toggleValue, 
    onToggle,
    showValue,
    icon,
  }: {
    title: string;
    subtitle?: string;
    onPress?: () => void;
    showChevron?: boolean;
    isToggle?: boolean;
    toggleValue?: boolean;
    onToggle?: (value: boolean) => void;
    showValue?: string;
    icon?: string;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{ 
        paddingHorizontal: 16, 
        paddingVertical: 16, 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        borderBottomWidth: 1, 
        borderBottomColor: theme.border 
      }}
      disabled={isToggle}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
        {icon && (
          <Ionicons name={icon as any} size={currentFontSizes.lg} color={theme.textSecondary} style={{ marginRight: 12 }} />
        )}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: currentFontSizes.base, fontWeight: '500', color: theme.text }}>{title}</Text>
          {subtitle && <Text style={{ fontSize: currentFontSizes.sm, color: theme.textSecondary, marginTop: 4 }}>{subtitle}</Text>}
        </View>
      </View>
      
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {showValue && (
          <Text style={{ fontSize: currentFontSizes.sm, color: theme.textSecondary, marginRight: 8 }}>{showValue}</Text>
        )}
        {isToggle ? (
          <TouchableOpacity
            onPress={() => onToggle?.(!toggleValue)}
            style={{
              width: 48,
              height: 24,
              borderRadius: 12,
              padding: 4,
              backgroundColor: toggleValue ? theme.primary : theme.border
            }}
          >
            <View
              style={{
                width: 16,
                height: 16,
                backgroundColor: 'white',
                borderRadius: 8,
                transform: [{ translateX: toggleValue ? 24 : 0 }]
              }}
            />
          </TouchableOpacity>
        ) : showChevron && (
          <Ionicons name="chevron-forward" size={currentFontSizes.lg} color={theme.textSecondary} />
        )}
      </View>
    </TouchableOpacity>
  );

  const handleFontSizeChange = () => {
    Alert.alert(
      'Font Size',
      'Choose your preferred font size',
      [
        { text: 'Small', onPress: () => setFontSize('small') },
        { text: 'Medium', onPress: () => setFontSize('medium') },
        { text: 'Large', onPress: () => setFontSize('large') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleThemeChange = () => {
    Alert.alert(
      'Theme',
      'Choose your preferred theme',
      [
        { text: 'Light', onPress: () => setThemeMode('light') },
        { text: 'Dark', onPress: () => setThemeMode('dark') },
        { text: 'System', onPress: () => setThemeMode('system') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will remove all cached content and free up storage space. You can always download content again.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear Cache', 
          style: 'destructive',
          onPress: () => Alert.alert('Success', 'Cache cleared successfully!')
        },
      ]
    );
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'This will reset all settings to their default values. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: () => {
            setThemeMode('system');
            setFontSize('medium');
            setSettings({
              pushNotifications: true,
            });
            Alert.alert('Success', 'Settings have been reset to defaults.');
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      
      {/* Header */}
      <View style={{ backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border, paddingHorizontal: 16, paddingVertical: 16 }}>
        <Text style={{ fontSize: currentFontSizes['2xl'], fontWeight: 'bold', color: theme.text }}>Settings</Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Display Settings */}
        <SettingSection title="Display">
          <SettingRow
            title="Theme"
            subtitle="Choose your preferred theme"
            icon="color-palette-outline"
            showValue={themeMode}
            onPress={handleThemeChange}
          />
          <SettingRow
            title="Font Size"
            subtitle="Adjust text size for better readability"
            icon="text-outline"
            showValue={fontSize}
            onPress={handleFontSizeChange}
          />
        </SettingSection>

        {/* Notifications */}
        <SettingSection title="Notifications">
          <SettingRow
            title="Push Notifications"
            subtitle="Receive alerts for new content and updates"
            icon="notifications-outline"
            isToggle={true}
            toggleValue={settings.pushNotifications}
            onToggle={(value) => setSettings(prev => ({ ...prev, pushNotifications: value }))}
          />
        </SettingSection>

        {/* Data & Storage */}
        <SettingSection title="Data & Storage">
          <SettingRow
            title="Clear Cache"
            subtitle="Free up storage space"
            icon="trash-outline"
            onPress={handleClearCache}
            showChevron={false}
          />
        </SettingSection>

        {/* Privacy & Security */}
        <SettingSection title="Privacy & Security">
          <SettingRow
            title="Privacy Policy"
            icon="shield-outline"
            onPress={() => Alert.alert('Privacy Policy', 'View our privacy policy at: https://aviation.com/privacy')}
          />
          <SettingRow
            title="Terms of Service"
            icon="document-text-outline"
            onPress={() => Alert.alert('Terms of Service', 'View our terms at: https://aviation.com/terms')}
          />
        </SettingSection>

        {/* About */}
        <SettingSection title="About">
          <SettingRow
            title="App Version"
            icon="information-circle-outline"
            showValue="1.0.0"
            showChevron={false}
          />
          <SettingRow
            title="Help & Support"
            icon="help-circle-outline"
            onPress={() => Alert.alert('Help & Support', 'Contact us at:\n\nEmail: support@aviation.com\nPhone: +1-800-AVIATION')}
          />
          <SettingRow
            title="Rate App"
            icon="star-outline"
            onPress={() => Alert.alert('Rate App', 'Thank you for using our app! Please rate us on the App Store.')}
          />
        </SettingSection>

        {/* Reset */}
        <View style={{ marginTop: 24, marginHorizontal: 16, marginBottom: 24 }}>
          <TouchableOpacity
            onPress={handleResetSettings}
            style={{ 
              backgroundColor: isDarkMode ? '#7f1d1d' : '#fef2f2', 
              borderWidth: 1, 
              borderColor: isDarkMode ? '#991b1b' : '#fecaca', 
              paddingVertical: 16, 
              borderRadius: 8 
            }}
          >
            <Text style={{ color: isDarkMode ? '#fca5a5' : '#dc2626', fontWeight: '500', textAlign: 'center', fontSize: currentFontSizes.base }}>Reset All Settings</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;