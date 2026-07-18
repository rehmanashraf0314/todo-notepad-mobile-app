import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUser } from '../../services/UserContext';
import { listNotes, listTodos } from '../../services/database';

// Matches the tabBarStyle height set in app/(main)/_layout.jsx.
// The tab bar is position: 'absolute', so screen content has to
// reserve this much space at the bottom itself or it gets covered.
const TAB_BAR_HEIGHT = 100;

export default function ProfileScreen() {
  const { currentUser, setCurrentUser } = useUser();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState({ total: 0, completed: 0, notes: 0 });

  useEffect(() => {
    try {
      const todos = listTodos() || [];
      const notes = listNotes() || [];
      setStats({
        total: todos.length,
        completed: todos.filter((t) => t.completed).length,
        notes: notes.length,
      });
    } catch (e) {
      console.error('Failed to load stats', e);
    }
  }, []);

  const handleLogout = () => {
    Alert.alert('Log out', 'You can log back in with your password.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          setCurrentUser(null);
          router.replace('/');
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="flex-1 px-6 pt-6" style={{ paddingBottom: TAB_BAR_HEIGHT + insets.bottom }}>
        {/* Header */}
        <View className="items-center mb-6">
          <View className="w-20 h-20 rounded-full bg-emerald-100 items-center justify-center mb-3">
            <Text className="text-3xl font-bold text-emerald-700">
              {(currentUser || 'U').charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text className="text-xl font-bold text-slate-900">{currentUser || 'User'}</Text>
        </View>

        {/* Stats */}
        <View className="flex-row gap-3 mb-6">
          <View className="flex-1 bg-emerald-50 rounded-xl p-4 items-center border border-emerald-100">
            <Text className="text-2xl font-bold text-emerald-700">{stats.total}</Text>
            <Text className="text-xs text-slate-500 mt-1">Tasks</Text>
          </View>
          <View className="flex-1 bg-emerald-50 rounded-xl p-4 items-center border border-emerald-100">
            <Text className="text-2xl font-bold text-emerald-700">{stats.completed}</Text>
            <Text className="text-xs text-slate-500 mt-1">Completed</Text>
          </View>
          <View className="flex-1 bg-emerald-50 rounded-xl p-4 items-center border border-emerald-100">
            <Text className="text-2xl font-bold text-emerald-700">{stats.notes}</Text>
            <Text className="text-xs text-slate-500 mt-1">Notes</Text>
          </View>
        </View>

        {/* Settings list */}
        <View className="gap-3">
          <View className="flex-row items-center bg-gray-50 rounded-xl p-4 border border-gray-200">
            <Feather name="info" size={18} color="#059669" />
            <View className="ml-3 flex-1">
              <Text className="text-slate-800 font-semibold">Todo-Notepad</Text>
              <Text className="text-slate-400 text-xs mt-0.5">Version 1.0.0</Text>
            </View>
          </View>

          <View className="flex-row items-center bg-gray-50 rounded-xl p-4 border border-gray-200">
            <Feather name="shield" size={18} color="#059669" />
            <View className="ml-3 flex-1">
              <Text className="text-slate-800 font-semibold">Your data stays on this device</Text>
              <Text className="text-slate-400 text-xs mt-0.5">Tasks and notes are stored locally</Text>
            </View>
          </View>
        </View>

        <View className="flex-1" />

        <TouchableOpacity
          onPress={handleLogout}
          className="flex-row items-center justify-center gap-2 bg-red-50 border border-red-100 py-4 rounded-xl"
        >
          <Feather name="log-out" size={18} color="#ef4444" />
          <Text className="text-red-500 font-bold text-base">Log out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}