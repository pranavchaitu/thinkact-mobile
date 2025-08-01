import ContentLibraryScreen from './components/ContentLibraryScreen';
import { StatusBar } from 'expo-status-bar';

import './global.css';

export default function App() {
  return (
    <>
      <ContentLibraryScreen />
      <StatusBar style="auto" />
    </>
  );
}
