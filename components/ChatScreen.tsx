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
  Image,
  ActionSheetIOS,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import EmailComposer from './EmailComposer';
import { useTheme, useFontSizes, colors } from './ThemeProvider';
import { useVoice } from '../hooks/useVoice';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  type?: 'text' | 'content-list' | 'quick-actions' | 'image';
  data?: any;
  imageUri?: string;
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
  const { isDarkMode } = useTheme();
  const theme = isDarkMode ? colors.dark : colors.light;
  const currentFontSizes = useFontSizes();
  
  // Voice functionality - Real speech-to-text like ChatGPT
  const { 
    isRecording, 
    isListening, 
    interimText, 
    recognizedText,
    startRecording, 
    stopRecording, 
    isSpeaking, 
    speak, 
    stopSpeaking
  } = useVoice({
    onSpeechResult: (text: string) => {
      console.log('🎯 Real speech transcribed:', text);
      // Put the ACTUAL transcribed speech in the input box
      setInputText(text);
    }
  });
  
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

  // Image picker functionality
  const handleImagePicker = async () => {
    try {
      // Request permissions first
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Sorry, we need camera roll permissions to select images.');
        return;
      }

      // Show options to user
      const options = ['Take Photo', 'Choose from Library', 'Cancel'];
      
      if (Platform.OS === 'ios') {
        ActionSheetIOS.showActionSheetWithOptions(
          {
            options,
            cancelButtonIndex: 2,
          },
          (buttonIndex) => {
            if (buttonIndex === 0) {
              openCamera();
            } else if (buttonIndex === 1) {
              openImageLibrary();
            }
          }
        );
      } else {
        Alert.alert(
          'Select Image',
          'Choose an option',
          [
            { text: 'Take Photo', onPress: openCamera },
            { text: 'Choose from Library', onPress: openImageLibrary },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
      }
    } catch (error) {
      console.error('Error in handleImagePicker:', error);
      Alert.alert('Error', 'Failed to open image picker');
    }
  };

  const openCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Sorry, we need camera permissions to take photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        sendImageMessage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error opening camera:', error);
      Alert.alert('Error', 'Failed to open camera');
    }
  };

  const openImageLibrary = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        sendImageMessage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error opening image library:', error);
      Alert.alert('Error', 'Failed to open image library');
    }
  };

  const sendImageMessage = async (imageUri: string) => {
    try {
      // Add user image message
      const userMessage: Message = {
        id: Date.now().toString(),
        text: 'Sent an image',
        isUser: true,
        timestamp: new Date(),
        type: 'image',
        imageUri: imageUri,
      };

      setMessages(prev => [...prev, userMessage]);
      setIsTyping(true);

      // Simulate AI response to the image
      setTimeout(() => {
        const aiResponse = generateImageAIResponse();
        setMessages(prev => [...prev, aiResponse]);
        setIsTyping(false);
      }, 1000 + Math.random() * 2000);
    } catch (error) {
      console.error('Error sending image message:', error);
      Alert.alert('Error', 'Failed to send image');
    }
  };

  const generateImageAIResponse = (): Message => {
    return {
      id: Date.now().toString(),
      text: "I can see the image you've shared! While I can process images, my main expertise is in aviation content and documentation. \n\nFor the best assistance, I can help you with:\n• Analyzing aviation-related diagrams or documents\n• Explaining aircraft components or procedures\n• Safety protocol interpretations\n• Technical documentation queries\n\nIs there something specific about aviation in this image you'd like me to help explain?",
      isUser: false,
      timestamp: new Date(),
      type: 'text',
    };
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
    <View style={{
      marginBottom: 16,
      alignItems: message.isUser ? 'flex-end' : 'flex-start'
    }}>
      <View
        style={{
          maxWidth: '80%',
          paddingHorizontal: message.type === 'image' ? 4 : 16,
          paddingVertical: message.type === 'image' ? 4 : 12,
          borderRadius: 16,
          backgroundColor: message.isUser ? theme.primary : theme.surface,
          borderTopRightRadius: message.isUser ? 4 : 16,
          borderTopLeftRadius: message.isUser ? 16 : 4,
        }}
      >
        {message.type === 'image' && message.imageUri ? (
          <View>
            <Image
              source={{ uri: message.imageUri }}
              style={{
                width: 200,
                height: 200,
                borderRadius: 12,
                marginBottom: 8,
              }}
              resizeMode="cover"
            />
            <Text
              style={{
                fontSize: currentFontSizes.sm,
                color: message.isUser ? '#FFFFFF' : theme.text,
                textAlign: 'center',
                paddingHorizontal: 12,
                paddingBottom: 8,
              }}
            >
              {message.text}
            </Text>
          </View>
        ) : (
          <Text
            style={{
              fontSize: currentFontSizes.base,
              lineHeight: currentFontSizes.base * 1.25,
              color: message.isUser ? '#FFFFFF' : theme.text,
            }}
          >
            {message.text}
          </Text>
        )}
      </View>
      
      {/* Action buttons for AI messages */}
      {!message.isUser && (
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: 8,
          paddingHorizontal: 8
        }}>
          <Text style={{
            fontSize: currentFontSizes.xs,
            color: theme.textSecondary,
            flex: 1
          }}>
            {formatTime(message.timestamp)}
          </Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {/* Copy button */}
            <TouchableOpacity
              onPress={() => {
                // In a real app, you'd copy to clipboard
                Alert.alert('Copied', 'Message copied to clipboard');
              }}
              style={{ padding: 4 }}
            >
              <Ionicons name="copy-outline" size={16} color={theme.textSecondary} />
            </TouchableOpacity>
            
            {/* Email button */}
            <TouchableOpacity
              onPress={() => handleEmailMessage(message)}
              style={{ padding: 4 }}
            >
              <Ionicons name="mail-outline" size={16} color={theme.primary} />
            </TouchableOpacity>
            
            {/* Speaker button */}
            <TouchableOpacity
              onPress={() => speak(message.text)}
              style={{ padding: 4 }}
            >
              <Ionicons 
                name={isSpeaking ? "volume-high" : "volume-medium-outline"} 
                size={16} 
                color={isSpeaking ? theme.primary : theme.textSecondary} 
              />
            </TouchableOpacity>
            
            {/* Regenerate button */}
            <TouchableOpacity
              onPress={() => {
                Alert.alert('Regenerate', 'This would regenerate the AI response');
              }}
              style={{ padding: 4 }}
            >
              <Ionicons name="refresh-outline" size={16} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      {/* Timestamp for user messages */}
      {message.isUser && (
        <Text style={{
          fontSize: currentFontSizes.xs,
          color: theme.textSecondary,
          marginTop: 4,
          paddingHorizontal: 8
        }}>
          {formatTime(message.timestamp)}
        </Text>
      )}
    </View>
  );

  const TypingIndicator = () => (
    <View style={{
      alignItems: 'flex-start',
      marginBottom: 16
    }}>
      <View style={{
        backgroundColor: theme.surface,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 16,
        borderTopLeftRadius: 4
      }}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <View style={{
            width: 8,
            height: 8,
            backgroundColor: theme.textSecondary,
            borderRadius: 4,
            opacity: 0.6
          }} />
          <View style={{
            width: 8,
            height: 8,
            backgroundColor: theme.textSecondary,
            borderRadius: 4,
            opacity: 0.6
          }} />
          <View style={{
            width: 8,
            height: 8,
            backgroundColor: theme.textSecondary,
            borderRadius: 4,
            opacity: 0.6
          }} />
        </View>
      </View>
      <Text style={{
        fontSize: currentFontSizes.xs,
        color: theme.textSecondary,
        marginTop: 4,
        paddingHorizontal: 8
      }}>
        AI is typing...
      </Text>
    </View>
  );

  // Recording indicator component
  const RecordingIndicator = () => (
    <View style={{
      position: 'absolute',
      top: 50,
      left: 0,
      right: 0,
      backgroundColor: theme.primary,
      paddingVertical: 12,
      paddingHorizontal: 16,
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    }}>
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
      }}>
        <View style={{
          width: 8,
          height: 8,
          backgroundColor: '#FF4444',
          borderRadius: 4,
          marginRight: 8,
        }} />
        <Text style={{
          color: '#FFFFFF',
          fontSize: currentFontSizes.base,
          fontWeight: '600'
        }}>
          {isListening ? '🎙️ Listening to your voice...' : '⏳ Processing your speech...'}
        </Text>
      </View>
      
      <Text style={{
        color: '#FFFFFF',
        fontSize: currentFontSizes.xs,
        opacity: 0.9,
        textAlign: 'center'
      }}>
        {isListening ? 'Speak now - I\'m capturing what you say!' : 'Converting your words to text...'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={{
      flex: 1,
      backgroundColor: theme.background
    }}>
      <StatusBar 
        barStyle={isDarkMode ? "light-content" : "dark-content"} 
        backgroundColor={theme.background} 
      />
      
      {/* Recording Indicator */}
      {isRecording && <RecordingIndicator />}
      
      {/* Header */}
      <View style={{
        backgroundColor: theme.surface,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
        paddingHorizontal: 16,
        paddingVertical: 16
      }}>
        <View style={{
          flexDirection: 'row',
          alignItems: 'center'
        }}>
          <View style={{
            width: 32,
            height: 32,
            backgroundColor: '#10B981',
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 12
          }}>
            <View style={{
              width: 8,
              height: 8,
              backgroundColor: '#FFFFFF',
              borderRadius: 4
            }} />
          </View>
          <View>
            <Text style={{
              fontSize: currentFontSizes.lg,
              fontWeight: '600',
              color: theme.text
            }}>AI Assistant</Text>
            <Text style={{
              fontSize: currentFontSizes.sm,
              color: '#10B981'
            }}>Online</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={{
            flex: 1,
            paddingHorizontal: 16,
            paddingVertical: 16
          }}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          
          {isTyping && <TypingIndicator />}

          {/* Quick Actions */}
          {messages.length === 1 && !isTyping && (
            <View style={{ marginTop: 16 }}>
              <Text style={{
                fontSize: currentFontSizes.sm,
                fontWeight: '500',
                color: theme.text,
                marginBottom: 12,
                textAlign: 'center'
              }}>
                Quick Actions
              </Text>
              <View style={{ gap: 8 }}>
                {quickActions.map((action, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleQuickAction(action.text)}
                    style={{
                      backgroundColor: theme.surface,
                      borderWidth: 1,
                      borderColor: theme.border,
                      borderRadius: 8,
                      padding: 12,
                      flexDirection: 'row',
                      alignItems: 'center'
                    }}
                  >
                    <Ionicons name={action.icon as any} size={20} color={theme.primary} />
                    <Text style={{
                      marginLeft: 12,
                      color: theme.primary,
                      fontWeight: '500',
                      fontSize: currentFontSizes.base
                    }}>{action.text}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={{
          backgroundColor: theme.surface,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          paddingHorizontal: 16,
          paddingVertical: 12
        }}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12
          }}>
            <View style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: theme.background,
              borderRadius: 25,
              paddingHorizontal: 16,
              paddingVertical: 8
            }}>
              <TextInput
                style={{
                  flex: 1,
                  fontSize: currentFontSizes.base,
                  color: isRecording ? theme.primary : theme.text,
                  minHeight: 20,
                  fontStyle: isRecording ? 'italic' : 'normal'
                }}
                placeholder={isRecording ? "🎙️ Listening..." : "Ask about aviation content..."}
                placeholderTextColor={isRecording ? theme.primary : theme.textSecondary}
                value={isRecording && interimText ? interimText : inputText}
                onChangeText={isRecording ? undefined : setInputText}
                multiline
                maxLength={500}
                onSubmitEditing={() => sendMessage(inputText)}
                blurOnSubmit={false}
                editable={!isRecording}
              />
              
              {/* Voice input button */}
              <TouchableOpacity 
                onPress={isRecording ? stopRecording : startRecording}
                style={{ 
                  marginLeft: 8, 
                  backgroundColor: isRecording ? '#FF4444' : theme.surface,
                  borderRadius: 20,
                  padding: 8,
                  borderWidth: isRecording ? 2 : 1,
                  borderColor: isRecording ? '#FF6666' : theme.border,
                  shadowColor: isRecording ? '#FF4444' : 'transparent',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 4,
                  elevation: isRecording ? 4 : 1,
                }}
              >
                <Ionicons 
                  name={isRecording ? "stop" : "mic-outline"} 
                  size={20} 
                  color={isRecording ? '#FFFFFF' : theme.primary} 
                />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={{ marginLeft: 8 }}
                onPress={handleImagePicker}
              >
                <Ionicons name="camera-outline" size={24} color={theme.primary} />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity
              onPress={() => sendMessage(inputText)}
              disabled={(!inputText.trim() || isTyping) && !isRecording}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: inputText.trim() && !isTyping ? theme.primary : theme.textSecondary + '40'
              }}
            >
              <Ionicons 
                name="send" 
                size={18} 
                color={inputText.trim() && !isTyping ? '#FFFFFF' : theme.textSecondary} 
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