import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

WebBrowser.maybeCompleteAuthSession();

interface UserInfo {
  name?: string;
  username?: string;
  idTokenClaims?: {
    name?: string;
    preferred_username?: string;
    email?: string;
    department?: string;
    jobTitle?: string;
  };
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: UserInfo | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  getAccessToken: () => Promise<string | null>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

const clientId = '1f93b712-7883-4230-89a5-075505397233';
const tenantId = 'cc3e2582-f533-4472-a704-ae6252d12f43';

// Use Expo's makeRedirectUri for proper app redirects
const redirectUri = AuthSession.makeRedirectUri({
  preferLocalhost: true,
});

console.log('Redirect URI:', redirectUri);

const discovery = {
  authorizationEndpoint: `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize`,
  tokenEndpoint: `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId,
      scopes: ['openid', 'profile', 'email', 'User.Read', 'api://346b9a1b-c70f-4de9-8658-9e899da0fd3e/backend-aviation'],
      responseType: AuthSession.ResponseType.Code,
      redirectUri,
      usePKCE: true,
      // additionalParameters: {},
    },
    discovery
  );

  useEffect(() => {
    checkStoredAuth();
  }, []);

  useEffect(() => {
    if (response?.type === 'success') {
      const { code } = response.params;
      exchangeCodeForToken(code);
    }
  }, [response]);

  const checkStoredAuth = async () => {
    try {
      const storedToken = await SecureStore.getItemAsync('accessToken');
      const storedUser = await SecureStore.getItemAsync('userAccount');
      
      if (storedToken && storedUser) {
        setAccessToken(storedToken);
        setUser(JSON.parse(storedUser));
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error checking stored auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const exchangeCodeForToken = async (code: string) => {
    try {
      setIsLoading(true);
      
      const tokenResponse = await AuthSession.exchangeCodeAsync(
        {
          clientId,
          code,
          redirectUri,
          extraParams: {
            code_verifier: request?.codeVerifier || '',
          },
        },
        discovery
      );

      if (tokenResponse.accessToken) {
        setAccessToken(tokenResponse.accessToken);
        
        // Get user info from Microsoft Graph
        const userInfo = await fetchUserInfo(tokenResponse.accessToken);
        setUser(userInfo);
        setIsAuthenticated(true);
        
        // Store securely
        await SecureStore.setItemAsync('accessToken', tokenResponse.accessToken);
        await SecureStore.setItemAsync('userAccount', JSON.stringify(userInfo));
        
        if (tokenResponse.refreshToken) {
          await SecureStore.setItemAsync('refreshToken', tokenResponse.refreshToken);
        }
      }
    } catch (error) {
      console.error('Token exchange failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserInfo = async (token: string): Promise<UserInfo> => {
    try {
      const response = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        return {
          name: data.displayName,
          username: data.userPrincipalName,
          idTokenClaims: {
            name: data.displayName,
            preferred_username: data.userPrincipalName,
            email: data.mail || data.userPrincipalName,
            department: data.department,
            jobTitle: data.jobTitle,
          },
        };
      }
    } catch (error) {
      console.error('Failed to fetch user info:', error);
    }
    
    return { name: 'User', username: 'user@aviation.com' };
  };

  const login = async () => {
    try {
      setIsLoading(true);
      const result = await promptAsync();
      
      if (result.type === 'success') {
        // This will be handled by the useEffect that listens to response
        console.log('Login successful, processing...');
      } else if (result.type === 'cancel') {
        throw new Error('Login was cancelled');
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      
      // Clear local state
      setUser(null);
      setIsAuthenticated(false);
      setAccessToken(null);
      
      // Clear stored data
      await SecureStore.deleteItemAsync('userAccount');
      await SecureStore.deleteItemAsync('accessToken');
      await SecureStore.deleteItemAsync('refreshToken');
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const getAccessToken = async (): Promise<string | null> => {
    return accessToken;
  };

  const value: AuthContextType = {
    isAuthenticated,
    user,
    login,
    logout,
    getAccessToken,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};