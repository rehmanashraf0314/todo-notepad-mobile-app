import { Feather } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser } from '../services/UserContext';
import { getExistingUser, registerUser, resetPassword } from '../services/database';

export default function GatewayScreen() {
  const { setCurrentUser } = useUser(); // 2. Initialize setter

  const router = useRouter();
  const [hasAccount, setHasAccount] = useState(false);
  const [storedUser, setStoredUser] = useState(null);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotPassword, setForgotPassword] = useState('');
  const [confirmForgotPassword, setConfirmForgotPassword] = useState('');
  const [showForgotPw, setShowForgotPw] = useState(false);

  // Form Fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 1. Gateway Check
  useEffect(() => {
    const user = getExistingUser();
    if (user) {
      setHasAccount(true);
      setStoredUser(user);
    }
  }, []);

  // 2. Action Handlers
  const performBiometricAuth = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) return true; // no hardware — allow password-only flow

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) return true; // no biometrics enrolled — allow password-only flow

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify to continue',
        fallbackLabel: 'Use Passcode',
        disableDeviceFallback: false,
      });

      return !!result.success;
    } catch (err) {
      console.error('Biometric auth error', err);
      return false;
    }
  };

  const handleAuth = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      if (hasAccount) {
        // Login Logic
        if (password === storedUser.password) {
          const ok = await performBiometricAuth();
          if (ok) {
            setCurrentUser(storedUser.username); // Save to Context
            router.replace('/todo');
          } else {
            Alert.alert('Authentication failed', 'Biometric verification failed or was cancelled.');
          }
        } else {
          Alert.alert('Error', 'Incorrect password!');
        }
      } else {
        // Registration Logic
        if (!username || !password || !confirmPassword) return Alert.alert('Error', 'Fill all fields');
        if (password !== confirmPassword) return Alert.alert('Error', 'Passwords do not match');
        if (password.length < 3) return Alert.alert('Error', 'Password must be at least 3 characters');

        registerUser(username, password);
        // After registration, try biometric verification (if available). If biometric not available,
        // proceed directly. Use the newly registered username as current user.
        const ok = await performBiometricAuth();
        if (ok) {
          setCurrentUser(username);
          router.replace('/todo');
        } else {
          Alert.alert('Authentication failed', 'Biometric verification failed or was cancelled.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  // 3. Forgot Password Handler
  const handleResetPassword = () => {
    if (!forgotPassword || !confirmForgotPassword) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    if (forgotPassword !== confirmForgotPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (forgotPassword.length < 3) {
      Alert.alert('Error', 'Password must be at least 3 characters');
      return;
    }

    resetPassword(forgotPassword);
    Alert.alert('Success', 'Password reset successfully!');
    setForgotPassword('');
    setConfirmForgotPassword('');
    setShowForgotModal(false);
    setShowForgotPw(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-emerald-50 justify-center px-6">
      {/* Brand mark */}
      <View className="items-center mb-6">
        <View className="w-16 h-16 rounded-2xl bg-emerald-600 items-center justify-center shadow-sm">
          <Feather name="check-square" size={28} color="#ffffff" />
        </View>
      </View>

      <Text className="text-3xl font-bold text-slate-900 text-center mb-2">TODO-NOTEPAD</Text>
      <Text className="text-slate-500 text-center mb-8">
        {hasAccount ? `Welcome back, ${storedUser?.username}!` : 'Hi there, welcome to your notepad!'}
      </Text>

      <View className="gap-4">
        {!hasAccount && (
          <View className="flex-row items-center bg-white px-4 rounded-xl border border-emerald-100">
            <Feather name="user" size={18} color="#059669" />
            <TextInput
              placeholder="Enter your name"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="words"
              className="flex-1 py-3 px-3 text-slate-900"
              placeholderTextColor="#94a3b8"
            />
          </View>
        )}

        <View className="flex-row items-center bg-white px-4 rounded-xl border border-emerald-100">
          <Feather name="lock" size={18} color="#059669" />
          <TextInput
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            className="flex-1 py-3 px-3 text-slate-900"
            placeholderTextColor="#94a3b8"
          />
          <TouchableOpacity onPress={() => setShowPassword((v) => !v)} hitSlop={10}>
            <Feather name={showPassword ? 'eye-off' : 'eye'} size={18} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {!hasAccount && (
          <View className="flex-row items-center bg-white px-4 rounded-xl border border-emerald-100">
            <Feather name="lock" size={18} color="#059669" />
            <TextInput
              placeholder="Confirm password"
              secureTextEntry={!showPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              className="flex-1 py-3 px-3 text-slate-900"
              placeholderTextColor="#94a3b8"
            />
          </View>
        )}

        <TouchableOpacity
          onPress={handleAuth}
          disabled={submitting}
          className={`py-4 rounded-xl mt-4 ${submitting ? 'bg-emerald-300' : 'bg-emerald-600 active:bg-emerald-700'}`}
        >
          <Text className="text-white text-center font-bold text-base">
            {submitting ? 'Please wait…' : hasAccount ? 'Enter Notepad' : 'Create Account'}
          </Text>
        </TouchableOpacity>

        {hasAccount && (
          <TouchableOpacity onPress={() => setShowForgotModal(true)} className="mt-2">
            <Text className="text-emerald-700 text-center font-semibold">Forgot Password?</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Forgot Password Modal */}
      <Modal visible={showForgotModal} transparent animationType="slide">
        <SafeAreaView className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 gap-4">
            <View className="w-12 h-1.5 bg-slate-200 rounded-full self-center mb-1" />
            <Text className="text-2xl font-bold text-slate-900 text-center">Reset Password</Text>
            <Text className="text-slate-600 text-center">Enter your new password</Text>

            <View className="flex-row items-center bg-slate-100 px-4 rounded-xl border border-slate-200">
              <TextInput
                placeholder="New Password"
                secureTextEntry={!showForgotPw}
                value={forgotPassword}
                onChangeText={setForgotPassword}
                className="flex-1 py-3 px-1 text-slate-900"
                placeholderTextColor="#94a3b8"
              />
              <TouchableOpacity onPress={() => setShowForgotPw((v) => !v)} hitSlop={10}>
                <Feather name={showForgotPw ? 'eye-off' : 'eye'} size={18} color="#94a3b8" />
              </TouchableOpacity>
            </View>
            <TextInput
              placeholder="Confirm New Password"
              secureTextEntry={!showForgotPw}
              value={confirmForgotPassword}
              onChangeText={setConfirmForgotPassword}
              className="bg-slate-100 px-4 py-3 rounded-xl border border-slate-200"
              placeholderTextColor="#94a3b8"
            />

            <TouchableOpacity onPress={handleResetPassword} className="bg-emerald-600 py-4 rounded-xl active:bg-emerald-700">
              <Text className="text-white text-center font-bold text-base">Reset Password</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => { setShowForgotModal(false); setShowForgotPw(false); }}
              className="bg-slate-200 py-4 rounded-xl"
            >
              <Text className="text-slate-900 text-center font-bold text-base">Cancel</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}