import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './AuthProvider';

interface EmailComposerProps {
  visible: boolean;
  onClose: () => void;
  messageContent: string;
  messageId: string;
}

interface Contact {
  id: string;
  name: string;
  email: string;
  type: string;
}

const EmailComposer: React.FC<EmailComposerProps> = ({
  visible,
  onClose,
  messageContent,
  messageId,
}) => {
  const { user, getAccessToken } = useAuth();
  const [recipients, setRecipients] = useState<Contact[]>([]);
  const [recipientInput, setRecipientInput] = useState('');
  const [subject, setSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showContactPicker, setShowContactPicker] = useState(false);

  // Mock contacts - in real app, these would come from your API
  const mockContacts: Contact[] = [
    { id: '1', name: 'John Smith', email: 'john.smith@aviation.com', type: 'Manager' },
    { id: '2', name: 'Sarah Johnson', email: 'sarah.johnson@aviation.com', type: 'Pilot' },
    { id: '3', name: 'Mike Davis', email: 'mike.davis@aviation.com', type: 'Technician' },
    { id: '4', name: 'Emily Brown', email: 'emily.brown@aviation.com', type: 'Supervisor' },
    { id: '5', name: 'David Wilson', email: 'david.wilson@aviation.com', type: 'Engineer' },
  ];

  const [filteredContacts, setFilteredContacts] = useState<Contact[]>(mockContacts);

  useEffect(() => {
    if (visible) {
      // Auto-generate email content based on AI response
      setSubject('Aviation Content Information - AI Assistant');
      setEmailBody(`Dear Colleague,

I hope this email finds you well. I am sharing valuable aviation content information that was provided by our AI Assistant.

${messageContent}

This information may be helpful for your aviation operations and procedures. Please feel free to reach out if you have any questions or need additional clarification.

Best regards,
${user?.name || 'Aviation Team Member'}
${user?.idTokenClaims?.email || user?.username || ''}`);
    }
  }, [visible, messageContent, user]);

  useEffect(() => {
    if (recipientInput.trim()) {
      const filtered = mockContacts.filter(contact =>
        contact.name.toLowerCase().includes(recipientInput.toLowerCase()) ||
        contact.email.toLowerCase().includes(recipientInput.toLowerCase())
      );
      setFilteredContacts(filtered);
    } else {
      setFilteredContacts(mockContacts);
    }
  }, [recipientInput]);

  const addRecipient = (contact: Contact) => {
    if (!recipients.find(r => r.id === contact.id)) {
      setRecipients([...recipients, contact]);
    }
    setRecipientInput('');
    setShowContactPicker(false);
  };

  const removeRecipient = (contactId: string) => {
    setRecipients(recipients.filter(r => r.id !== contactId));
  };

  const sendEmail = async () => {
    if (recipients.length === 0) {
      Alert.alert('Error', 'Please add at least one recipient.');
      return;
    }

    if (!subject.trim()) {
      Alert.alert('Error', 'Please enter a subject.');
      return;
    }

    if (!emailBody.trim()) {
      Alert.alert('Error', 'Please enter email content.');
      return;
    }

    try {
      setIsSending(true);
      
      // In a real app, this would make an API call to your email service
      // For now, we'll simulate the email sending
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Email Sent',
        `Email has been sent successfully to ${recipients.length} recipient(s).`,
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to send email. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const ContactPicker = () => (
    <Modal
      visible={showContactPicker}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowContactPicker(false)}
    >
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
          <TouchableOpacity onPress={() => setShowContactPicker(false)}>
            <Text className="text-blue-600 font-medium">Cancel</Text>
          </TouchableOpacity>
          <Text className="text-lg font-semibold">Select Contacts</Text>
          <View style={{ width: 60 }} />
        </View>

        <View className="px-4 py-3 border-b border-gray-100">
          <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
            <Ionicons name="search" size={20} color="#6b7280" />
            <TextInput
              className="flex-1 ml-2 text-base"
              placeholder="Search contacts..."
              value={recipientInput}
              onChangeText={setRecipientInput}
            />
          </View>
        </View>

        <ScrollView className="flex-1">
          {filteredContacts.map((contact) => (
            <TouchableOpacity
              key={contact.id}
              onPress={() => addRecipient(contact)}
              className="flex-row items-center px-4 py-3 border-b border-gray-50"
            >
              <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mr-3">
                <Text className="text-blue-600 font-semibold">
                  {contact.name.split(' ').map(n => n[0]).join('')}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900">{contact.name}</Text>
                <Text className="text-sm text-gray-600">{contact.email}</Text>
                <Text className="text-xs text-blue-600">{contact.type}</Text>
              </View>
              {recipients.find(r => r.id === contact.id) && (
                <Ionicons name="checkmark-circle" size={24} color="#10b981" />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={onClose}
      >
        <SafeAreaView className="flex-1 bg-white">
          {/* Header */}
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <TouchableOpacity onPress={onClose}>
              <Text className="text-blue-600 font-medium">Cancel</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold">Send via Email</Text>
            <TouchableOpacity onPress={sendEmail} disabled={isSending}>
              {isSending ? (
                <ActivityIndicator size="small" color="#2563eb" />
              ) : (
                <Text className="text-blue-600 font-medium">Send</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1 p-4">
            {/* Recipients */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">To:</Text>
              
              {/* Selected Recipients */}
              {recipients.length > 0 && (
                <View className="flex-row flex-wrap mb-2">
                  {recipients.map((recipient) => (
                    <View
                      key={recipient.id}
                      className="bg-blue-100 rounded-full px-3 py-1 mr-2 mb-2 flex-row items-center"
                    >
                      <Text className="text-blue-800 text-sm">{recipient.name}</Text>
                      <TouchableOpacity
                        onPress={() => removeRecipient(recipient.id)}
                        className="ml-2"
                      >
                        <Ionicons name="close-circle" size={16} color="#1e40af" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}

              <TouchableOpacity
                onPress={() => setShowContactPicker(true)}
                className="border border-gray-300 rounded-lg p-3 flex-row items-center"
              >
                <Ionicons name="person-add" size={20} color="#6b7280" />
                <Text className="ml-2 text-gray-600">Add recipients...</Text>
              </TouchableOpacity>
            </View>

            {/* Subject */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Subject:</Text>
              <TextInput
                className="border border-gray-300 rounded-lg p-3 text-base"
                placeholder="Enter subject..."
                value={subject}
                onChangeText={setSubject}
              />
            </View>

            {/* Email Body */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Message:</Text>
              <TextInput
                className="border border-gray-300 rounded-lg p-3 text-base"
                placeholder="Enter your message..."
                value={emailBody}
                onChangeText={setEmailBody}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
              />
            </View>

            {/* AI Content Preview */}
            <View className="bg-gray-50 rounded-lg p-3 mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Original AI Response:
              </Text>
              <Text className="text-sm text-gray-600 leading-5">{messageContent}</Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <ContactPicker />
    </>
  );
};

export default EmailComposer;