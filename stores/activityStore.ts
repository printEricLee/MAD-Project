import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityType } from './runStore';

export interface ActivityRecord {
  id: string;
  activityType: ActivityType;
  distance: number; // in meters
  duration: number; // in seconds
  calories: number; // in kcal
  startTime: number; // timestamp
  endTime: number; // timestamp
  path?: Array<{ latitude: number; longitude: number }>;
  averageSpeed?: number; // in km/h
  maxSpeed?: number; // in km/h
}

interface ActivityStore {
  activities: ActivityRecord[];
  addActivity: (activity: ActivityRecord) => Promise<void>;
  getActivitiesByDate: (date: Date) => ActivityRecord[];
  getActivitiesByDateRange: (startDate: Date, endDate: Date) => ActivityRecord[];
  getWeeklyActivities: (date: Date) => ActivityRecord[];
  getTotalDuration: (activities: ActivityRecord[]) => number;
  getTotalCalories: (activities: ActivityRecord[]) => number;
  loadActivities: () => Promise<void>;
  saveActivities: () => Promise<void>;
}

const STORAGE_KEY = '@activity_records';

export const useActivityStore = create<ActivityStore>((set, get) => ({
  activities: [],

  addActivity: async (activity: ActivityRecord) => {
    set((state) => ({
      activities: [activity, ...state.activities],
    }));
    await get().saveActivities();
  },

  getActivitiesByDate: (date: Date) => {
    const state = get();
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    
    return state.activities.filter((activity) => {
      const activityDate = new Date(activity.startTime);
      const activityDateKey = `${activityDate.getFullYear()}-${String(activityDate.getMonth() + 1).padStart(2, '0')}-${String(activityDate.getDate()).padStart(2, '0')}`;
      return activityDateKey === dateKey;
    });
  },

  getActivitiesByDateRange: (startDate: Date, endDate: Date) => {
    const state = get();
    const startTimestamp = startDate.getTime();
    const endTimestamp = endDate.getTime() + 24 * 60 * 60 * 1000; // Include the entire end date
    
    return state.activities.filter((activity) => {
      return activity.startTime >= startTimestamp && activity.startTime < endTimestamp;
    });
  },

  getWeeklyActivities: (date: Date) => {
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay()); // Start from Sunday
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    return get().getActivitiesByDateRange(startOfWeek, endOfWeek);
  },

  getTotalDuration: (activities: ActivityRecord[]) => {
    return activities.reduce((total, activity) => total + activity.duration, 0);
  },

  getTotalCalories: (activities: ActivityRecord[]) => {
    return activities.reduce((total, activity) => total + activity.calories, 0);
  },

  loadActivities: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const activities = JSON.parse(data);
        set({ activities });
      }
    } catch (error) {
      console.error('Error loading activities:', error);
    }
  },

  saveActivities: async () => {
    try {
      const { activities } = get();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
    } catch (error) {
      console.error('Error saving activities:', error);
    }
  },
}));

