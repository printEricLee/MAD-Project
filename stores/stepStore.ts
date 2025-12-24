import { create } from 'zustand';
import { useProfileStore } from './profileStore';

export interface DailyActivityData {
  steps: number;
  distance: number; // in meters
  calories: number; // in kcal
  activityMinutes: number; // in minutes
  totalCaloriesBurned: number; // total calories burned for the day
}

export interface StepData {
  steps: number;
  distance: number; // in meters
  calories: number; // in kcal
  hourlySteps: number[]; // 24-hour array
  dailySteps: { [key: string]: number }; // date -> steps
  dailyActivity: { [key: string]: DailyActivityData }; // date -> full activity data
}

interface StepStore extends StepData {
  updateSteps: (steps: number) => void;
  resetDaily: () => void;
  updateHourlyStep: (hour: number, steps: number) => void;
  updateDailyStep: (date: string, steps: number) => void;
  updateDailyActivity: (date: string, data: DailyActivityData) => void;
  getDailyActivity: (date: string) => DailyActivityData | null;
  calculateStepLength: () => number; // Calculate step length in meters based on height
}

// Default step length (0.7m) when height is not available
const DEFAULT_STEP_LENGTH = 0.7; // meters per step
const STEP_CALORIE_RATIO = 0.04; // kcal per step

/**
 * Calculate step length based on user's height
 * Formula: step length ≈ height × 0.415 (for average walking pace)
 * This is adjusted based on typical biomechanics research
 */
function calculateStepLengthFromHeight(height: number | null): number {
  if (!height || height <= 0) {
    return DEFAULT_STEP_LENGTH;
  }
  // Convert height from cm to meters and calculate step length
  // Average step length is approximately 41.5% of height
  const stepLength = (height / 100) * 0.415;
  // Clamp between reasonable values (0.5m to 1.0m)
  return Math.max(0.5, Math.min(1.0, stepLength));
}

export const useStepStore = create<StepStore>((set, get) => ({
  steps: 0,
  distance: 0,
  calories: 0,
  hourlySteps: new Array(24).fill(0),
  dailySteps: {},
  dailyActivity: {},

  updateSteps: (steps: number) => {
    const { height } = useProfileStore.getState();
    const stepLength = calculateStepLengthFromHeight(height);
    set((state) => ({
      steps,
      distance: steps * stepLength,
      calories: steps * STEP_CALORIE_RATIO,
    }));
  },

  calculateStepLength: () => {
    const { height } = useProfileStore.getState();
    return calculateStepLengthFromHeight(height);
  },

  resetDaily: () =>
    set({
      steps: 0,
      distance: 0,
      calories: 0,
      hourlySteps: new Array(24).fill(0),
    }),

  updateHourlyStep: (hour: number, steps: number) =>
    set((state) => {
      const newHourlySteps = [...state.hourlySteps];
      newHourlySteps[hour] = steps;
      return { hourlySteps: newHourlySteps };
    }),

  updateDailyStep: (date: string, steps: number) =>
    set((state) => ({
      dailySteps: { ...state.dailySteps, [date]: steps },
    })),

  updateDailyActivity: (date: string, data: DailyActivityData) =>
    set((state) => ({
      dailyActivity: { ...state.dailyActivity, [date]: data },
    })),

  getDailyActivity: (date: string) => {
    const state = get();
    return state.dailyActivity[date] || null;
  },
}));

