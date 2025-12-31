# Health & Fitness Tracker App

A comprehensive health and fitness tracking mobile application built with React Native and Expo. Track your daily activities, steps, water intake, sleep patterns, food consumption, and running sessions.

## Platform & Technology

- **Platform**: Mobile (iOS & Android)
- **Language**: TypeScript
- **Framework**: React Native
- **Development Tool**: Expo (~54.0.30)
- **React Version**: 19.1.0
- **React Native Version**: 0.81.5
- **Target Platforms**: 
  - iOS (iPhone & iPad)
  - Android (Phone & Tablet)
  - Web (Progressive Web App)

## Features

- 📊 **Activity Tracking**: Monitor daily activities and set goals
- 👟 **Step Counter**: Track your steps with detailed statistics
- 💧 **Water Intake**: Log water consumption with reminders
- 😴 **Sleep Tracker**: Record and analyze sleep patterns
- 🍎 **Food Logging**: Track meals and calorie intake
- 🏃 **Running Sessions**: GPS-based run tracking with maps
- 📈 **Health Reports**: View comprehensive health statistics
- 🌍 **Multi-language Support**: Available in English and Chinese (Traditional)

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or later)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Expo Go app](https://expo.dev/client) on your mobile device (for testing)

## Download & Installation

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/MAD-Project.git
cd MAD-Project
```

### 2. Install Dependencies

```bash
npm install
```

or if you prefer yarn:

```bash
yarn install
```

## How to Use

### Development Mode

#### Start the Development Server

```bash
npm start
```

This will start the Expo development server and display a QR code in your terminal.

#### Run on Your Device

1. **Install Expo Go** on your mobile device:
   - iOS: Download from [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: Download from [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. **Scan the QR code**:
   - iOS: Use the Camera app to scan the QR code
   - Android: Use the Expo Go app to scan the QR code

3. The app will build and load on your device

#### Run on Emulator/Simulator

**Android:**
```bash
npm run android
```

**iOS (macOS only):**
```bash
npm run ios
```

### Offline Development

If you're working without internet:

```bash
npm run start:offline
```

### Development Build

For advanced features requiring native code:

```bash
# Build for Android
npm run build:dev:android

# Build for iOS
npm run build:dev:ios

# Start with dev client
npm run start:dev
```

## Project Structure

```
├── components/       # Reusable UI components
├── screens/         # App screens/pages
├── stores/          # State management (Zustand)
├── services/        # Background services (location, notifications, pedometer)
├── utils/           # Utility functions and helpers
├── locales/         # Internationalization files
├── assets/          # Images, fonts, and other static files
└── App.tsx          # Main app entry point
```

## Key Features Usage

### Setting Goals
1. Navigate to **Profile** > **Goal Settings**
2. Set your daily targets for steps, calories, water intake, and activity time

### Tracking Water Intake
1. Go to the **Water** tab
2. Tap the water type buttons to log consumption
3. Set reminders in **Water Settings**

### Sleep Tracking
1. Open **Sleep Tracker**
2. Log your sleep and wake times
3. View sleep statistics and use the sleep calculator

### Food Logging
1. Navigate to **Food** section
2. Add meals with calorie information
3. View food statistics and daily intake

### Running Sessions
1. Go to **Activities** > **Running**
2. Tap **Start Run** to begin GPS tracking
3. View your route, distance, and pace in real-time
4. Complete the run to see your summary

## Technologies Used

- **React Native** - Mobile framework
- **Expo** - Development platform
- **TypeScript** - Type-safe JavaScript
- **Zustand** - State management
- **React Navigation** - Navigation library
- **Expo Location** - GPS tracking
- **Expo Sensors** - Pedometer functionality
- **Expo Notifications** - Push notifications
- **React Native Maps** - Map integration

## Troubleshooting

### App won't start
- Ensure all dependencies are installed: `npm install`
- Clear Expo cache: `expo start -c`

### GPS not working
- Ensure location permissions are granted in your device settings
- Make sure you're testing on a physical device (GPS doesn't work well on emulators)

### Pedometer not counting steps
- Ensure the app has permission to access motion & fitness data
- Step counting requires a physical device with motion sensors

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions, please open an issue on the GitHub repository.
