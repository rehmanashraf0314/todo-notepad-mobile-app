import { Feather } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser } from '../../services/UserContext';
import {
  clearCompletedTodos,
  deleteTodo,
  listTodos,
  saveTodo,
  toggleTodoCompleted,
  updateTodo
} from '../../services/database';

// Adjust this to match your actual bottom tab bar height.
// Expo Router default tab bar is typically ~60px on Android.
const TAB_BAR_HEIGHT = 60;

const PRIORITIES = [
  { key: 'low', label: 'Low', color: '#64748b', bg: 'bg-slate-100', text: 'text-slate-600' },
  { key: 'normal', label: 'Normal', color: '#059669', bg: 'bg-emerald-100', text: 'text-emerald-700' },
  { key: 'high', label: 'High', color: '#dc2626', bg: 'bg-red-100', text: 'text-red-600' },
];

const priorityMeta = (key) => PRIORITIES.find((p) => p.key === key) || PRIORITIES[1];

export default function TodoScreen() {
  const { currentUser } = useUser();
  const [todos, setTodos] = useState([]);
  const [inputText, setInputText] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [hasSelectedDate, setHasSelectedDate] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [priority, setPriority] = useState('normal');
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, alphabetic, by-date
  const [statusFilter, setStatusFilter] = useState('active'); // all, active, completed
  const [searchQuery, setSearchQuery] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editDate, setEditDate] = useState(null);
  const [editPriority, setEditPriority] = useState('normal');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showEditDatePicker, setShowEditDatePicker] = useState(false);

  const fetchTodos = () => {
    try {
      const existingTodos = listTodos();
      setTodos(existingTodos || []);
    } catch (error) {
      console.error('Failed to fetch todos:', error);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const visibleTodos = useMemo(() => {
    let list = [...todos];

    if (statusFilter === 'active') list = list.filter((t) => !t.completed);
    if (statusFilter === 'completed') list = list.filter((t) => !!t.completed);

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter((t) => t.task.toLowerCase().includes(q));
    }

    switch (sortBy) {
      case 'oldest':
        return list.sort((a, b) => a.id - b.id);
      case 'alphabetic':
        return list.sort((a, b) => a.task.localeCompare(b.task));
      case 'by-date':
        return list.sort((a, b) => {
          if (!a.due_date && !b.due_date) return b.id - a.id;
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return new Date(a.due_date) - new Date(b.due_date);
        });
      case 'newest':
      default:
        return list.sort((a, b) => b.id - a.id);
    }
  }, [todos, sortBy, statusFilter, searchQuery]);

  const completedCount = todos.filter((t) => t.completed).length;
  const totalCount = todos.length;

  const handleAddTodo = () => {
    if (inputText.trim() === '') return;
    const currentDateTime = new Date().toLocaleString();
    const formattedDate = hasSelectedDate ? selectedDate.toISOString().split('T')[0] : null;

    try {
      saveTodo(inputText.trim(), currentDateTime, formattedDate, priority);
      fetchTodos();
      setInputText('');
      setSelectedDate(new Date());
      setHasSelectedDate(false);
      setPriority('normal');
      Keyboard.dismiss();
    } catch (error) {
      console.error('Failed to save todo:', error);
    }
  };

  const handleToggleComplete = (todo) => {
    try {
      toggleTodoCompleted(todo.id, !todo.completed);
      fetchTodos();
    } catch (error) {
      console.error('Failed to toggle todo:', error);
    }
  };

  const handleDeleteTodo = (id) => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: () => {
          try {
            deleteTodo(id);
            fetchTodos();
          } catch (error) {
            console.error('Failed to delete todo:', error);
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const handleClearCompleted = () => {
    if (completedCount === 0) return;
    Alert.alert('Clear completed', `Remove all ${completedCount} completed task(s)?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          clearCompletedTodos();
          fetchTodos();
        },
      },
    ]);
  };

  const handleEditTodo = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.task);
    setEditDate(todo.due_date ? new Date(todo.due_date) : null);
    setEditPriority(todo.priority || 'normal');
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (!editText.trim()) {
      Alert.alert('Error', 'Task cannot be empty');
      return;
    }

    const formattedDate = editDate ? editDate.toISOString().split('T')[0] : null;

    try {
      updateTodo(editingId, editText.trim(), formattedDate, editPriority);
      fetchTodos();
      setShowEditModal(false);
      setEditingId(null);
      setEditText('');
      setEditDate(null);
    } catch (error) {
      console.error('Failed to update todo:', error);
    }
  };

  const onAddDateChange = (event, date) => {
    if (event.type === 'dismissed') {
      setShowDatePicker(false);
      return;
    }
    const selected = date || selectedDate;
    setSelectedDate(selected);
    setHasSelectedDate(true);
    if (Platform.OS !== 'ios') {
      setShowDatePicker(false);
    }
  };

  const onEditDateChange = (event, date) => {
    if (event.type === 'dismissed') {
      setShowEditDatePicker(false);
      return;
    }
    if (date) {
      setEditDate(date);
    }
    if (Platform.OS !== 'ios') {
      setShowEditDatePicker(false);
    }
  };

  const formatDateDisplay = (dateString) => {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isOverdue = (dueDate, completed) => {
    if (!dueDate || completed) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(dueDate) < today;
  };

  return (
    // edges={['top']} prevents SafeAreaView from also padding the bottom,
    // which conflicts with KeyboardAvoidingView on Android.
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'android' ? TAB_BAR_HEIGHT : 0}
      >
        <View className="flex-1 px-6 pt-6">

          {/* Header */}
          <View className="mb-4">
            <Text className="text-2xl font-bold text-slate-900">
              Hi {currentUser || 'User'} 👋
            </Text>
            <Text className="text-base text-gray-500 mt-1">
              {totalCount === 0
                ? 'Find your work listing here!'
                : `${completedCount} of ${totalCount} tasks completed`}
            </Text>
          </View>

          {/* Progress bar */}
          {totalCount > 0 && (
            <View className="h-2 bg-emerald-50 rounded-full mb-4 overflow-hidden">
              <View
                className="h-2 bg-emerald-500 rounded-full"
                style={{ width: `${Math.round((completedCount / totalCount) * 100)}%` }}
              />
            </View>
          )}

          {/* Search */}
          <View className="flex-row items-center bg-gray-100 rounded-xl px-3 mb-3 border border-gray-200">
            <Feather name="search" size={16} color="#94a3b8" />
            <TextInput
              placeholder="Search tasks..."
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

          {/* Status filter */}
          <View className="mb-3 flex-row gap-2">
            {[
              { key: 'active', label: 'Active' },
              { key: 'completed', label: 'Completed' },
              { key: 'all', label: 'All' },
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                onPress={() => setStatusFilter(option.key)}
                className={`px-3 py-1.5 rounded-lg ${
                  statusFilter === option.key ? 'bg-emerald-600' : 'bg-slate-100'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    statusFilter === option.key ? 'text-white' : 'text-slate-600'
                  }`}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
            <View className="flex-1" />
            {completedCount > 0 && (
              <TouchableOpacity onPress={handleClearCompleted} hitSlop={8}>
                <Text className="text-xs font-semibold text-red-500 mt-1.5">Clear done</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Sort Options */}
          <View className="mb-4 flex-row gap-2 flex-wrap">
            {[
              { key: 'newest', label: 'New First' },
              { key: 'oldest', label: 'Old First' },
              { key: 'alphabetic', label: 'A-Z' },
              { key: 'by-date', label: 'By Date' },
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                onPress={() => setSortBy(option.key)}
                className={`px-3 py-2 rounded-lg ${
                  sortBy === option.key ? 'bg-emerald-100' : 'bg-gray-100'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    sortBy === option.key ? 'text-emerald-700' : 'text-gray-600'
                  }`}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Todo list */}
          <View className="flex-1 mb-4">
            {visibleTodos.length === 0 ? (
              <View className="flex-1 justify-center items-center">
                <Feather name="check-circle" size={40} color="#a7f3d0" />
                <Text className="text-lg text-gray-400 italic text-center mt-3">
                  {todos.length === 0
                    ? 'You have not entered any todos yet'
                    : 'Nothing here — try a different filter'}
                </Text>
              </View>
            ) : (
              <FlatList
                data={visibleTodos}
                keyExtractor={(item) => item.id.toString()}
                style={{ flex: 1 }}
                contentContainerStyle={{ flexGrow: 1, paddingBottom: TAB_BAR_HEIGHT + 5 }}
                showsVerticalScrollIndicator={true}
                keyboardDismissMode="on-drag"
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => {
                  const meta = priorityMeta(item.priority);
                  const overdue = isOverdue(item.due_date, item.completed);
                  return (
                    <View
                      className={`p-4 rounded-xl mb-3 border ${
                        item.completed
                          ? 'bg-emerald-50/60 border-emerald-100'
                          : 'bg-gray-50 border-gray-200/70'
                      }`}
                    >
                      <View className="flex-row items-start gap-3">
                        <TouchableOpacity
                          onPress={() => handleToggleComplete(item)}
                          hitSlop={8}
                          className={`w-6 h-6 rounded-full border-2 items-center justify-center mt-0.5 ${
                            item.completed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'
                          }`}
                        >
                          {!!item.completed && <Feather name="check" size={14} color="#fff" />}
                        </TouchableOpacity>

                        <View className="flex-1">
                          <Text
                            className={`text-base font-medium ${
                              item.completed ? 'text-slate-400 line-through' : 'text-gray-800'
                            }`}
                          >
                            {item.task}
                          </Text>

                          <View className="flex-row items-center flex-wrap gap-2 mt-2">
                            <View className={`px-2 py-0.5 rounded-full ${meta.bg}`}>
                              <Text className={`text-[10px] font-bold ${meta.text}`}>{meta.label}</Text>
                            </View>
                            {item.due_date ? (
                              <Text className={`text-xs font-semibold ${overdue ? 'text-red-500' : 'text-emerald-600'}`}>
                                {overdue ? '⚠ Overdue: ' : 'Due: '}{formatDateDisplay(item.due_date)}
                              </Text>
                            ) : null}
                          </View>
                        </View>

                        <View className="flex-row gap-1.5">
                          <TouchableOpacity
                            onPress={() => handleEditTodo(item)}
                            className="bg-emerald-100 w-9 h-9 rounded-lg items-center justify-center"
                          >
                            <Feather name="edit-2" size={15} color="#059669" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleDeleteTodo(item.id)}
                            className="bg-red-100 w-9 h-9 rounded-lg items-center justify-center"
                          >
                            <Feather name="trash-2" size={15} color="#ef4444" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  );
                }}
              />
            )}
          </View>

          {/* Input row — Fixed at bottom */}
          <View className="gap-3 pb-2" style={{ paddingBottom: Platform.OS === 'android' ? TAB_BAR_HEIGHT + 8 : 24 }}>

            {/* Priority selector */}
            <View className="flex-row gap-2">
              {PRIORITIES.map((p) => (
                <TouchableOpacity
                  key={p.key}
                  onPress={() => setPriority(p.key)}
                  className={`flex-1 py-2 rounded-xl items-center border ${
                    priority === p.key ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 bg-white'
                  }`}
                >
                  <Text className={`text-xs font-bold ${priority === p.key ? 'text-emerald-700' : 'text-gray-500'}`}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Date Picker Display */}
            <View className="flex-row gap-2 items-center">
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                className="flex-1 bg-gray-100 p-3 rounded-xl border border-gray-200 flex-row items-center gap-2"
              >
                <Feather name="calendar" size={16} color="#059669" />
                <Text className="text-base text-gray-700 font-semibold">
                  {hasSelectedDate ? formatDateDisplay(selectedDate.toISOString().split('T')[0]) : 'Add due date (optional)'}
                </Text>
              </TouchableOpacity>
              {hasSelectedDate && (
                <TouchableOpacity onPress={() => setHasSelectedDate(false)} hitSlop={10}>
                  <Feather name="x-circle" size={18} color="#94a3b8" />
                </TouchableOpacity>
              )}
            </View>

            {showDatePicker && (
              <Modal visible={showDatePicker} transparent animationType="slide">
                <SafeAreaView className="flex-1 justify-end bg-black/40">
                  <View className="bg-white p-4 rounded-t-3xl border border-slate-200">
                    <Text className="text-lg font-semibold text-slate-900 mb-3">
                      Select due date
                    </Text>
                    <DateTimePicker
                      value={selectedDate}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
                      onChange={onAddDateChange}
                      style={Platform.OS === 'ios' ? { width: '100%' } : undefined}
                    />
                    <View className="flex-row gap-3 mt-4">
                      <TouchableOpacity
                        onPress={() => setShowDatePicker(false)}
                        className="flex-1 bg-slate-200 py-3 rounded-xl"
                      >
                        <Text className="text-center text-slate-900 font-bold">Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setShowDatePicker(false)}
                        className="flex-1 bg-emerald-600 py-3 rounded-xl"
                      >
                        <Text className="text-center text-white font-bold">Done</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </SafeAreaView>
              </Modal>
            )}

            {/* Text Input & Add Button */}
            <View className="flex-row items-center gap-2">
              <TextInput
                className="flex-1 bg-gray-100 p-4 rounded-xl text-base text-gray-800 border border-gray-200"
                placeholder="Write a new todo..."
                placeholderTextColor="#9ca3af"
                value={inputText}
                onChangeText={setInputText}
                returnKeyType="done"
                onSubmitEditing={handleAddTodo}
                blurOnSubmit={false}
              />
              <TouchableOpacity
                onPress={handleAddTodo}
                className="bg-emerald-600 py-4 px-5 rounded-xl justify-center items-center shadow-sm active:bg-emerald-700"
              >
                <Feather name="plus" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

        </View>
      </KeyboardAvoidingView>

      {/* Edit Modal */}
      <Modal visible={showEditModal} transparent animationType="slide">
        <SafeAreaView className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 gap-4">
            <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-1" />
            <Text className="text-2xl font-bold text-slate-900 text-center">Edit Task</Text>

            {/* Edit Text Input */}
            <TextInput
              className="bg-slate-100 px-4 py-3 rounded-xl border border-slate-200 text-base"
              placeholder="Task description"
              placeholderTextColor="#9ca3af"
              value={editText}
              onChangeText={setEditText}
              multiline
            />

            {/* Edit priority selector */}
            <View className="flex-row gap-2">
              {PRIORITIES.map((p) => (
                <TouchableOpacity
                  key={p.key}
                  onPress={() => setEditPriority(p.key)}
                  className={`flex-1 py-2 rounded-xl items-center border ${
                    editPriority === p.key ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 bg-white'
                  }`}
                >
                  <Text className={`text-xs font-bold ${editPriority === p.key ? 'text-emerald-700' : 'text-gray-500'}`}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Edit Date Picker */}
            <TouchableOpacity
              onPress={() => setShowEditDatePicker(true)}
              className="bg-slate-100 p-4 rounded-xl border border-slate-200 flex-row items-center gap-2"
            >
              <Feather name="calendar" size={16} color="#059669" />
              <Text className="text-base text-gray-700 font-semibold">
                {editDate ? `Due: ${formatDateDisplay(editDate.toISOString().split('T')[0])}` : 'No due date'}
              </Text>
            </TouchableOpacity>

            {showEditDatePicker && (
              <Modal visible={showEditDatePicker} transparent animationType="slide">
                <SafeAreaView className="flex-1 justify-end bg-black/40">
                  <View className="bg-white p-4 rounded-t-3xl border border-slate-200">
                    <Text className="text-lg font-semibold text-slate-900 mb-3">
                      Select due date
                    </Text>
                    <DateTimePicker
                      value={editDate || new Date()}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
                      onChange={onEditDateChange}
                      style={Platform.OS === 'ios' ? { width: '100%' } : undefined}
                    />
                    <View className="flex-row gap-3 mt-4">
                      <TouchableOpacity
                        onPress={() => setShowEditDatePicker(false)}
                        className="flex-1 bg-slate-200 py-3 rounded-xl"
                      >
                        <Text className="text-center text-slate-900 font-bold">Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setShowEditDatePicker(false)}
                        className="flex-1 bg-emerald-600 py-3 rounded-xl"
                      >
                        <Text className="text-center text-white font-bold">Done</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </SafeAreaView>
              </Modal>
            )}

            {/* Action Buttons */}
            <TouchableOpacity onPress={handleSaveEdit} className="bg-emerald-600 py-4 rounded-xl active:bg-emerald-700">
              <Text className="text-white text-center font-bold text-base">Save Changes</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowEditModal(false)} className="bg-slate-200 py-4 rounded-xl">
              <Text className="text-slate-900 text-center font-bold text-base">Cancel</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}