import { useState, useRef, useEffect } from 'react';
import * as Speech from 'expo-speech';
import { Alert, Platform } from 'react-native';
// import Voice from '@react-native-voice/voice'; // Disabled for Expo Go compatibility
const Voice = {
  isAvailable: () => Promise.resolve(false),
  start: () => Promise.resolve(),
  stop: () => Promise.resolve(),
  destroy: () => Promise.resolve(),
  removeAllListeners: () => {},
  onSpeechStart: null,
  onSpeechRecognized: null,
  onSpeechPartialResults: null,
  onSpeechResults: null,
  onSpeechError: null,
  onSpeechEnd: null,
};

// Web Speech API types
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

interface UseVoiceProps {
  onSpeechResult?: (text: string) => void;
}

// Global speech recognition reference
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export const useVoice = ({ onSpeechResult }: UseVoiceProps = {}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [interimText, setInterimText] = useState('');
  
  const recognitionRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Setup voice recognition listeners
  useEffect(() => {
    if (Platform.OS !== 'web') {
      // Setup @react-native-voice/voice listeners
      Voice.onSpeechStart = () => {
        console.log('🎙️ Voice recognition started');
        setIsListening(true);
      };

      Voice.onSpeechRecognized = () => {
        console.log('📝 Speech recognized');
      };

      Voice.onSpeechPartialResults = (e: any) => {
        console.log('⏳ Partial results:', e.value);
        if (e.value && e.value[0]) {
          setInterimText(`🗣️ "${e.value[0]}"`);
        }
      };

      Voice.onSpeechResults = (e: any) => {
        console.log('✅ Final speech results:', e.value);
        if (e.value && e.value[0]) {
          const transcript = e.value[0];
          setRecognizedText(transcript);
          setInterimText('');
          
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }

          if (onSpeechResult) {
            onSpeechResult(transcript.trim());
          }

          setTimeout(() => { void stopRecording(); }, 500);
        }
      };

      Voice.onSpeechError = (e: any) => {
        console.error('❌ Voice error:', e.error);
        Alert.alert('Speech Recognition Error', e.error?.message || 'Speech recognition failed');
        void stopRecording();
      };

      Voice.onSpeechEnd = () => {
        console.log('🏁 Voice recognition ended');
        setIsRecording(false);
        setIsListening(false);
        
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        
        if (!recognizedText) {
          setInterimText('');
        }
      };
    }
    
    // Cleanup function
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      if (Platform.OS !== 'web') {
        Voice.destroy().then(Voice.removeAllListeners);
      }
    };
  }, [recognizedText, onSpeechResult]);

  const requestPermissions = async () => {
    try {
      // For native builds, request microphone permissions
      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        try {
          // The permissions are handled in app.json for native builds
          console.log('✅ Microphone permissions handled by app.json for native builds');
        } catch (error) {
          console.error('Permission request error:', error);
        }
      } else {
        console.log('✅ Web platform - using browser permissions');
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
    }
  };

  // REAL SPEECH-TO-TEXT IMPLEMENTATION - Platform Specific
  const startRecording = async () => {
    console.log('🎙️ Starting REAL speech recognition...');
    
    try {
      // Stop if already recording
      if (isRecording) {
        stopRecording();
        return;
      }

      // Platform-specific speech recognition
      if (Platform.OS === 'web') {
        // Web Speech API for web platform
        return startWebSpeechRecognition();
      } else {
        // Native speech recognition for iOS/Android
        return startNativeSpeechRecognition();
      }
    } catch (error) {
      console.error('💥 SPEECH SETUP ERROR:', error);
      Alert.alert('Error', 'Failed to start speech recognition. Please try again.');
      stopRecording();
    }
  };

  // Web Speech Recognition (for web/development)
  const startWebSpeechRecognition = async () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      Alert.alert(
        'Speech Recognition Not Supported',
        'Your browser does not support speech recognition. Please use Chrome, Safari, or Edge.',
        [{ text: 'OK' }]
      );
      return;
    }

    console.log('✅ Using Web Speech Recognition API');

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log('🎙️ Web speech recognition started');
      setIsRecording(true);
      setIsListening(true);
      setRecognizedText('');
      setInterimText('🎙️ Listening... speak now');

      timeoutRef.current = setTimeout(() => {
        console.log('⏱️ Auto-stopping due to timeout');
        stopRecording();
      }, 30000);
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0].transcript;

        if (result.isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (interimTranscript) {
        setInterimText(`🗣️ "${interimTranscript}"`);
      }

      if (finalTranscript) {
        console.log('✅ Web transcription:', finalTranscript);
        setRecognizedText(finalTranscript);
        setInterimText('');
        
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }

        if (onSpeechResult) {
          onSpeechResult(finalTranscript.trim());
        }

        setTimeout(() => { void stopRecording(); }, 500);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('❌ Web speech error:', event.error);
      let errorMessage = 'Speech recognition error occurred.';
      switch (event.error) {
        case 'not-allowed':
          errorMessage = 'Microphone access denied. Please allow microphone permissions.';
          break;
        case 'no-speech':
          errorMessage = 'No speech detected. Please speak clearly and try again.';
          break;
        case 'aborted':
          return;
        default:
          errorMessage = `Speech recognition failed: ${event.error}`;
      }
      Alert.alert('Speech Recognition Error', errorMessage);
      void stopRecording();
    };

    recognition.onend = () => {
      console.log('⏹️ Web speech recognition ended');
      setIsRecording(false);
      setIsListening(false);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (!recognizedText) {
        setInterimText('');
      }
    };

    recognition.start();
  };

  // Native Speech Recognition using @react-native-voice/voice
  const startNativeSpeechRecognition = async () => {
    try {
      console.log('✅ Using @react-native-voice/voice');
      
      setIsRecording(true);
      setIsListening(false); // Will be set to true in onSpeechStart
      setRecognizedText('');
      setInterimText('🎙️ Starting recognition...');

      // Check if voice recognition is available
      const available = await Voice.isAvailable();
      if (!available) {
        throw new Error('Speech recognition is not available on this device');
      }

      // Start voice recognition
      await Voice.start('en-US');

      // Set up timeout
      timeoutRef.current = setTimeout(() => {
        console.log('⏱️ Voice recognition timeout');
        stopRecording();
      }, 30000);

    } catch (error) {
      console.error('❌ Voice recognition error:', error);
      Alert.alert(
        'Speech Recognition Error', 
        'Failed to start speech recognition. Please try again.',
        [{ text: 'OK' }]
      );
      stopRecording();
    }
  };

  const stopRecording = async () => {
    console.log('⏹️ Stopping speech recognition...');
    
    try {
      if (Platform.OS === 'web') {
        // Stop web speech recognition
        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch (error) {
            console.log('Error stopping web recognition:', error);
          }
          recognitionRef.current = null;
        }
      } else {
        // Stop voice recognition
        try {
          await Voice.stop();
          console.log('✅ Voice recognition stopped');
        } catch (error) {
          console.log('Error stopping voice recognition:', error);
        }
      }
    } catch (error) {
      console.error('Error in stopRecording:', error);
    }

    // Clear timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    setIsRecording(false);
    setIsListening(false);
    setInterimText('');
  };

  // Text-to-speech functionality
  const speak = async (text: string) => {
    try {
      if (isSpeaking) {
        Speech.stop();
        setIsSpeaking(false);
        return;
      }

      setIsSpeaking(true);

      const options: Speech.SpeechOptions = {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
        voice: undefined,
        onStart: () => {
          console.log('🔊 Text-to-speech started');
          setIsSpeaking(true);
        },
        onDone: () => {
          console.log('✅ Text-to-speech completed');
          setIsSpeaking(false);
        },
        onStopped: () => {
          console.log('⏹️ Text-to-speech stopped');
          setIsSpeaking(false);
        },
        onError: (error) => {
          console.error('❌ Text-to-speech error:', error);
          setIsSpeaking(false);
        },
      };

      await Speech.speak(text, options);
    } catch (error) {
      console.error('Text-to-speech error:', error);
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    Speech.stop();
    setIsSpeaking(false);
  };

  return {
    isRecording,
    isListening,
    recognizedText,
    interimText,
    startRecording,
    stopRecording,
    isSpeaking,
    speak,
    stopSpeaking,
  };
};