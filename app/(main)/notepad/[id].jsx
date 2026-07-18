import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, Share, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { deleteNote, getNoteById, toggleNotePinned, updateNote } from '../../../services/database';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [note, setNote] = useState(null);
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadNote = () => {
    try {
      if (!id) return;
      const noteData = getNoteById(parseInt(id));
      if (noteData) {
        setNote(noteData);
        setContent(noteData.content);
      }
    } catch (e) {
      console.error('Failed to load note', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNote();
  }, [id]);

  const handleSave = () => {
    if (!content.trim()) {
      return Alert.alert('Empty', 'Note cannot be empty');
    }
    try {
      updateNote(parseInt(id), content.trim());
      loadNote();
      Alert.alert('Saved', 'Note updated successfully');
      setIsEditing(false);
    } catch (e) {
      console.error('Failed to save note', e);
      Alert.alert('Error', 'Failed to save note');
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Note', 'Are you sure you want to delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          try {
            deleteNote(parseInt(id));
            Alert.alert('Deleted', 'Note deleted successfully', [
              { text: 'OK', onPress: () => router.back() }
            ]);
          } catch (e) {
            console.error('Failed to delete note', e);
            Alert.alert('Error', 'Failed to delete note');
          }
        }
      }
    ]);
  };

  const handleTogglePin = () => {
    if (!note) return;
    toggleNotePinned(note.id, !note.pinned);
    loadNote();
  };

  const handleShare = async () => {
    try {
      await Share.share({ message: content });
    } catch (e) {
      console.error('Failed to share note', e);
    }
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center">
          <Text className="text-slate-400">Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!note) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center px-6">
          <Feather name="file-minus" size={36} color="#cbd5e1" />
          <Text className="text-lg text-slate-600 mt-3">Note not found</Text>
          <TouchableOpacity onPress={() => router.back()} className="mt-4 bg-emerald-600 px-6 py-3 rounded-xl">
            <Text className="text-white font-bold">Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-6">
        {/* Header */}
        <View className="flex-row justify-between items-center mb-4">
          <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-1">
            <Feather name="chevron-left" size={20} color="#059669" />
            <Text className="text-emerald-600 text-base font-semibold">Back</Text>
          </TouchableOpacity>
          <Text className="text-lg font-bold text-slate-900">Note</Text>
          <TouchableOpacity onPress={handleTogglePin} hitSlop={8}>
            <Feather name="bookmark" size={20} color={note.pinned ? '#059669' : '#cbd5e1'} />
          </TouchableOpacity>
        </View>

        {/* Meta */}
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-sm text-gray-500">Created: {note.created_at}</Text>
          <Text className="text-xs text-gray-400">{wordCount} word{wordCount === 1 ? '' : 's'}</Text>
        </View>

        {/* Content */}
        <ScrollView className="flex-1 mb-4">
          {isEditing ? (
            <TextInput
              className="flex-1 bg-gray-100 p-4 rounded-xl text-base border border-gray-200"
              multiline
              value={content}
              onChangeText={setContent}
              placeholder="Edit your note..."
              placeholderTextColor="#9ca3af"
              textAlignVertical="top"
            />
          ) : (
            <Text className="text-base text-gray-800 leading-6">{content}</Text>
          )}
        </ScrollView>

        {/* Action Buttons */}
        <View className="flex-row gap-2">
          {isEditing ? (
            <>
              <TouchableOpacity onPress={handleSave} className="flex-1 bg-emerald-600 px-4 py-3 rounded-xl active:bg-emerald-700">
                <Text className="text-white font-bold text-center">Save</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setIsEditing(false); setContent(note.content); }} className="flex-1 bg-gray-300 px-4 py-3 rounded-xl">
                <Text className="text-slate-800 font-bold text-center">Cancel</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity onPress={() => setIsEditing(true)} className="flex-1 bg-emerald-600 px-4 py-3 rounded-xl active:bg-emerald-700">
                <Text className="text-white font-bold text-center">Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleShare} className="w-14 bg-emerald-100 px-4 py-3 rounded-xl items-center justify-center">
                <Feather name="share-2" size={18} color="#059669" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDelete} className="w-14 bg-red-100 px-4 py-3 rounded-xl items-center justify-center">
                <Feather name="trash-2" size={18} color="#ef4444" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}