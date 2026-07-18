# Todo App with Secure Login and Notes

A polished Expo app built with `expo-router`, `expo-sqlite`, and native authentication support. This project combines a task manager and a notes workspace with secure login, password reset, and smooth navigation.

## Key Features

- Secure login flow with password authentication
- "Forgot Password" support for user recovery
- Biometric authentication via device Face ID / fingerprint
- Todo list with add, edit, delete, due date, and sorting
- Notepad section with unlimited notes and detail pages
- Local persistence using SQLite for todos and notes
- Responsive layout with safe-area support and tab-aware input placement

## Project Structure

- `app/index.jsx` — login screen, registration, password recovery, biometric check
- `app/(main)/todo.jsx` — todo management screen with sorting and due dates
- `app/(main)/notepad.jsx` — note list, add/edit/delete and navigation to note details
- `app/(main)/notepad/[id].jsx` — individual note detail view
- `services/database.js` — SQLite data layer for users, todos, and notes
- `services/UserContext.js` — shared user state across the app

## Installation

Install dependencies locally:

```bash
npm install
```

## Running the App

Start the Expo development server:

```bash
npm start
```

Then choose one of the available targets from the Expo CLI:

- Android emulator
- iOS simulator
- Expo Go
- Web browser

## Useful Scripts

- `npm start` — launch Expo development server
- `npm run android` — open the app on Android
- `npm run ios` — open the app on iOS
- `npm run web` — run the app in a browser
- `npm run lint` — run Expo linting

## Dependencies

This app is built on Expo SDK 54 and includes:

- `expo` / `expo-router`
- `expo-sqlite` for local data storage
- `expo-local-authentication` for biometrics
- `@react-native-community/datetimepicker` for date selection
- `nativewind` for styling
- `react-native-safe-area-context` for layout safety

## Notes for GitHub

This repository is ready to showcase a real mobile-focused productivity app. It demonstrates:

- full-stack local mobile features
- secure access and password recovery
- data persistence in SQLite
- clean routing and navigation
- thoughtful UI layout for tabbed mobile screens

Feel free to customize the branding, add more user profiles, or extend the note and todo features for a full productivity suite.
