import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUser } from '../../services/UserContext';
import { deleteNote, listNotes, saveNote, toggleNotePinned, updateNote } from '../../services/database';

const TAB_BAR_HEIGHT = 60;

export default function NotepadScreen() {
  const { currentUser } = useUser();
  const [notes, setNotes] = useState([]);
  const [input, setInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const fetchNotes = () => {
    try {
      const existing = listNotes();
      setNotes(existing || []);
    } catch (e) {
      console.error('Failed to load notes', e);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const visibleNotes = useMemo(() => {
    if (!searchQuery.trim()) return notes;
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => n.content.toLowerCase().includes(q));
  }, [notes, searchQuery]);

  const handleAdd = () => {
    const text = input.trim();
    if (!text) return;
    const now = new Date().toLocaleString();
    try {
      saveNote(text, now);
      setInput('');
      fetchNotes();
    } catch (e) {
      console.error('Save failed', e);
    }
  };

  const handleDelete = (id) => {
    Alert.alert('Delete note', 'Delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteNote(id); fetchNotes(); } }
    ]);
  };

  const handleTogglePin = (item) => {
    toggleNotePinned(item.id, !item.pinned);
    fetchNotes();
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setInput(item.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setInput('');
  };

  const saveEdit = () => {
    if (!input.trim()) return Alert.alert('Empty', 'Note cannot be empty');
    updateNote(editingId, input.trim());
    setEditingId(null);
    setInput('');
    fetchNotes();
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : TAB_BAR_HEIGHT}
        className="flex-1"
      >
        <View className="flex-1 px-6 pt-6">
          <Text className="text-2xl font-bold text-slate-900 mb-1">Notepad</Text>
          <Text className="text-sm text-gray-500 mb-4">
            {currentUser ? `Notes for ${currentUser}` : 'Your notes'} · {notes.length} total
          </Text>

          {/* Search */}
          <View className="flex-row items-center bg-gray-100 rounded-xl px-3 mb-4 border border-gray-200">
            <Feather name="search" size={16} color="#94a3b8" />
            <TextInput
              placeholder="Search notes..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              className="flex-1 py-2 px-2 text-slate-800"
              placeholderTextColor="#9ca3af"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={10}>
                <Feather name="x" size={16} color="#94a3b8" />
              </TouchableOpacity>
            )}
          </View>

          {visibleNotes.length === 0 ? (
            <View className="flex-1 justify-center items-center">
              <Feather name="edit-3" size={40} color="#a7f3d0" />
              <Text className="text-lg text-gray-400 italic text-center mt-3">
                {notes.length === 0 ? 'No notes yet — jot something down below' : 'No notes match your search'}
              </Text>
            </View>
          ) : (
            <FlatList
              data={visibleNotes}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={{ paddingBottom: 8 }}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => router.push(`./notepad/${item.id}`)} activeOpacity={0.8}>
                  <View className={`mb-3 p-4 rounded-xl border ${item.pinned ? 'bg-emerald-50 border-emerald-200' : 'bg-gray-50 border-gray-200/70'}`}>
                    <View className="flex-row justify-between items-start">
                      <Text className="text-base text-gray-800 flex-1 pr-2" numberOfLines={4}>
                        {item.content}
                      </Text>
                      <TouchableOpacity onPress={() => handleTogglePin(item)} hitSlop={8}>
                        <Feather name="bookmark" size={18} color={item.pinned ? '#059669' : '#cbd5e1'} />
                      </TouchableOpacity>
                    </View>
                    <View className="flex-row justify-between items-center mt-3">
                      <Text className="text-xs text-gray-400">{item.created_at}</Text>
                      <View className="flex-row gap-2">
                        <TouchableOpacity onPress={() => startEdit(item)} className="w-8 h-8 rounded-lg bg-emerald-100 items-center justify-center">
                          <Feather name="edit-2" size={14} color="#059669" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDelete(item.id)} className="w-8 h-8 rounded-lg bg-red-100 items-center justify-center">
                          <Feather name="trash-2" size={14} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator
              scrollEnabled={visibleNotes.length > 0}
            />
          )}

          {editingId && (
            <View className="flex-row items-center gap-2 mb-2">
              <Feather name="edit-2" size={14} color="#059669" />
              <Text className="text-xs text-emerald-700 font-semibold">Editing note</Text>
              <View className="flex-1" />
              <TouchableOpacity onPress={cancelEdit}>
                <Text className="text-xs text-slate-400 font-semibold">Cancel</Text>
              </TouchableOpacity>
            </View>
          )}

          <View className="flex-row items-center gap-2 mt-1 mb-4" style={{ paddingBottom: insets.bottom > 0 ? insets.bottom : 8 }}>
            <TextInput
              className="flex-1 bg-gray-100 p-4 rounded-xl border border-gray-200"
              placeholder="Write a note..."
              value={input}
              onChangeText={setInput}
              placeholderTextColor="#9ca3af"
              multiline
            />
            {editingId ? (
              <TouchableOpacity onPress={saveEdit} className="bg-emerald-600 px-4 py-3 rounded-xl active:bg-emerald-700">
                <Text className="text-white font-bold">Save</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={handleAdd} className="bg-emerald-600 px-4 py-3 rounded-xl active:bg-emerald-700">
                <Feather name="plus" size={20} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}