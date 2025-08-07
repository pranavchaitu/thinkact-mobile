import { useState, useRef } from 'react';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Alert } from 'react-native';

interface UseVoiceProps {
  onSpeechResult?: (text: string) => void;
}

export const useVoice = ({ onSpeechResult }: UseVoiceProps = {}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recordingRef = useRef<Audio.Recording | null>(null);

  // Request permissions
  const requestPermissions = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant microphone permissions to use voice input.',
          [{ text: 'OK' }]
        );
        return false;
      }
      return true;
    } catch (error) {
      console.error('Permission error:', error);
      return false;
    }
  };

  // Start voice recording
  const startRecording = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();

      recordingRef.current = recording;
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start voice recording');
    }
  };

  // Stop voice recording
  const stopRecording = async () => {
    try {
      if (!recordingRef.current) return;

      setIsRecording(false);
      await recordingRef.current.stopAndUnloadAsync();
      
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;

      // Since Expo doesn't have built-in speech recognition,
      // we'll simulate it for now. In a real app, you'd send the audio
      // to a service like Google Speech-to-Text, Azure Speech Services, etc.
      if (uri) {
        simulateSpeechRecognition();
      }
    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Error', 'Failed to stop voice recording');
    }
  };

  // Speech recognition implementation
  const simulateSpeechRecognition = () => {
    // For demo purposes, we'll show some sample recognized text
    // In a production app, you would integrate with services like:
    // - Google Speech-to-Text API
    // - Azure Speech Services
    // - AWS Transcribe
    // - AssemblyAI
    // - OpenAI Whisper API
    
    setTimeout(() => {
      const sampleTexts = [
        "What are the safety protocols for aircraft maintenance?",
        "Show me the latest navigation system updates",
        "Explain the fuel efficiency guidelines",
        "How do I check the weather conditions for flight planning?",
        "What are the emergency procedures for ground handling?",
        "Tell me about turbulence management procedures",
        "Show me the crew training requirements",
        "What are the latest regulatory compliance updates?"
      ];
      
      const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
      onSpeechResult?.(randomText);
    }, 1500); // Simulate processing time
  };

  // Real speech recognition integration (commented out - requires API key)
  const processSpeechRecognition = async (audioUri: string) => {
    try {
      // Example for Google Speech-to-Text API:
      /*
      const formData = new FormData();
      formData.append('audio', {
        uri: audioUri,
        type: 'audio/m4a',
        name: 'recording.m4a',
      });

      const response = await fetch('YOUR_SPEECH_API_ENDPOINT', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer YOUR_API_KEY',
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const result = await response.json();
      const transcribedText = result.text || result.transcript;
      
      if (transcribedText) {
        onSpeechResult?.(transcribedText);
      } else {
        Alert.alert('Speech Recognition', 'Could not understand the audio. Please try again.');
      }
      */
      
      // For now, use the simulation
      simulateSpeechRecognition();
    } catch (error) {
      console.error('Speech recognition error:', error);
      Alert.alert('Error', 'Failed to process speech recognition');
    }
  };

  // Text-to-speech functionality
  const speak = async (text: string) => {
    try {
      // Stop any current speech
      if (isSpeaking) {
        Speech.stop();
        setIsSpeaking(false);
        return;
      }

      setIsSpeaking(true);

      // Configure speech options
      const options: Speech.SpeechOptions = {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
        voice: undefined, // Use default voice
        onStart: () => setIsSpeaking(true),
        onDone: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
        onError: (error) => {
          console.error('Speech error:', error);
          setIsSpeaking(false);
          Alert.alert('Error', 'Failed to speak text');
        },
      };

      await Speech.speak(text, options);
    } catch (error) {
      console.error('Failed to speak:', error);
      setIsSpeaking(false);
      Alert.alert('Error', 'Failed to speak text');
    }
  };

  // Stop speaking
  const stopSpeaking = () => {
    Speech.stop();
    setIsSpeaking(false);
  };

  return {
    // Recording states and functions
    isRecording,
    startRecording,
    stopRecording,
    
    // Speaking states and functions
    isSpeaking,
    speak,
    stopSpeaking,
  };
};