import { Configuration } from 'react-native-msal';

export const msalConfig: Configuration = {
  auth: {
    clientId: '1f93b712-7883-4230-89a5-075505397233',
    authority: 'https://login.microsoftonline.com/cc3e2582-f533-4472-a704-ae6252d12f43',
  },
};

export const loginRequest = {
  scopes: [
    'openid',
    'profile', 
    'email',
    'User.Read',
    'api://346b9a1b-c70f-4de9-8658-9e899da0fd3e/backend-aviation'
  ],
};

export const silentRequest = {
  scopes: [
    'openid',
    'profile',
    'email', 
    'User.Read',
    'api://346b9a1b-c70f-4de9-8658-9e899da0fd3e/backend-aviation'
  ],
  forceRefresh: false,
};