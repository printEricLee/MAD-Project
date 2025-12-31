import { useLanguageStore } from '../stores/languageStore';
import { en } from '../locales/en';
import { zhTW } from '../locales/zh-TW';

export type TranslationKey = keyof typeof en;

const translations = {
  en,
  'zh-TW': zhTW,
};

export const useTranslation = () => {
  const language = useLanguageStore((state) => state.language);
  
  const t = (key: TranslationKey): string => {
    return translations[language][key] || key;
  };
  
  return { t, language };
};

// Hook for getting translations outside of components
export const getTranslation = (key: TranslationKey, lang?: 'en' | 'zh-TW'): string => {
  const language = lang || useLanguageStore.getState().language;
  return translations[language][key] || key;
};

