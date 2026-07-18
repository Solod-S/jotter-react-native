![Version](https://img.shields.io/badge/Version-1.0-blue.svg?cacheSeconds=2592000)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![runs with React Native](https://img.shields.io/badge/Runs%20with%20RN-000.svg?style=flat-square&logo=react&labelColor=f3f3f3&logoColor=61DAFB)](https://reactnative.dev/)
[![runs with Expo](https://img.shields.io/badge/Runs%20with%20Expo-000.svg?style=flat-square&logo=expo&labelColor=f3f3f3&logoColor=000020)](https://expo.dev/)
[![runs with Expo Router](https://img.shields.io/badge/Runs%20with%20Expo%20Router-000.svg?style=flat-square&logo=expo&labelColor=f3f3f3&logoColor=000020)](https://expo.dev/router)
[![runs with TanStack Query](https://img.shields.io/badge/Runs%20with%20TanStack%20Query-000.svg?style=flat-square&logo=react-query&labelColor=f3f3f3&logoColor=FF4154)](https://tanstack.com/query)
[![runs with SecureStore](https://img.shields.io/badge/Runs%20with%20SecureStore-000.svg?style=flat-square&logo=expo&labelColor=f3f3f3&logoColor=000020)](https://docs.expo.dev/versions/latest/sdk/securestore/)

# Jotter

![Jotter](/assets/images/icon.png)

**Project Description:**

Jotter is a minimal, calm, and content-first mobile app for personal notes. It connects to a Django backend and gives you a fast, distraction-free way to create, read, edit, search, and delete your notes from anywhere.

Key Features:

- **Personal Notes:** Quickly capture ideas, tasks, and thoughts.
- **Categories & Tags:** Organize notes with custom categories and tags.
- **Search & Refresh:** Instantly find notes by title or content and pull-to-refresh the list.
- **JWT Authentication:** Secure login and registration with access/refresh tokens stored in `expo-secure-store`.
- **Minimal UI:** Clean white interface with soft borders and a single indigo accent — no gradients, no noise.

Jotter is designed to stay out of your way so you can focus on what matters: your notes.

**Main Technologies:**

- **React Native:** A popular framework for building cross-platform mobile applications using JavaScript and React.
- **Expo:** A powerful framework and platform for developing React Native applications with a managed workflow and access to native APIs.
- **Expo Router:** File-based routing for React Native, providing simple and predictable navigation.
- **TanStack Query:** Data-fetching and caching library for managing server state, mutations, and synchronization.
- **expo-secure-store:** Secure key-value storage used to keep JWT access and refresh tokens safe.
- **React Native Reanimated:** High-performance animation library for smooth interactions.
- **React Native Gesture Handler:** Native-driven gesture management for responsive touch handling.

## How to Install and Run Your React Native App Using Expo

### Prerequisites

1. **Install Node.js:** Ensure you have Node.js installed. You can download it from [Node.js official website](https://nodejs.org/).
2. **Install a Mobile Emulator or Expo Go App:**
   - Use a simulator/emulator for iOS or Android.
   - Or install the Expo Go app on your mobile device from the App Store or Google Play.

3. **Start the Django Backend:**

   The app expects a running Jotter Django backend.

   ```bash
   cd /Users/serg/Documents/dev/python/jotter-django
   python3.11 -m pipenv install
   python3.11 -m pipenv run python manage.py migrate
   python3.11 -m pipenv run python manage.py runserver
   ```

   Swagger docs will be available at:

   ```text
   http://127.0.0.1:8000/api/docs/
   ```

### Using Git (recommended)

Clone the project from GitHub. Change `myproject` to your project name.

```bash
git clone https://github.com/Solod-S/jotter-react-native.git ./myproject
```

### Using manual download ZIP

1. Download repository.
2. Uncompress to your desired directory.

### Install npm dependencies after installing (Git or manual download)

```bash
cd myproject
npm install
```

### Start

0. **Prepare `.env` file**

   ```bash
   EXPO_PUBLIC_API_URL=http://127.0.0.1:8000
   ```

   Platform-specific tips:
   - iOS Simulator: `http://127.0.0.1:8000`
   - Android Emulator: `http://10.0.2.2:8000`
   - Physical device via Expo Go: use your computer's LAN IP, e.g. `http://192.168.1.10:8000`

1. **Start the Project**

   ```bash
   npm start
   ```

   This uses the local Expo CLI installed in the project. If you prefer `npx`:

   ```bash
   npx expo start
   ```

2. **Open the App on Your Device**
   - Using Expo Go App:
     - Scan the QR code with the Expo Go app.
     - The app will load directly on your device.

   - Using an Emulator:
     - iOS Simulator: press `i` (or run `npm run ios` / `npx expo start --ios`)
     - Android Simulator: press `a` (or run `npm run android` / `npx expo start --android`)

3. **Enjoy Your App!!!**

## Project Structure

```text
app/
├── _layout.js
├── index.js
├── (auth)/
│   ├── _layout.js
│   ├── login.js
│   └── register.js
└── (app)/
    ├── _layout.js
    ├── notes/
    │   ├── index.js
    │   ├── new.js
    │   └── [id].js
    ├── categories.js
    ├── tags.js
    └── settings.js

components/
├── button.js
├── confirm-delete.js
├── empty-state.js
├── entity-list.js
├── error-state.js
├── loading-state.js
├── note-card.js
├── note-form.js
├── rich-html-editor.js
├── status-badge.js
├── tag-chip.js
├── tag-picker.js
└── text-field.js

lib/
├── api/
│   ├── client.js
│   ├── auth.js
│   ├── notes.js
│   ├── categories.js
│   └── tags.js
├── auth/
│   ├── session.js
│   └── storage.js
├── query/
│   └── client.js
└── utils/
    ├── dates.js
    ├── editor-html.js
    ├── html.js
    └── tags.js

hooks/
├── use-auth.js
├── use-categories.js
├── use-notes.js
└── use-tags.js

constants/
└── theme.js
```

## Scripts

| Script            | Description                       |
| ----------------- | --------------------------------- |
| `npm start`       | Start the Expo development server |
| `npm run android` | Start for Android                 |
| `npm run ios`     | Start for iOS                     |
| `npm run web`     | Start for web                     |
| `npm run lint`    | Run ESLint via Expo               |
| `npm test`        | Run unit tests                    |

You can also use `npx expo start`, `npx expo start --android`, and `npx expo start --ios` directly.

## Contributing

Contributions are welcome! If you have any suggestions or improvements, please create a pull request. For major changes, please open an issue first to discuss the changes.

**_NOTE: PLEASE LET ME KNOW IF YOU DISCOVERED ANY BUG OR YOU HAVE ANY SUGGESTIONS_**
