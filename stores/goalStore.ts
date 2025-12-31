import { create } from 'zustand';

interface GoalData {
  stepsGoal: number;
  activityMinutesGoal: number;
  caloriesGoal: number;
}

interface GoalStore extends GoalData {
  setStepsGoal: (goal: number) => void;
  setActivityMinutesGoal: (goal: number) => void;
  setCaloriesGoal: (goal: number) => void;
  loadGoals: () => void;
  saveGoals: () => void;
}

const STORAGE_KEY = '@health_goals';

export const useGoalStore = create<GoalStore>((set, get) => ({
  stepsGoal: 4700,
  activityMinutesGoal: 90,
  caloriesGoal: 500,

  setStepsGoal: (goal: number) => set({ stepsGoal: goal }),

  setActivityMinutesGoal: (goal: number) => set({ activityMinutesGoal: goal }),

  setCaloriesGoal: (goal: number) => set({ caloriesGoal: goal }),

  loadGoals: async () => {
    try {
      // In a real app, you would load from AsyncStorage
      // For now, we'll use default values
    } catch (error) {
      console.error('Failed to load goals:', error);
    }
  },

  saveGoals: async () => {
    try {
      // In a real app, you would save to AsyncStorage
      const { stepsGoal, activityMinutesGoal, caloriesGoal } = get();
      // await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ stepsGoal, activityMinutesGoal, caloriesGoal }));
    } catch (error) {
      console.error('Failed to save goals:', error);
    }
  },
}));

