import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SleepRecord {
  date: string; // YYYY-MM-DD format
  start: string; // HH:MM format
  end: string; // HH:MM format
  duration: number; // in minutes
  key: number;
}

interface SleepStore {
  records: SleepRecord[];
  addRecord: (record: Omit<SleepRecord, 'key'>) => void;
  removeRecord: (key: number) => void;
  loadRecords: () => Promise<void>;
  saveRecords: () => Promise<void>;
  clearMockData: (startDate?: string, endDate?: string) => Promise<void>;
  getAverageDuration: () => { averageHours: number; averageMinutes: number };
  getAverageDurationWeek: () => number;
  generateComment: (averageDurationWeek: number) => { level: string; comment: string; levelKey: string; commentKey: string };
}

const STORAGE_KEY = '@sleep_records';

export const useSleepStore = create<SleepStore>((set, get) => ({
  records: [],

  addRecord: async (record) => {
    const state = get();
    const newKey = state.records.length > 0 
      ? Math.max(...state.records.map(r => r.key)) + 1 
      : 1;
    const newRecord: SleepRecord = { ...record, key: newKey };
    const updatedRecords = [...state.records, newRecord].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    set({ records: updatedRecords });
    await get().saveRecords();
  },

  removeRecord: async (key: number) => {
    const state = get();
    const updatedRecords = state.records.filter(record => record.key !== key);
    set({ records: updatedRecords });
    await get().saveRecords();
  },

  loadRecords: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const records = JSON.parse(data);
        // Automatically remove very old records (likely mock data from testing)
        // Keep records from the last 90 days
        const today = new Date();
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(today.getDate() - 90);
        
        const filteredRecords = records.filter(record => {
          const recordDate = new Date(record.date);
          return recordDate >= ninetyDaysAgo;
        });
        
        set({ records: filteredRecords });
        // Save the filtered records back to storage
        if (filteredRecords.length !== records.length) {
          await get().saveRecords();
        }
      }
    } catch (error) {
      console.error('Failed to load sleep records:', error);
    }
  },

  clearMockData: async (startDate?: string, endDate?: string) => {
    try {
      const { records } = get();
      let filteredRecords = records;
      
      if (startDate || endDate) {
        // Clear records within the specified date range
        filteredRecords = records.filter(record => {
          const recordDate = record.date;
          if (startDate && recordDate < startDate) return true;
          if (endDate && recordDate > endDate) return true;
          return false;
        });
      } else {
        // If no date range specified, clear all records (user can manually select which to keep)
        filteredRecords = [];
      }
      
      set({ records: filteredRecords });
      await get().saveRecords();
    } catch (error) {
      console.error('Failed to clear mock data:', error);
    }
  },

  saveRecords: async () => {
    try {
      const { records } = get();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (error) {
      console.error('Failed to save sleep records:', error);
    }
  },

  getAverageDuration: () => {
    const { records } = get();
    if (records.length === 0) {
      return { averageHours: 0, averageMinutes: 0 };
    }
    const totalDuration = records.reduce((sum, record) => sum + record.duration, 0);
    const averageDuration = totalDuration / records.length;
    const averageHours = Math.floor(averageDuration / 60);
    const averageMinutes = Math.round(averageDuration % 60);
    return { averageHours, averageMinutes };
  },

  getAverageDurationWeek: () => {
    const { records } = get();
    const nowDate = new Date();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(nowDate.getDate() - 7);
    oneWeekAgo.setHours(0, 0, 0, 0);
    
    // Group records by date to handle multiple records per day
    const sleepByDate = new Map<string, number>();
    records.forEach(entry => {
      const entryDate = new Date(entry.date);
      if (entryDate >= oneWeekAgo && entryDate <= nowDate) {
        const dateKey = entry.date;
        const existing = sleepByDate.get(dateKey) || 0;
        sleepByDate.set(dateKey, existing + entry.duration);
      }
    });
    
    if (sleepByDate.size === 0) return 0;
    
    // Calculate total duration from grouped records
    const totalDuration = Array.from(sleepByDate.values()).reduce((sum, minutes) => sum + minutes, 0);
    // Divide by actual number of days with records, not fixed 7
    return totalDuration / 60 / sleepByDate.size;
  },

  generateComment: (averageDurationWeek: number) => {
    if (averageDurationWeek === 0) {
      return { level: "-", comment: "-= No sleep data available. =-", levelKey: 'noData', commentKey: 'noDataComment' };
    } else if (averageDurationWeek < 5) {
      return { 
        level: "Bad", 
        comment: "You're not getting enough sleep. Try to go to bed earlier and wake up at the same time every day",
        levelKey: 'bad',
        commentKey: 'badComment'
      };
    } else if (averageDurationWeek < 7) {
      return { 
        level: "Normal", 
        comment: "You're getting a decent amount of sleep, but you could improve it by going to bed earlier and waking up at the same time every day.",
        levelKey: 'normal',
        commentKey: 'normalComment'
      };
    } else if (averageDurationWeek < 9) {
      return { 
        level: "Good", 
        comment: "You're getting a good amount of sleep. Keep up the good work!",
        levelKey: 'good',
        commentKey: 'goodComment'
      };
    } else if (averageDurationWeek <= 10) {
      return { 
        level: "Normal", 
        comment: "You're getting more than enough sleep. Consider reducing your sleep duration to improve your energy levels during the day.",
        levelKey: 'normalTooMuch',
        commentKey: 'normalTooMuchComment'
      };
    } else {
      return { 
        level: "Bad", 
        comment: "You're getting too much sleep. Try to reduce your sleep duration to improve your health and well-being.",
        levelKey: 'badTooMuch',
        commentKey: 'badTooMuchComment'
      };
    }
  },
}));

