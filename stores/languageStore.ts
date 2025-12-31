import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'en' | 'zh-TW';

interface LanguageStore {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  loadLanguage: () => Promise<void>;
}

const STORAGE_KEY = '@health_language';
const DEFAULT_LANGUAGE: Language = 'en'; // Default is English

export const useLanguageStore = create<LanguageStore>((set, get) => ({
  language: DEFAULT_LANGUAGE,

  setLanguage: async (lang: Language) => {
    set({ language: lang });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  },

  loadLanguage: async () => {
    try {
      const savedLang = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedLang && (savedLang === 'en' || savedLang === 'zh-TW')) {
        set({ language: savedLang as Language });
      } else {
        set({ language: DEFAULT_LANGUAGE });
      }
    } catch (error) {
      console.error('Error loading language:', error);
      set({ language: DEFAULT_LANGUAGE });
    }
  },
}));

