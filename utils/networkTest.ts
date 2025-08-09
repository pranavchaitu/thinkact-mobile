// Network connectivity testing utilities
import { apiConfig } from '../config/apiConfig';

export const testNetworkConnectivity = async (): Promise<{
  success: boolean;
  message: string;
  details: any;
}> => {
  const results = {
    success: false,
    message: '',
    details: {} as any,
  };

  try {
    console.log('🔍 Testing network connectivity...');
    console.log('📱 Testing URL:', apiConfig.baseUrl);
    
    const startTime = Date.now();
    
    // Try a simple GET request to the API
    const response = await fetch(`${apiConfig.baseUrl}/content-library`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      // Don't use timeout for this test - let it try naturally
    });

    const endTime = Date.now();
    const responseTime = endTime - startTime;

    results.details = {
      url: `${apiConfig.baseUrl}/content-library`,
      status: response.status,
      statusText: response.statusText,
      responseTime: `${responseTime}ms`,
      headers: Object.fromEntries(response.headers.entries()),
    };

    if (response.ok) {
      const data = await response.json();
      results.success = true;
      results.message = `✅ Connection successful! Response time: ${responseTime}ms`;
      results.details.dataReceived = {
        success: data.success,
        dataCount: data.data?.length || 0,
        firstItem: data.data?.[0] ? 'Present' : 'None',
      };
    } else {
      results.message = `❌ Server responded with error: ${response.status} ${response.statusText}`;
    }

  } catch (error: any) {
    results.message = `❌ Network error: ${error.message}`;
    results.details.error = {
      name: error.name,
      message: error.message,
      stack: error.stack?.split('\n').slice(0, 3),
    };

    // Provide specific troubleshooting based on error type
    if (error.name === 'TypeError' && error.message.includes('Network request failed')) {
      results.message += '\n\n🔧 Troubleshooting:\n• Check if backend is running on localhost:3000\n• Verify phone and computer are on same WiFi\n• Try updating the IP address in config';
    }
  }

  return results;
};

// Get current network configuration info
export const getNetworkConfig = () => {
  return {
    apiBaseUrl: apiConfig.baseUrl,
    timeout: apiConfig.timeout,
    retries: apiConfig.retries,
    contentLibraryEndpoint: `${apiConfig.baseUrl}/content-library`,
    environment: process.env.NODE_ENV,
    isDev: __DEV__,
  };
};