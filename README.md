# Mobilab Shopping List Application

## Goal of the application

This application was developed as a technical assessment for the Mobilab Junior Mobile Software Engineer position. It serves as a demonstration of modern mobile development practices, specifically focusing on state management and automated testing.

The primary objective is to provide a responsive Shopping List experience using Optimistic UI patterns. The app updates the interface instantly for the user while handling server synchronization and error states in the background.

Details:

* Framework: Built with React Native.

* Backend: Integrated with Firebase RestAPI for data persistence.

* Platform Support: Developed and tested exclusively for Android.

    * Note: Development was performed on Linux, which [does not support iOS development](https://reactnative.dev/docs/set-up-your-environment?os=linux&platform=ios).

* Testing: Includes Unit Tests (Jest) and End-to-End (E2E) Tests (Appium).


## How to compile and run the application

For easy installation without building the project locally, an Android `.apk` file is available under the **Releases** section of this repository.  
Download the latest release APK and install it on an Android device/emulator to run the app immediately. [Release1](https://github.com/rehe-papp/mobilab_shopping_list_app/releases/tag/Release1) <------

### Prerequisites & Versioning

This project requires a dual-node setup to maintain compatibility between the React Native build system and the Appium/WebdriverIO testing framework.

* **Application Development:** Node.js **v24**
* **E2E Testing Suite:** Node.js **v22**
* **Java:** JDK 17
* **Android SDK:** API Level 35 (**Android 15.0**)
* **Version Manager:** `nvm` (Node Version Manager) is strongly recommended.
* **[Android Studio](https://developer.android.com/studio)**

---

### Initial Setup

#### Install Node Versions
Ensure you have both required versions installed on your machine:
```bash
nvm install 24
nvm install 22
```

#### Install project dependencies 
Inside the project root folder
```bash
nvm use 24
npm install
```

#### Install and configure Android Studio

For Linux users, follow the
[Official React Native Environment Setup](https://reactnative.dev/docs/set-up-your-environment?os=linux)
to configure Android Studio and SDK paths.

### Compiling and Running the App (Node 24)

Before launching the application, you must configure your backend credentials. The project uses a Firebase REST API, and the connection string is managed via an environment file to keep the codebase secure and portable.
#### Create the .env file

In the root directory of the project, create a file named .env:


### Example .env content
```bash
FIREBASE_BASE_URL=https://your-project-id.firebaseio.com/
```
React Native requires the Metro Bundler (JavaScript) and the Native Build (Gradle) to run simultaneously.
#### Start Metro Bundler

Open Terminal 1:

```bash
nvm use 24
npm start
```
### Build and Launch

Open Terminal 2 (Ensure your Android 15 emulator is already running):

```bash
nvm use 24
npx react-native run-android
```

## How to run tests

### Running Unit tests with Jest

```bash
nvm use 24
npm test
```

### Setting Up & Running E2E Tests (Node 22)

End-to-End tests simulate real user interactions on the emulator using Appium.
#### Appium Environment Setup (First Time Only)

Switch to Node 22 to install the testing infrastructure:
```bash
cd e2e-tests
nvm use 22
npm install
npm install -g appium
appium driver install uiautomator2
```
### Execute the Tests

You will need two terminals open for this:

#### Terminal 1: Start Appium Server
```bash
cd e2e-tests
nvm use 22
appium
```
#### Terminal 2: Run WDIO Test Runner
```bash
cd e2e-tests
nvm use 22
npx wdio run wdio.conf.js
```


## Overall achitecture and structure

### Folder structure

```
root/
├── android/               # Native Android project files (Gradle, Manifest)
├── src/
│   ├── api/               # Firebase RestAPI services and configuration
│   ├── components/        # Reusable UI components (Buttons, List Items)
│   ├── hooks/             # Custom React hooks (Optimistic UI logic & state)
│   ├── models/            # Data models and logic for list item structures
│   ├── screens/           # Main application views (Main Shopping List screen)
│   └── types/             # TypeScript/Flow definitions for props and data
├── __tests__/             # Unit Tests (Jest) - Run with Node 24
├── e2e-tests/             # Appium & WebdriverIO Suite - Run with Node 22
│   ├── specs/             # E2E Test scripts
│   └── wdio.conf.js       # Appium configuration for Android 15
├── package.json           # App dependencies (React Native, Jest)
```

* The API Layer: firebaseApi.ts handles stateless communication with the Firebase REST API.

* The Hook (useShoppingList): Provides the "source of truth" and handles the actual Firebase REST API calls.

* The Screen (ShoppingListScreen): Manages the Optimistic UI state locally to ensure zero-latency.

* The Interaction: Uses callbacks and props to communicate with ShoppingListItem, maintaining a clean "data down, actions up" flow.




## Other

This project took about 16 hours to complete. Most of the time was spent on setting up the project and messing with dependencies. If i had more time, would have done more bug fixes and more testing. I chose React Native, because this was the only platform I had prior experience with. If there are any problems with the setup, or any questions, feel free to contact me.
