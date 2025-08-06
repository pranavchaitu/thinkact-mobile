import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import EmailComposer from './EmailComposer';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  type?: 'text' | 'content-list' | 'quick-actions';
  data?: any;
}

interface ContentSuggestion {
  title: string;
  category: string;
  id: string;
}

interface ChatScreenProps {
  initialQuery?: string;
  onQueryProcessed?: () => void;
}

const ChatScreen: React.FC<ChatScreenProps> = ({ initialQuery, onQueryProcessed }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi! I'm your aviation content assistant. I can help you find specific documents, explain aviation procedures, or answer questions about safety protocols, maintenance, and training materials. What would you like to know?",
      isUser: false,
      timestamp: new Date(),
      type: 'text',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [emailComposerVisible, setEmailComposerVisible] = useState(false);
  const [selectedMessageForEmail, setSelectedMessageForEmail] = useState<Message | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  const quickActions = [
    { text: "Find safety protocols", icon: "shield-checkmark-outline" },
    { text: "Show recent updates", icon: "refresh-outline" },
    { text: "Explain maintenance procedures", icon: "construct-outline" },
    { text: "Search training materials", icon: "school-outline" },
  ];

  // Mock AI responses for different types of queries
  const generateAIResponse = (userMessage: string): Message => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('safety') || lowerMessage.includes('protocol')) {
      return {
        id: Date.now().toString(),
        text: "I found several safety protocols for you:\n\n• **Flight Safety Protocols** - Comprehensive pre-flight checks and emergency procedures\n• **Emergency Response Procedures** - Medical emergencies and evacuation protocols\n• **Ground Handling Safety** - Ramp safety and baggage handling procedures\n\nWould you like me to explain any specific safety procedure in detail?",
        isUser: false,
        timestamp: new Date(),
        type: 'text',
      };
    }
    
    if (lowerMessage.includes('maintenance')) {
      return {
        id: Date.now().toString(),
        text: "Here are the key maintenance procedures:\n\n**Scheduled Maintenance:**\n• A-Check: Every 400-600 flight hours\n• B-Check: Every 6-8 months\n• C-Check: Every 18-24 months\n\n**Key Areas:**\n• Engine inspections\n• Hydraulic systems\n• Avionics testing\n• Structural integrity\n\nWhich specific maintenance area would you like to know more about?",
        isUser: false,
        timestamp: new Date(),
        type: 'text',
      };
    }
    
    if (lowerMessage.includes('training') || lowerMessage.includes('crew')) {
      return {
        id: Date.now().toString(),
        text: "Training materials available:\n\n**Crew Training Requirements:**\n• Initial certification programs\n• Recurrent training schedules\n• Simulator requirements\n• Competency assessments\n\n**Available Resources:**\n• Interactive training modules\n• Video tutorials\n• Assessment tests\n• Certification tracking\n\nWhat specific training topic interests you?",
        isUser: false,
        timestamp: new Date(),
        type: 'text',
      };
    }
    
    if (lowerMessage.includes('recent') || lowerMessage.includes('update')) {
      return {
        id: Date.now().toString(),
        text: "**Recent Content Updates:**\n\n📅 **This Week:**\n• Navigation Systems Manual v4.2\n• Updated Emergency Response Procedures\n• New Fuel Efficiency Guidelines\n\n📅 **Last Month:**\n• Regulatory Compliance Checklist 2024\n• Ground Handling Procedures Update\n• Weather Analysis Reports\n\nWould you like details on any of these updates?",
        isUser: false,
        timestamp: new Date(),
        type: 'text',
      };
    }
    
    if (lowerMessage.includes('weather')) {
      return {
        id: Date.now().toString(),
        text: "**Weather Analysis & Planning:**\n\n🌤️ **Key Considerations:**\n• Seasonal weather patterns\n• Turbulence forecasts\n• Visibility requirements\n• Wind shear detection\n\n📊 **Available Data:**\n• Historical weather patterns\n• Route-specific analysis\n• Fuel efficiency recommendations\n• Alternative routing suggestions\n\nNeed specific weather information for a particular route?",
        isUser: false,
        timestamp: new Date(),
        type: 'text',
      };
    }
    
    if (lowerMessage.includes('fuel') || lowerMessage.includes('efficiency')) {
      return {
        id: Date.now().toString(),
        text: "**Fuel Efficiency Best Practices:**\n\n⛽ **Optimization Strategies:**\n• Optimal altitude selection\n• Speed management techniques\n• Weight reduction methods\n• Route planning efficiency\n\n📈 **Performance Metrics:**\n• Average fuel consumption rates\n• Efficiency benchmarks\n• Cost-saving calculations\n• Environmental impact data\n\nWhich fuel optimization area would you like to explore?",
        isUser: false,
        timestamp: new Date(),
        type: 'text',
      };
    }
    
    if (lowerMessage.includes('regulation') || lowerMessage.includes('compliance')) {
      return {
        id: Date.now().toString(),
        text: "**Regulatory Compliance Overview:**\n\n📋 **Key Requirements:**\n• FAA regulations compliance\n• ICAO international standards\n• DOT transportation rules\n• Environmental regulations\n\n✅ **Compliance Checklist:**\n• Documentation requirements\n• Inspection schedules\n• Certification renewals\n• Audit preparations\n\nNeed help with specific regulatory requirements?",
        isUser: false,
        timestamp: new Date(),
        type: 'text',
      };
    }
    
    // Default response for other queries
    return {
      id: Date.now().toString(),
      text: `I understand you're asking about "${userMessage}". While I specialize in aviation content, I can help you with:\n\n• Safety protocols and procedures\n• Maintenance documentation\n• Training materials\n• Operational guidelines\n• Regulatory compliance\n• Weather analysis\n• Emergency procedures\n\nCould you please rephrase your question to be more specific about which aviation topic you'd like help with?`,
      isUser: false,
      timestamp: new Date(),
      type: 'text',
    };
  };

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI thinking time
    setTimeout(() => {
      const aiResponse = generateAIResponse(text);
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 2000); // 1-3 seconds delay
  };

  const handleQuickAction = (action: string) => {
    sendMessage(action);
  };

  const handleEmailMessage = (message: Message) => {
    setSelectedMessageForEmail(message);
    setEmailComposerVisible(true);
  };

  const closeEmailComposer = () => {
    setEmailComposerVisible(false);
    setSelectedMessageForEmail(null);
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, isTyping]);

  useEffect(() => {
    if (initialQuery && initialQuery.trim()) {
      sendMessage(initialQuery);
      onQueryProcessed?.();
    }
  }, [initialQuery]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const MessageBubble = ({ message }: { message: Message }) => (
    <View className={`mb-4 ${message.isUser ? 'items-end' : 'items-start'}`}>
      <View
        className={`max-w-xs px-4 py-3 rounded-2xl ${
          message.isUser
            ? 'bg-primary-600 rounded-tr-md'
            : 'bg-gray-100 rounded-tl-md'
        }`}
      >
        <Text
          className={`text-base leading-5 ${
            message.isUser ? 'text-white' : 'text-gray-900'
          }`}
        >
          {message.text}
        </Text>
      </View>
      
      {/* Action buttons for AI messages */}
      {!message.isUser && (
        <View className="flex-row items-center mt-2 px-2">
          <Text className="text-xs text-gray-500 flex-1">
            {formatTime(message.timestamp)}
          </Text>
          <View className="flex-row space-x-3">
            {/* Copy button */}
            <TouchableOpacity
              onPress={() => {
                // In a real app, you'd copy to clipboard
                Alert.alert('Copied', 'Message copied to clipboard');
              }}
              className="p-1"
            >
              <Ionicons name="copy-outline" size={16} color="#6b7280" />
            </TouchableOpacity>
            
            {/* Email button */}
            <TouchableOpacity
              onPress={() => handleEmailMessage(message)}
              className="p-1"
            >
              <Ionicons name="mail-outline" size={16} color="#2563eb" />
            </TouchableOpacity>
            
            {/* Regenerate button */}
            <TouchableOpacity
              onPress={() => {
                Alert.alert('Regenerate', 'This would regenerate the AI response');
              }}
              className="p-1"
            >
              <Ionicons name="refresh-outline" size={16} color="#6b7280" />
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      {/* Timestamp for user messages */}
      {message.isUser && (
        <Text className="text-xs text-gray-500 mt-1 px-2">
          {formatTime(message.timestamp)}
        </Text>
      )}
    </View>
  );

  const TypingIndicator = () => (
    <View className="items-start mb-4">
      <View className="bg-gray-100 px-4 py-3 rounded-2xl rounded-tl-md">
        <View className="flex-row space-x-1">
          <View className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" />
          <View className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
          <View className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
        </View>
      </View>
      <Text className="text-xs text-gray-500 mt-1 px-2">
        AI is typing...
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-4 py-4">
        <View className="flex-row items-center">
          <View className="w-8 h-8 bg-green-500 rounded-full items-center justify-center mr-3">
            <View className="w-2 h-2 bg-white rounded-full" />
          </View>
          <View>
            <Text className="text-lg font-semibold text-gray-900">AI Assistant</Text>
            <Text className="text-sm text-green-600">Online</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 px-4 py-4"
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          
          {isTyping && <TypingIndicator />}

          {/* Quick Actions */}
          {messages.length === 1 && !isTyping && (
            <View className="mt-4">
              <Text className="text-sm font-medium text-gray-700 mb-3 text-center">
                Quick Actions
              </Text>
              <View className="space-y-2">
                {quickActions.map((action, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleQuickAction(action.text)}
                    className="bg-white border border-primary-200 rounded-lg p-3 flex-row items-center"
                  >
                    <Ionicons name={action.icon as any} size={20} color="#2563eb" />
                    <Text className="ml-3 text-primary-700 font-medium">{action.text}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View className="bg-white border-t border-gray-200 px-4 py-3">
          <View className="flex-row items-center space-x-3">
            <View className="flex-1 flex-row items-center bg-gray-100 rounded-full px-4 py-2">
              <TextInput
                className="flex-1 text-base text-gray-900"
                placeholder="Ask about aviation content..."
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={500}
                onSubmitEditing={() => sendMessage(inputText)}
                blurOnSubmit={false}
              />
              <TouchableOpacity className="ml-2">
                <Ionicons name="attach-outline" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity
              onPress={() => sendMessage(inputText)}
              disabled={!inputText.trim() || isTyping}
              className={`w-10 h-10 rounded-full items-center justify-center ${
                inputText.trim() && !isTyping ? 'bg-primary-600' : 'bg-gray-300'
              }`}
            >
              <Ionicons 
                name="send" 
                size={18} 
                color={inputText.trim() && !isTyping ? 'white' : '#9ca3af'} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Email Composer Modal */}
      {selectedMessageForEmail && (
        <EmailComposer
          visible={emailComposerVisible}
          onClose={closeEmailComposer}
          messageContent={selectedMessageForEmail.text}
          messageId={selectedMessageForEmail.id}
        />
      )}
    </SafeAreaView>
  );
};

export default ChatScreen;