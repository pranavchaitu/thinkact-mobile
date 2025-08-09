// API Configuration for different environments
export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  retries: number;
}

// Environment-specific configurations
const getApiConfig = (): ApiConfig => {
  const isProduction = process.env.NODE_ENV === 'production' || !__DEV__;
  
  if (isProduction) {
    // For production builds, still use localhost since backend is running locally
    // The phone needs to access the computer's localhost via IP
    return {
      baseUrl: process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.102:3000',
      timeout: 60000, // 60 seconds for production - longer timeout
      retries: 3,
    };
  } else {
    return {
      baseUrl: process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.102:3000',
      timeout: 30000, // 30 seconds for development - increased
      retries: 1,
    };
  }
};

export const apiConfig = getApiConfig();

// Content Library API endpoint - matching the working HTML frontend
export const CONTENT_LIBRARY_API = `${apiConfig.baseUrl}/content-library`;

// Utility function to check if API is reachable
export const checkApiHealth = async (): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second health check
    
    // Try to fetch the content library endpoint directly like the HTML frontend
    const response = await fetch(CONTENT_LIBRARY_API, {
      method: 'GET',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    console.warn('API health check failed:', error);
    return false;
  }
};