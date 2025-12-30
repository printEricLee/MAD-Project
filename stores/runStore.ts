import { create } from 'zustand';
import { LatLng } from 'react-native-maps';

export type ActivityType = 'running' | 'walking';
export type GoalType = 'distance' | 'calorie' | 'duration';

export interface RunData {
  isRunning: boolean;
  isPaused: boolean;
  activityType: ActivityType;
  distance: number; // in meters
  duration: number; // in seconds
  speed: number; // in km/h
  maxSpeed: number; // in km/h
  calories: number; // in kcal
  path: LatLng[];
  startTime: number | null;
  pauseTime: number | null;
  goalType: GoalType;
  distanceGoal: number; // in meters
  calorieGoal: number; // in kcal
  durationGoal: number; // in seconds
  pauseOnGoal: boolean;
}

interface RunStore extends RunData {
  startRun: (
    goalType: GoalType,
    distanceGoal: number,
    calorieGoal: number,
    durationGoal: number,
    pauseOnGoal: boolean,
    activityType?: ActivityType
  ) => void;
  pauseRun: () => void;
  resumeRun: () => void;
  stopRun: () => void;
  updateLocation: (location: LatLng) => void;
  updateMetrics: (distance: number, duration: number, speed: number, calories: number) => void;
  reset: () => void;
}

const INITIAL_STATE: RunData = {
  isRunning: false,
  isPaused: false,
  activityType: 'running',
  distance: 0,
  duration: 0,
  speed: 0,
  maxSpeed: 0,
  calories: 0,
  path: [],
  startTime: null,
  pauseTime: null,
  goalType: 'distance',
  distanceGoal: 0,
  calorieGoal: 0,
  durationGoal: 0,
  pauseOnGoal: false,
};

export const useRunStore = create<RunStore>((set, get) => ({
  ...INITIAL_STATE,

  startRun: (
    goalType: GoalType,
    distanceGoal: number,
    calorieGoal: number,
    durationGoal: number,
    pauseOnGoal: boolean,
    activityType: ActivityType = 'running'
  ) =>
    set({
      isRunning: true,
      isPaused: false,
      activityType,
      distance: 0,
      duration: 0,
      speed: 0,
      maxSpeed: 0,
      calories: 0,
      path: [],
      startTime: Date.now(),
      pauseTime: null,
      goalType,
      distanceGoal,
      calorieGoal,
      durationGoal,
      pauseOnGoal,
    }),

  pauseRun: () =>
    set((state) => ({
      isPaused: true,
      pauseTime: Date.now(),
    })),

  resumeRun: () =>
    set((state) => {
      const pauseDuration = state.pauseTime ? Date.now() - state.pauseTime : 0;
      const adjustedStartTime = state.startTime ? state.startTime + pauseDuration : Date.now();
      return {
        isPaused: false,
        pauseTime: null,
        startTime: adjustedStartTime,
      };
    }),

  stopRun: () =>
    set({
      isRunning: false,
      isPaused: false,
    }),

  updateLocation: (location: LatLng) =>
    set((state) => ({
      path: [...state.path, location],
    })),

  updateMetrics: (distance: number, duration: number, speed: number, calories: number) =>
    set((state) => ({
      distance,
      duration,
      speed,
      maxSpeed: Math.max(state.maxSpeed, speed),
      calories,
    })),

  reset: () => set(INITIAL_STATE),
}));

