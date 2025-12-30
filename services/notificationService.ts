import { Platform } from 'react-native';

// Check if running in Expo Go by trying to access Constants
// If Constants is not available or executionEnvironment is 'storeClient', we're in Expo Go
let isExpoGo: boolean | null = null;

function checkExpoGo(): boolean {
  if (isExpoGo !== null) {
    return isExpoGo;
  }
  
  try {
    const Constants = require('expo-constants');
    // In Expo Go, executionEnvironment is 'storeClient'
    // Also check appOwnership which is 'expo' in Expo Go
    const isStoreClient = Constants.executionEnvironment === 'storeClient';
    const isExpoOwned = Constants.appOwnership === 'expo';
    isExpoGo = isStoreClient || isExpoOwned;
  } catch (error) {
    // If we can't load Constants, assume we're in Expo Go to be safe
    isExpoGo = true;
  }
  
  return isExpoGo;
}

// Early check - if we're in Expo Go, never load the module
const IS_EXPO_GO = checkExpoGo();

// Lazy load notifications module to avoid warnings in Expo Go
let Notifications: any = null;
let notificationsModuleLoaded = false;
let moduleLoadAttempted = false;

async function loadNotificationsModule() {
  // If we're in Expo Go, don't even try to load the module
  // Use early check to prevent any module loading
  if (IS_EXPO_GO) {
    return null;
  }
  
  if (notificationsModuleLoaded) {
    return Notifications;
  }
  
  // Prevent multiple load attempts
  if (moduleLoadAttempted) {
    return Notifications;
  }
  
  moduleLoadAttempted = true;
  
  try {
    // Dynamic import to avoid triggering warnings on module load
    Notifications = await import('expo-notifications');
    notificationsModuleLoaded = true;
    
    // Set notification handler with error handling
    try {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
    } catch (error) {
      // Silently handle error - notifications may not be fully supported
    }
  } catch (error) {
    // Module failed to load
    notificationsModuleLoaded = false;
    return null;
  }
  
  return Notifications;
}

export async function requestNotificationPermissions(): Promise<boolean> {
  // Early exit if in Expo Go - don't even try to load module
  if (IS_EXPO_GO) {
    return false;
  }
  
  try {
    const Notifications = await loadNotificationsModule();
    if (!Notifications) {
      // Notifications not available
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync('water-reminders', {
          name: 'Water Reminders',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#2196F3',
        });
      } catch (error) {
        // Android channel setup may fail in Expo Go - this is expected
      }
    }

    return true;
  } catch (error) {
    // In Expo Go, notifications have limited support - gracefully handle this
    return false;
  }
}

export async function scheduleWaterReminders(reminderIntervalMinutes: number): Promise<void> {
  // Early exit if in Expo Go - don't even try to load module
  if (IS_EXPO_GO) {
    return;
  }
  
  try {
    const Notifications = await loadNotificationsModule();
    if (!Notifications) {
      // Notifications not available
      return;
    }

    await Notifications.cancelAllScheduledNotificationsAsync();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '💧 Time to Drink Water!',
        body: 'Stay hydrated! Remember to drink some water.',
        data: { type: 'water-reminder' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: reminderIntervalMinutes * 60,
        repeats: true,
      },
    });
  } catch (error) {
    // In Expo Go, scheduling may not work - gracefully handle this
    // Silently fail - the user is already aware of the limitation
  }
}

export async function cancelAllReminders(): Promise<void> {
  // Early exit if in Expo Go - don't even try to load module
  if (IS_EXPO_GO) {
    return;
  }
  
  try {
    const Notifications = await loadNotificationsModule();
    if (!Notifications) {
      return;
    }
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    // Silently handle - may fail in Expo Go
  }
}

