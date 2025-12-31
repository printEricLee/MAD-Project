import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTranslation } from '../utils/i18n';

export interface FoodItem {
  id: string;
  name: string;
  calories: number; // kcal
  carbs: number; // grams
  fat: number; // grams
  protein: number; // grams
  amount?: number; // serving size
  unit?: string; // unit (e.g., "serving", "g")
  mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  timestamp: number;
}

export interface DailyFoodData {
  date: string; // YYYY-MM-DD
  foods: FoodItem[];
  totalCalories: number;
  totalCarbs: number;
  totalFat: number;
  totalProtein: number;
}

export interface CustomFood {
  id: string;
  name: string;
  calories: number; // per 100g or per unit
  carbs: number;
  fat: number;
  protein: number;
  unit: string; // e.g., "100g", "1 piece", "1 serving"
  isCustom: boolean;
}

interface FoodStore {
  dailyFoods: { [date: string]: DailyFoodData };
  customFoods: CustomFood[]; // User's custom food database
  calorieGoal: number;
  setCalorieGoal: (goal: number) => void;
  addFood: (food: FoodItem, date?: Date) => Promise<void>;
  removeFood: (foodId: string, date?: Date) => Promise<void>;
  addCustomFood: (food: Omit<CustomFood, 'id' | 'isCustom'>) => Promise<void>;
  updateCustomFood: (id: string, food: Partial<CustomFood>) => Promise<void>;
  deleteCustomFood: (id: string) => Promise<void>;
  getDailyFoods: (date: Date) => DailyFoodData;
  getCalorieRange: () => { min: number; max: number };
  loadFoods: () => Promise<void>;
  saveFoods: () => Promise<void>;
}

const STORAGE_KEY = '@health_foods';
const DEFAULT_CALORIE_GOAL = 2000;

export const useFoodStore = create<FoodStore>((set, get) => ({
  dailyFoods: {},
  customFoods: [],
  calorieGoal: DEFAULT_CALORIE_GOAL,

  setCalorieGoal: (goal: number) => {
    set({ calorieGoal: goal });
    get().saveFoods();
  },

  addFood: async (food: FoodItem, date?: Date) => {
    // Validate food data
    if (!food || !food.id || !food.name) {
      console.error('Invalid food data:', food);
      return;
    }

    // Sanitize numeric values
    const calories = Math.max(0, Number(food.calories) || 0);
    const carbs = Math.max(0, Number(food.carbs) || 0);
    const fat = Math.max(0, Number(food.fat) || 0);
    const protein = Math.max(0, Number(food.protein) || 0);

    if (isNaN(calories) || isNaN(carbs) || isNaN(fat) || isNaN(protein) ||
        !isFinite(calories) || !isFinite(carbs) || !isFinite(fat) || !isFinite(protein)) {
      console.error('Invalid numeric values in food:', food);
      return;
    }

    const targetDate = date || new Date();
    const dateKey = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`;
    
    const state = get();
    const dailyData = state.dailyFoods[dateKey] || {
      date: dateKey,
      foods: [],
      totalCalories: 0,
      totalCarbs: 0,
      totalFat: 0,
      totalProtein: 0,
    };

    // Create sanitized food item
    const sanitizedFood: FoodItem = {
      ...food,
      calories,
      carbs,
      fat,
      protein,
      name: food.name.trim() || getTranslation('unknownFood'),
    };

    dailyData.foods.push(sanitizedFood);
    dailyData.totalCalories = Math.max(0, (dailyData.totalCalories || 0) + calories);
    dailyData.totalCarbs = Math.max(0, (dailyData.totalCarbs || 0) + carbs);
    dailyData.totalFat = Math.max(0, (dailyData.totalFat || 0) + fat);
    dailyData.totalProtein = Math.max(0, (dailyData.totalProtein || 0) + protein);

    set((state) => ({
      dailyFoods: {
        ...state.dailyFoods,
        [dateKey]: dailyData,
      },
    }));

    await get().saveFoods();
  },

  removeFood: async (foodId: string, date?: Date) => {
    if (!foodId) return;

    const targetDate = date || new Date();
    const dateKey = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`;
    
    const state = get();
    const dailyData = state.dailyFoods[dateKey];
    if (!dailyData) return;

    const foodIndex = dailyData.foods.findIndex((f) => f.id === foodId);
    if (foodIndex === -1) return;

    const removedFood = dailyData.foods[foodIndex];
    dailyData.foods.splice(foodIndex, 1);
    
    // Sanitize values before subtraction
    const calories = Math.max(0, Number(removedFood.calories) || 0);
    const carbs = Math.max(0, Number(removedFood.carbs) || 0);
    const fat = Math.max(0, Number(removedFood.fat) || 0);
    const protein = Math.max(0, Number(removedFood.protein) || 0);

    dailyData.totalCalories = Math.max(0, (dailyData.totalCalories || 0) - calories);
    dailyData.totalCarbs = Math.max(0, (dailyData.totalCarbs || 0) - carbs);
    dailyData.totalFat = Math.max(0, (dailyData.totalFat || 0) - fat);
    dailyData.totalProtein = Math.max(0, (dailyData.totalProtein || 0) - protein);

    set((state) => ({
      dailyFoods: {
        ...state.dailyFoods,
        [dateKey]: dailyData,
      },
    }));

    await get().saveFoods();
  },

  getDailyFoods: (date: Date) => {
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const state = get();
    return (
      state.dailyFoods[dateKey] || {
        date: dateKey,
        foods: [],
        totalCalories: 0,
        totalCarbs: 0,
        totalFat: 0,
        totalProtein: 0,
      }
    );
  },

  addCustomFood: async (food: Omit<CustomFood, 'id' | 'isCustom'>) => {
    // Validate food data
    if (!food || !food.name || !food.name.trim()) {
      console.error('Invalid custom food data: name is required');
      return;
    }

    // Sanitize numeric values
    const calories = Math.max(0, Number(food.calories) || 0);
    const carbs = Math.max(0, Number(food.carbs) || 0);
    const fat = Math.max(0, Number(food.fat) || 0);
    const protein = Math.max(0, Number(food.protein) || 0);

    if (isNaN(calories) || isNaN(carbs) || isNaN(fat) || isNaN(protein) ||
        !isFinite(calories) || !isFinite(carbs) || !isFinite(fat) || !isFinite(protein)) {
      console.error('Invalid numeric values in custom food:', food);
      return;
    }

    const customFood: CustomFood = {
      name: food.name.trim(),
      calories,
      carbs,
      fat,
      protein,
      unit: food.unit?.trim() || getTranslation('grams100'),
      id: `custom_${Date.now()}_${Math.random()}`,
      isCustom: true,
    };
    set((state) => ({
      customFoods: [...state.customFoods, customFood],
    }));
    await get().saveFoods();
  },

  updateCustomFood: async (id: string, food: Partial<CustomFood>) => {
    if (!id) return;

    set((state) => ({
      customFoods: state.customFoods.map((f) => {
        if (f.id === id) {
          // Sanitize updated values
          const updated: Partial<CustomFood> = {};
          if (food.name !== undefined) {
            updated.name = food.name.trim() || f.name;
          }
          if (food.calories !== undefined) {
            const calories = Math.max(0, Number(food.calories) || 0);
            updated.calories = isNaN(calories) || !isFinite(calories) ? f.calories : calories;
          }
          if (food.carbs !== undefined) {
            const carbs = Math.max(0, Number(food.carbs) || 0);
            updated.carbs = isNaN(carbs) || !isFinite(carbs) ? f.carbs : carbs;
          }
          if (food.fat !== undefined) {
            const fat = Math.max(0, Number(food.fat) || 0);
            updated.fat = isNaN(fat) || !isFinite(fat) ? f.fat : fat;
          }
          if (food.protein !== undefined) {
            const protein = Math.max(0, Number(food.protein) || 0);
            updated.protein = isNaN(protein) || !isFinite(protein) ? f.protein : protein;
          }
          if (food.unit !== undefined) {
            updated.unit = food.unit.trim() || f.unit;
          }
          return { ...f, ...updated };
        }
        return f;
      }),
    }));
    await get().saveFoods();
  },

  deleteCustomFood: async (id: string) => {
    set((state) => ({
      customFoods: state.customFoods.filter((f) => f.id !== id),
    }));
    await get().saveFoods();
  },

  getCalorieRange: () => {
    const goal = get().calorieGoal;
    const min = Math.round(goal * 0.9); // 90% of goal
    const max = Math.round(goal * 1.1); // 110% of goal
    return { min, max };
  },

  loadFoods: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        
        // Validate and sanitize loaded data
        const dailyFoods = parsed.dailyFoods || {};
        const customFoods = parsed.customFoods || [];
        const calorieGoal = Number(parsed.calorieGoal) || DEFAULT_CALORIE_GOAL;

        // Sanitize dailyFoods
        const sanitizedDailyFoods: { [date: string]: DailyFoodData } = {};
        Object.keys(dailyFoods).forEach((dateKey) => {
          const dailyData = dailyFoods[dateKey];
          if (dailyData && Array.isArray(dailyData.foods)) {
            sanitizedDailyFoods[dateKey] = {
              date: dateKey,
              foods: dailyData.foods.filter((food: any) => 
                food && food.id && food.name && 
                typeof food.calories === 'number' && isFinite(food.calories) &&
                typeof food.carbs === 'number' && isFinite(food.carbs) &&
                typeof food.fat === 'number' && isFinite(food.fat) &&
                typeof food.protein === 'number' && isFinite(food.protein)
              ).map((food: any) => ({
                ...food,
                calories: Math.max(0, Number(food.calories) || 0),
                carbs: Math.max(0, Number(food.carbs) || 0),
                fat: Math.max(0, Number(food.fat) || 0),
                protein: Math.max(0, Number(food.protein) || 0),
              })),
              totalCalories: Math.max(0, Number(dailyData.totalCalories) || 0),
              totalCarbs: Math.max(0, Number(dailyData.totalCarbs) || 0),
              totalFat: Math.max(0, Number(dailyData.totalFat) || 0),
              totalProtein: Math.max(0, Number(dailyData.totalProtein) || 0),
            };
          }
        });

        // Sanitize customFoods
        const sanitizedCustomFoods = customFoods
          .filter((food: any) => 
            food && food.id && food.name && food.name.trim() &&
            typeof food.calories === 'number' && isFinite(food.calories) &&
            typeof food.carbs === 'number' && isFinite(food.carbs) &&
            typeof food.fat === 'number' && isFinite(food.fat) &&
            typeof food.protein === 'number' && isFinite(food.protein)
          )
          .map((food: any) => ({
            ...food,
            name: food.name.trim(),
            calories: Math.max(0, Number(food.calories) || 0),
            carbs: Math.max(0, Number(food.carbs) || 0),
            fat: Math.max(0, Number(food.fat) || 0),
            protein: Math.max(0, Number(food.protein) || 0),
            unit: food.unit?.trim() || getTranslation('grams100'),
            isCustom: true,
          }));

        set({
          dailyFoods: sanitizedDailyFoods,
          customFoods: sanitizedCustomFoods,
          calorieGoal: Math.max(0, isNaN(calorieGoal) || !isFinite(calorieGoal) ? DEFAULT_CALORIE_GOAL : calorieGoal),
        });
      }
    } catch (error) {
      console.error('Error loading foods:', error);
      // Reset to defaults on error
      set({
        dailyFoods: {},
        customFoods: [],
        calorieGoal: DEFAULT_CALORIE_GOAL,
      });
    }
  },

  saveFoods: async () => {
    try {
      const { dailyFoods, customFoods, calorieGoal } = get();
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ dailyFoods, customFoods, calorieGoal })
      );
    } catch (error) {
      console.error('Error saving foods:', error);
    }
  },
}));

