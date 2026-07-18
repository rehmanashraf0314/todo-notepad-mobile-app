import '../global.css'; 
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UserProvider } from '../services/UserContext'; // 1. Import it
import '../services/database'; 

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <UserProvider> 
        <Stack screenOptions={{ headerShown: false }} />
      </UserProvider>
    </SafeAreaProvider>
  );
}