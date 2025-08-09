import React, { useRef, useImperativeHandle, forwardRef } from 'react';
import { WebView } from 'react-native-webview';
import { View } from 'react-native';

interface SpeechRecognitionWebViewProps {
  onResult?: (text: string) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

export interface SpeechRecognitionWebViewRef {
  startRecognition: () => void;
  stopRecognition: () => void;
}

const SpeechRecognitionWebView = forwardRef<SpeechRecognitionWebViewRef, SpeechRecognitionWebViewProps>(
  ({ onResult, onError, onStart, onEnd }, ref) => {
    const webViewRef = useRef<WebView>(null);

    useImperativeHandle(ref, () => ({
      startRecognition: () => {
        webViewRef.current?.postMessage(JSON.stringify({ action: 'start' }));
      },
      stopRecognition: () => {
        webViewRef.current?.postMessage(JSON.stringify({ action: 'stop' }));
      },
    }));

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Speech Recognition</title>
          <style>
            body { 
              margin: 0; 
              padding: 0; 
              background: transparent;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            .container {
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              background: transparent;
            }
            .status {
              text-align: center;
              color: #333;
              font-size: 16px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="status" id="status">Ready for speech recognition</div>
          </div>
          
          <script>
            let recognition = null;
            let isRecording = false;
            let recognitionTimeout = null;
            
            // Initialize speech recognition
            function initSpeechRecognition() {
              const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
              
              if (!SpeechRecognition) {
                console.error('Speech Recognition not supported');
                sendMessage('error', 'Speech Recognition not supported in this browser');
                return false;
              }
              
              recognition = new SpeechRecognition();
              recognition.continuous = false;
              recognition.interimResults = true;
              recognition.lang = 'en-US';
              recognition.maxAlternatives = 3;
              
              // Additional settings for better reliability
              if ('grammars' in recognition) {
                recognition.grammars = null;
              }
              if ('serviceURI' in recognition) {
                recognition.serviceURI = '';
              }
              
              console.log('🔧 Speech recognition configured:', {
                continuous: recognition.continuous,
                interimResults: recognition.interimResults,
                lang: recognition.lang,
                maxAlternatives: recognition.maxAlternatives
              });
              
              recognition.onstart = () => {
                console.log('🎙️ Speech recognition started');
                isRecording = true;
                document.getElementById('status').textContent = 'Listening... Speak now';
                
                // Set timeout to handle cases where recognition gets stuck
                recognitionTimeout = setTimeout(() => {
                  if (isRecording) {
                    console.log('⏰ Recognition timeout, stopping...');
                    recognition.stop();
                  }
                }, 30000); // 30 seconds timeout
                
                sendMessage('start');
              };
              
              recognition.onresult = (event) => {
                console.log('🔍 Speech recognition result event:', event);
                console.log('📊 Results length:', event.results.length);
                console.log('📍 Result index:', event.resultIndex);
                
                let finalTranscript = '';
                let interimTranscript = '';
                
                for (let i = event.resultIndex; i < event.results.length; i++) {
                  const result = event.results[i];
                  const transcript = result[0].transcript;
                  const confidence = result[0].confidence;
                  
                  console.log(\`📝 Result \${i}: "\${transcript}" (confidence: \${confidence}, final: \${result.isFinal})\`);
                  
                  if (result.isFinal) {
                    finalTranscript += transcript;
                  } else {
                    interimTranscript += transcript;
                  }
                }
                
                if (finalTranscript) {
                  console.log('✅ Final result:', finalTranscript);
                  document.getElementById('status').textContent = 'Recognition complete: ' + finalTranscript;
                  sendMessage('result', finalTranscript);
                } else if (interimTranscript) {
                  console.log('⏳ Interim result:', interimTranscript);
                  document.getElementById('status').textContent = 'Listening: ' + interimTranscript;
                  sendMessage('interim', interimTranscript);
                }
              };
              
              recognition.onend = () => {
                console.log('⏹️ Speech recognition ended');
                isRecording = false;
                
                // Clear timeout
                if (recognitionTimeout) {
                  clearTimeout(recognitionTimeout);
                  recognitionTimeout = null;
                }
                
                document.getElementById('status').textContent = 'Recognition stopped';
                sendMessage('end');
              };
              
              recognition.onerror = (event) => {
                console.error('❌ Speech recognition error:', event.error);
                console.error('📋 Error details:', event);
                isRecording = false;
                
                // Clear timeout
                if (recognitionTimeout) {
                  clearTimeout(recognitionTimeout);
                  recognitionTimeout = null;
                }
                
                document.getElementById('status').textContent = 'Error: ' + event.error;
                
                // Detailed error reporting
                let errorDetails = \`Error: \${event.error}\`;
                if (event.error === 'not-allowed') {
                  errorDetails += ' - Microphone permission denied';
                } else if (event.error === 'no-speech') {
                  errorDetails += ' - No speech detected, try speaking louder or closer to microphone';
                } else if (event.error === 'network') {
                  errorDetails += ' - Network error, check internet connection';
                } else if (event.error === 'audio-capture') {
                  errorDetails += ' - Audio capture failed, check microphone';
                } else if (event.error === 'aborted') {
                  errorDetails += ' - Recognition was aborted';
                }
                
                sendMessage('error', errorDetails);
              };
              
              return true;
            }
            
            // Send message to React Native
            function sendMessage(type, data = null) {
              const message = { type, data };
              if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify(message));
              }
            }
            
            // Handle messages from React Native
            document.addEventListener('message', (event) => {
              handleMessage(event.data);
            });
            
            window.addEventListener('message', (event) => {
              handleMessage(event.data);
            });
            
            function handleMessage(data) {
              try {
                const message = JSON.parse(data);
                
                if (message.action === 'start') {
                  if (!recognition) {
                    if (!initSpeechRecognition()) {
                      return;
                    }
                  }
                  
                  if (!isRecording) {
                    console.log('Starting speech recognition...');
                    recognition.start();
                  }
                } else if (message.action === 'stop') {
                  if (recognition && isRecording) {
                    console.log('Stopping speech recognition...');
                    recognition.stop();
                  }
                }
              } catch (error) {
                console.error('Error handling message:', error);
                sendMessage('error', 'Failed to process message');
              }
            }
            
            // Initialize on load
            window.addEventListener('load', () => {
              console.log('WebView loaded, checking speech recognition support...');
              if (initSpeechRecognition()) {
                document.getElementById('status').textContent = 'Speech recognition ready';
                sendMessage('ready', true);
              } else {
                document.getElementById('status').textContent = 'Speech recognition not supported';
                sendMessage('ready', false);
              }
            });
          </script>
        </body>
      </html>
    `;

    const handleMessage = (event: any) => {
      try {
        const message = JSON.parse(event.nativeEvent.data);
        
        switch (message.type) {
          case 'ready':
            console.log('Speech recognition WebView ready:', message.data);
            break;
          case 'start':
            console.log('Speech recognition started in WebView');
            onStart?.();
            break;
          case 'result':
            console.log('Speech recognition result:', message.data);
            onResult?.(message.data);
            break;
          case 'interim':
            console.log('Speech recognition interim:', message.data);
            // You could add interim result handling here
            break;
          case 'end':
            console.log('Speech recognition ended in WebView');
            onEnd?.();
            break;
          case 'error':
            console.error('Speech recognition error in WebView:', message.data);
            onError?.(message.data);
            break;
        }
      } catch (error) {
        console.error('Error parsing WebView message:', error);
      }
    };

    return (
      <View style={{ width: 0, height: 0, opacity: 0, position: 'absolute' }}>
        <WebView
          ref={webViewRef}
          source={{ html: htmlContent }}
          onMessage={handleMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback={true}
          mixedContentMode="always"
          originWhitelist={['*']}
          style={{ width: 1, height: 1 }}
        />
      </View>
    );
  }
);

SpeechRecognitionWebView.displayName = 'SpeechRecognitionWebView';

export default SpeechRecognitionWebView;