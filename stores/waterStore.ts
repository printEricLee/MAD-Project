import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface WaterRecord {
  id: string;
  amount: number; // in ml
  time: Date;
  type?: 'water' | 'tea' | 'coffee' | 'juice' | 'other';
}

export interface WaterSettings {
  dailyGoal: number; // in ml
  cupSize: number; // in ml
  reminderInterval: number; // in minutes
  notificationsEnabled: boolean;
}

interface WaterStore {
  records: WaterRecord[];
  settings: WaterSettings;
  waterIntake: number; // today's total intake in ml
  
  // Records
  addRecord: (record: Omit<WaterRecord, 'id'>) => Promise<void>;
  removeRecord: (id: string) => Promise<void>;
  getTodayRecords: () => WaterRecord[];
  getTodayIntake: () => number;
  
  // Settings
  updateSettings: (settings: Partial<WaterSettings>) => Promise<void>;
  loadSettings: () => Promise<void>;
  saveSettings: () => Promise<void>;
  
  // Data persistence
  loadRecords: () => Promise<void>;
  saveRecords: () => Promise<void>;
}

const STORAGE_KEY_RECORDS = '@water_records';
const STORAGE_KEY_SETTINGS = '@water_settings';

export const useWaterStore = create<WaterStore>((set, get) => ({
  records: [],
  settings: {
    dailyGoal: 2000,
    cupSize: 250,
    reminderInterval: 60,
    notificationsEnabled: true,
  },
  waterIntake: 0,

  addRecord: async (record) => {
    const state = get();
    const newRecord: WaterRecord = {
      ...record,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      time: record.time || new Date(),
    };
    const updatedRecords = [newRecord, ...state.records];
    set({ records: updatedRecords });
    
    // Update today's intake
    const todayIntake = get().getTodayIntake();
    set({ waterIntake: todayIntake });
    
    await get().saveRecords();
  },

  removeRecord: async (id: string) => {
    const state = get();
    const record = state.records.find(r => r.id === id);
    const updatedRecords = state.records.filter(r => r.id !== id);
    set({ records: updatedRecords });
    
    // Update today's intake if the record was from today
    if (record) {
      const recordDate = new Date(record.time);
      const today = new Date();
      if (recordDate.toDateString() === today.toDateString()) {
        const todayIntake = get().getTodayIntake();
        set({ waterIntake: todayIntake });
      }
    }
    
    await get().saveRecords();
  },

  getTodayRecords: () => {
    const state = get();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return state.records.filter(record => {
      const recordDate = new Date(record.time);
      recordDate.setHours(0, 0, 0, 0);
      return recordDate.getTime() === today.getTime();
    });
  },

  getTodayIntake: () => {
    const todayRecords = get().getTodayRecords();
    return todayRecords.reduce((sum, record) => sum + record.amount, 0);
  },

  updateSettings: async (newSettings: Partial<WaterSettings>) => {
    const state = get();
    const updatedSettings = { ...state.settings, ...newSettings };
    set({ settings: updatedSettings });
    await get().saveSettings();
  },

  loadSettings: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY_SETTINGS);
      if (data) {
        const settings = JSON.parse(data);
        set({ settings });
      }
    } catch (error) {
      console.error('Error loading water settings:', error);
    }
  },

  saveSettings: async () => {
    try {
      const state = get();
      await AsyncStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(state.settings));
    } catch (error) {
      console.error('Error saving water settings:', error);
    }
  },

  loadRecords: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY_RECORDS);
      if (data) {
        const records = JSON.parse(data);
        // Convert time strings back to Date objects
        const parsedRecords = records.map((r: any) => ({
          ...r,
          time: new Date(r.time),
        }));
        set({ records: parsedRecords });
        
        // Update today's intake
        const todayIntake = get().getTodayIntake();
        set({ waterIntake: todayIntake });
      }
    } catch (error) {
      console.error('Error loading water records:', error);
    }
  },

  saveRecords: async () => {
    try {
      const state = get();
      await AsyncStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(state.records));
    } catch (error) {
      console.error('Error saving water records:', error);
    }
  },
}));

