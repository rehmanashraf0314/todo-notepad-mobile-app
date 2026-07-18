// app/(main)/_layout.jsx
import { Feather, Octicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

export default function MainLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#059669',   // Emerald green for active tab
        tabBarInactiveTintColor: '#94a3b8', // Soft slate gray for inactive tab
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: 8,
        },
        tabBarStyle: {
          backgroundColor: '#ffffff',
          position: 'absolute',             // Makes it feel integrated with the view
          borderTopWidth: 1,
          borderTopColor: '#f0fdf4',
          height: 100,                       // Balanced modern height
          shadowColor: '#000',              // Subtle shadow elevation
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
          elevation: 5,                     // Android shadow
        },
      }}
    >
      {/* Tab 1: Todo screen */}
      <Tabs.Screen
        name="todo"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ color }) => (
            <Octicons
              name="checklist"
              size={20}
              color={color}
              style={{ marginTop: 6 }}
            />
          ),
        }}
      />

      {/* Tab 2: Notepad screen */}
      <Tabs.Screen
        name="notepad"
        options={{
          title: 'Notepad',
          tabBarIcon: ({ color }) => (
            <Feather
              name="book-open"
              size={20}
              color={color}
              style={{ marginTop: 6 }}
            />
          ),
        }}
      />

      {/* Tab 3: Profile / settings screen */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <Feather
              name="user"
              size={20}
              color={color}
              style={{ marginTop: 6 }}
            />
          ),
        }}
      />

      {/*
        notepad/[id] is the note-detail screen, opened by tapping a note.
        It lives inside app/(main)/notepad/ so Expo Router would otherwise
        add it as its own (blank) tab button. `href: null` hides it from
        the tab bar while still letting router.push('./notepad/id') work,
        and hiding tabBarStyle here stops the floating tab bar from
        covering the Edit/Share/Delete buttons on that screen.
      */}
      <Tabs.Screen
        name="notepad/[id]"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
    </Tabs>
  );
}