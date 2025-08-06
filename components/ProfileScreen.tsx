import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './AuthProvider';
import { useTheme, colors, useFontSizes } from './ThemeProvider';

interface UserProfile {
  name: string;
  email: string;
  department: string;
  role: string;
  avatar?: string;
}

const ProfileScreen: React.FC = () => {
  const { user, logout, isLoading } = useAuth();
  const { isDarkMode } = useTheme();
  const currentFontSizes = useFontSizes();
  const theme = isDarkMode ? colors.dark : colors.light;
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: user?.name || 'Aviation User',
    email: user?.username || user?.idTokenClaims?.preferred_username || 'user@aviation.com',
    department: 'Flight Operations',
    role: 'Content Manager',
  });

  useEffect(() => {
    if (user) {
      setUserProfile({
        name: user.name || user.idTokenClaims?.name || 'Aviation User',
        email: user.username || user.idTokenClaims?.preferred_username || 'user@aviation.com',
        department: user.idTokenClaims?.department || 'Flight Operations',
        role: user.idTokenClaims?.jobTitle || 'Content Manager',
      });
    }
  }, [user]);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingProfile, setEditingProfile] = useState<UserProfile>(userProfile);

  const handleSaveProfile = () => {
    setUserProfile(editingProfile);
    setEditModalVisible(false);
    Alert.alert('Success', 'Profile updated successfully!');
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: async () => {
          try {
            await logout();
          } catch (error) {
            Alert.alert('Error', 'Failed to sign out. Please try again.');
          }
        }},
      ]
    );
  };

  // StatCard component removed as it's no longer needed

  const SettingRow = ({ 
    title, 
    subtitle, 
    onPress, 
    showChevron = true, 
    isToggle = false, 
    toggleValue, 
    onToggle 
  }: {
    title: string;
    subtitle?: string;
    onPress?: () => void;
    showChevron?: boolean;
    isToggle?: boolean;
    toggleValue?: boolean;
    onToggle?: (value: boolean) => void;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{ 
        backgroundColor: theme.surface, 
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
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: currentFontSizes.lg, fontWeight: '500', color: theme.text }}>{title}</Text>
        {subtitle && <Text style={{ fontSize: currentFontSizes.sm, color: theme.textSecondary, marginTop: 4 }}>{subtitle}</Text>}
      </View>
      {isToggle ? (
        <TouchableOpacity
          onPress={() => onToggle?.(!toggleValue)}
          style={{
            width: 48,
            height: 24,
            borderRadius: 12,
            padding: 4,
            backgroundColor: toggleValue ? theme.primary : '#d1d5db'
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
        <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
      )}
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={{ color: theme.textSecondary, marginTop: 8 }}>Loading profile...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      
      {/* Header */}
      <View style={{ backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border, paddingHorizontal: 16, paddingVertical: 16 }}>
        <Text style={{ fontSize: currentFontSizes['2xl'], fontWeight: 'bold', color: theme.text }}>Profile</Text>
      </View>

      <ScrollView className="flex-1">
        {/* Profile Header */}
        <View style={{ backgroundColor: theme.surface, marginHorizontal: 16, marginTop: 16, borderRadius: 8, padding: 24, borderWidth: 1, borderColor: theme.border }}>
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <View style={{ width: 80, height: 80, backgroundColor: isDarkMode ? '#1e3a8a' : '#dbeafe', borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: currentFontSizes['2xl'], fontWeight: 'bold', color: theme.primary }}>
                {userProfile.name.split(' ').map(n => n[0]).join('')}
              </Text>
            </View>
            <Text style={{ fontSize: currentFontSizes.xl, fontWeight: 'bold', color: theme.text }}>{userProfile.name}</Text>
            <Text style={{ color: theme.textSecondary }}>{userProfile.email}</Text>
            <View style={{ backgroundColor: isDarkMode ? '#1e3a8a' : '#dbeafe', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginTop: 8 }}>
              <Text style={{ color: isDarkMode ? '#bfdbfe' : '#1e40af', fontWeight: '500', fontSize: currentFontSizes.xs }}>{userProfile.role}</Text>
            </View>
          </View>
          
          <TouchableOpacity
            onPress={() => {
              setEditingProfile(userProfile);
              setEditModalVisible(true);
            }}
            style={{ backgroundColor: theme.primary, paddingVertical: 12, borderRadius: 8 }}
          >
            <Text style={{ color: 'white', fontWeight: '500', textAlign: 'center' }}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Removed Activity Overview and Preferences sections as requested */}

        {/* Account Actions */}
        <View style={{ marginHorizontal: 16, marginTop: 24 }}>
          <Text style={{ fontSize: currentFontSizes.lg, fontWeight: '600', color: theme.text, marginBottom: 12 }}>Account</Text>
          <View style={{ backgroundColor: theme.surface, borderRadius: 8, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
            <SettingRow
              title="Change Password"
              onPress={() => Alert.alert('Change Password', 'This feature will be available soon.')}
            />
          </View>
        </View>

        {/* Sign Out */}
        <View style={{ marginHorizontal: 16, marginTop: 24, marginBottom: 24 }}>
          <TouchableOpacity
            onPress={handleSignOut}
            style={{ backgroundColor: theme.error, paddingVertical: 16, borderRadius: 8 }}
          >
            <Text style={{ color: 'white', fontWeight: '500', textAlign: 'center', fontSize: currentFontSizes.lg }}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.surface }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: theme.border }}>
            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
              <Text style={{ color: theme.primary, fontWeight: '500' }}>Cancel</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: currentFontSizes.lg, fontWeight: '600', color: theme.text }}>Edit Profile</Text>
            <TouchableOpacity onPress={handleSaveProfile}>
              <Text style={{ color: theme.primary, fontWeight: '500' }}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ flex: 1, padding: 16 }}>
            <View style={{ gap: 16 }}>
              <View>
                <Text style={{ fontSize: currentFontSizes.sm, fontWeight: '500', color: theme.textSecondary, marginBottom: 8 }}>Full Name</Text>
                <TextInput
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, backgroundColor: theme.surface, color: theme.text }}
                  value={editingProfile.name}
                  onChangeText={(text) => setEditingProfile(prev => ({ ...prev, name: text }))}
                  placeholder="Enter your full name"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View>
                <Text style={{ fontSize: currentFontSizes.sm, fontWeight: '500', color: theme.textSecondary, marginBottom: 8 }}>Email</Text>
                <TextInput
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, backgroundColor: theme.surface, color: theme.text }}
                  value={editingProfile.email}
                  onChangeText={(text) => setEditingProfile(prev => ({ ...prev, email: text }))}
                  placeholder="Enter your email"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="email-address"
                />
              </View>

              <View>
                <Text style={{ fontSize: currentFontSizes.sm, fontWeight: '500', color: theme.textSecondary, marginBottom: 8 }}>Department</Text>
                <TextInput
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, backgroundColor: theme.surface, color: theme.text }}
                  value={editingProfile.department}
                  onChangeText={(text) => setEditingProfile(prev => ({ ...prev, department: text }))}
                  placeholder="Enter your department"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View>
                <Text style={{ fontSize: currentFontSizes.sm, fontWeight: '500', color: theme.textSecondary, marginBottom: 8 }}>Role</Text>
                <TextInput
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 12, backgroundColor: theme.surface, color: theme.text }}
                  value={editingProfile.role}
                  onChangeText={(text) => setEditingProfile(prev => ({ ...prev, role: text }))}
                  placeholder="Enter your role"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default ProfileScreen;