# Voice Features Documentation

## Overview
The ThinkAct mobile app now includes voice-to-text and text-to-speech capabilities, similar to ChatGPT's voice features.

## Features Added

### 🎤 Voice Input (Speech-to-Text)
- **Location**: Microphone icon next to the text input field in the chat screen
- **Functionality**: 
  - Tap the microphone icon to start recording
  - Speak your message clearly
  - Tap the microphone again to stop recording
  - Your speech will be converted to text and appear in the input field
  - Press send or edit the text before sending

**Visual Indicators**:
- Microphone icon changes from outline to solid when recording
- Blue background appears on microphone when active
- Red recording indicator banner appears at the top
- "Recording... Tap microphone to stop" message

### 🔊 Voice Output (Text-to-Speech)
- **Location**: Speaker icon on AI assistant messages (next to copy, email, and regenerate buttons)
- **Functionality**:
  - Tap the speaker icon to have the AI message read aloud
  - Icon changes to indicate when speech is active
  - Tap again to stop the speech

**Visual Indicators**:
- Speaker icon changes from outline to solid when speaking
- Color changes to primary theme color when active

## Technical Implementation

### Libraries Used
- `expo-speech`: For text-to-speech functionality
- `expo-av`: For audio recording capabilities

### Permissions Required
- **iOS**: Microphone usage permission (automatically requested)
- **Android**: RECORD_AUDIO permission (automatically requested)

### Current Implementation Status

#### ✅ Completed Features
- Voice input UI with microphone button
- Voice output UI with speaker button
- Audio recording functionality
- Text-to-speech functionality
- Permission handling
- Visual feedback and indicators
- Theme-aware styling

#### 🔄 Demo Mode
Currently, the speech-to-text feature uses demo/simulation mode with pre-defined responses for testing purposes.

#### 🚀 Production Integration
To enable real speech recognition, you can integrate with these services:
- **Google Speech-to-Text API**
- **Azure Speech Services**
- **AWS Transcribe**
- **OpenAI Whisper API**
- **AssemblyAI**

The code structure is ready for integration - simply uncomment and configure the `processSpeechRecognition` function in `hooks/useVoice.ts`.

## Usage Instructions

### For Voice Input:
1. Open the chat screen
2. Tap the microphone icon (next to attach button)
3. Speak your question clearly
4. Tap the microphone again to stop
5. Review the transcribed text
6. Send the message

### For Voice Output:
1. Receive a message from the AI assistant
2. Tap the speaker icon below the message
3. Listen to the message being read aloud
4. Tap the speaker icon again to stop playback

## File Changes Made

### New Files
- `hooks/useVoice.ts` - Custom hook for voice functionality

### Modified Files
- `components/ChatScreen.tsx` - Added voice UI and functionality
- `app.json` - Added microphone permissions
- `package.json` - Added expo-speech and expo-av dependencies

## Customization Options

### Voice Settings
You can customize the text-to-speech in `hooks/useVoice.ts`:
- `language`: Change the speech language
- `pitch`: Adjust voice pitch (0.5 - 2.0)
- `rate`: Adjust speaking rate (0.1 - 2.0)
- `voice`: Select specific voice (iOS/Android specific)

### UI Customization
All icons and styling use the theme system:
- Colors adapt to light/dark mode
- Font sizes respond to accessibility settings
- Icons use the app's design system

## Testing

### To Test Voice Input:
1. Ensure microphone permissions are granted
2. Tap microphone and speak
3. Verify demo text appears in input field

### To Test Voice Output:
1. Send a message to get AI response
2. Tap speaker icon on AI message
3. Verify audio playback works

## Known Limitations

1. **Speech Recognition**: Currently in demo mode - requires API integration for production
2. **Platform Differences**: Voice quality may vary between iOS and Android
3. **Network Dependency**: Real speech recognition will require internet connection
4. **Language Support**: Currently configured for English (US)

## Next Steps for Production

1. Choose and integrate a speech recognition service
2. Add API keys and endpoint configuration
3. Handle network errors and offline states
4. Add support for multiple languages
5. Implement voice activity detection for better UX
6. Add voice settings in the app preferences