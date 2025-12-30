import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeScreen } from './screens/HomeScreen';
import { ActivityRecordsScreen } from './screens/ActivityRecordsScreen';
import { FoodScreen } from './screens/FoodScreen';
import { StepDetailScreen } from './screens/StepDetailScreen';
import { StepDayDetailScreen } from './screens/StepDayDetailScreen';
import { StepStatisticsScreen } from './screens/StepStatisticsScreen';
import { AboutStepsScreen } from './screens/AboutStepsScreen';
import { DailyActivityScreen } from './screens/DailyActivityScreen';
import { AllActivitiesScreen } from './screens/AllActivitiesScreen';
import { ActivityResultsScreen } from './screens/ActivityResultsScreen';
import { RunStartScreen } from './screens/RunStartScreen';
import { RunSessionScreen } from './screens/RunSessionScreen';
import { RunSummaryScreen } from './screens/RunSummaryScreen';
import { ActivityDetailScreen } from './screens/ActivityDetailScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { GoalSettingScreen } from './screens/GoalSettingScreen';
import { StepsGoalScreen } from './screens/StepsGoalScreen';
import { ActivityTimeGoalScreen } from './screens/ActivityTimeGoalScreen';
import { CaloriesGoalScreen } from './screens/CaloriesGoalScreen';
import { AddFoodScreen } from './screens/AddFoodScreen';
import { FoodStatisticsScreen } from './screens/FoodStatisticsScreen';
import { SleepCalculatorScreen } from './screens/SleepCalculatorScreen';
import { SleepTrackerScreen } from './screens/SleepTrackerScreen';
import { WaterReminderScreen } from './screens/WaterReminderScreen';
import { WaterHistoryScreen } from './screens/WaterHistoryScreen';
import { WaterSettingScreen } from './screens/WaterSettingScreen';
import { HealthReportScreen } from './screens/HealthReportScreen';
import { useProfileStore } from './stores/profileStore';
import { useLanguageStore } from './stores/languageStore';
import { useTranslation } from './utils/i18n';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Main Tab Navigator
function MainTabs() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          } else {
            iconName = 'ellipse-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#FFF',
          borderTopWidth: 1,
          borderTopColor: '#F0F0F0',
          height: 60 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeScreen}
        options={{ tabBarLabel: t('home') }}
      />
      <Tab.Screen 
        name="ProfileTab" 
        component={ProfileScreen}
        options={{ tabBarLabel: t('profile') }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const loadProfile = useProfileStore((state) => state.loadProfile);
  const loadLanguage = useLanguageStore((state) => state.loadLanguage);

  useEffect(() => {
    loadLanguage();
    loadProfile();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#FFF' },
          }}
        >
        {/* Main Tabs */}
        <Stack.Screen name="MainTabs" component={MainTabs} />
        
        {/* Other Screens */}
        <Stack.Screen name="StepDetail" component={StepDetailScreen} />
        <Stack.Screen name="StepDayDetail" component={StepDayDetailScreen} />
        <Stack.Screen name="StepStatistics" component={StepStatisticsScreen} />
        <Stack.Screen name="AboutSteps" component={AboutStepsScreen} />
        <Stack.Screen name="DailyActivity" component={DailyActivityScreen} />
        <Stack.Screen name="ActivityResults" component={ActivityResultsScreen} />
        <Stack.Screen name="AllActivities" component={AllActivitiesScreen} />
        <Stack.Screen name="ActivityDetail" component={ActivityDetailScreen} />
        <Stack.Screen name="RunStart" component={RunStartScreen} />
        <Stack.Screen name="RunSession" component={RunSessionScreen} />
        <Stack.Screen name="RunSummary" component={RunSummaryScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="GoalSetting" component={GoalSettingScreen} />
        <Stack.Screen name="StepsGoal" component={StepsGoalScreen} />
        <Stack.Screen name="ActivityTimeGoal" component={ActivityTimeGoalScreen} />
        <Stack.Screen name="CaloriesGoal" component={CaloriesGoalScreen} />
        <Stack.Screen name="Food" component={FoodScreen} />
        <Stack.Screen name="AddFood" component={AddFoodScreen} />
        <Stack.Screen name="FoodStatistics" component={FoodStatisticsScreen} />
        <Stack.Screen name="SleepCalculator" component={SleepCalculatorScreen} />
        <Stack.Screen name="SleepTracker" component={SleepTrackerScreen} />
        <Stack.Screen name="WaterReminder" component={WaterReminderScreen} />
        <Stack.Screen name="WaterHistory" component={WaterHistoryScreen} />
        <Stack.Screen name="WaterSetting" component={WaterSettingScreen} />
        <Stack.Screen name="HealthReport" component={HealthReportScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
