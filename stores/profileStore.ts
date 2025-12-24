import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ProfileData {
  age: number | null;
  gender: 'male' | 'female' | null;
  height: number | null; // in cm
  weight: number | null; // in kg
}

interface ProfileStore extends ProfileData {
  setAge: (age: number) => void;
  setGender: (gender: 'male' | 'female') => void;
  setHeight: (height: number) => void;
  setWeight: (weight: number) => void;
  updateProfile: (profile: Partial<ProfileData>) => void;
  calculateBMI: () => number | null;
  calculateBMR: () => number | null;
  loadProfile: () => Promise<void>;
  saveProfile: () => Promise<void>;
}

const STORAGE_KEY = '@health_profile';

const INITIAL_STATE: ProfileData = {
  age: null,
  gender: null,
  height: null,
  weight: null,
};

export const useProfileStore = create<ProfileStore>((set, get) => ({
  ...INITIAL_STATE,

  setAge: (age: number) => set({ age }),

  setGender: (gender: 'male' | 'female') => set({ gender }),

  setHeight: (height: number) => set({ height }),

  setWeight: (weight: number) => set({ weight }),

  updateProfile: (profile: Partial<ProfileData>) => {
    set(profile);
    get().saveProfile();
  },

  calculateBMI: () => {
    const { height, weight } = get();
    if (!height || !weight || height <= 0 || weight <= 0) {
      return null;
    }
    const heightInMeters = height / 100;
    return weight / (heightInMeters * heightInMeters);
  },

  calculateBMR: () => {
    const { age, gender, height, weight } = get();
    if (!age || !gender || !height || !weight) {
      return null;
    }

    // Mifflin-St Jeor Equation
    if (gender === 'male') {
      return 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      return 10 * weight + 6.25 * height - 5 * age - 161;
    }
  },

  loadProfile: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const profile = JSON.parse(data);
        set(profile);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  },

  saveProfile: async () => {
    try {
      const { age, gender, height, weight } = get();
      const profile = { age, gender, height, weight };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  },
}));

