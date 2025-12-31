import { useProfileStore } from '../stores/profileStore';

export type ActivityType = 'running' | 'walking';

export interface CalorieCalculationParams {
  activityType: ActivityType;
  duration: number; // in seconds
  distance: number; // in meters
  speed: number; // in km/h
}

/**
 * Calculate calories burned based on activity type, duration, distance, and user profile
 */
export function calculateCalories(params: CalorieCalculationParams): number {
  const { activityType, duration, distance, speed } = params;
  const { age, gender, height, weight, calculateBMR } = useProfileStore.getState();

  // If no profile data, use basic calculation
  if (!age || !gender || !height || !weight) {
    return calculateBasicCalories(activityType, duration, distance, speed);
  }

  const bmr = calculateBMR();
  if (!bmr) {
    return calculateBasicCalories(activityType, duration, distance, speed);
  }

  // MET (Metabolic Equivalent of Task) values
  // Running: varies by speed
  // Walking: varies by speed
  let met = 1.0;

  if (activityType === 'running') {
    // Running MET values based on speed (km/h)
    if (speed < 6.5) met = 6.0; // Slow jog
    else if (speed < 8.0) met = 8.3; // Moderate jog
    else if (speed < 9.5) met = 9.8; // Fast jog
    else if (speed < 11.0) met = 11.0; // Running
    else met = 12.5; // Fast running
  } else if (activityType === 'walking') {
    // Walking MET values based on speed (km/h)
    if (speed < 3.0) met = 2.0; // Slow walk
    else if (speed < 4.5) met = 2.8; // Moderate walk
    else if (speed < 5.5) met = 3.5; // Brisk walk
    else met = 4.3; // Very brisk walk
  }

  // Calculate calories: (MET × BMR × duration in hours)
  const durationInHours = duration / 3600;
  const calories = met * (bmr / 24) * durationInHours;

  return Math.max(0, Math.round(calories));
}

/**
 * Basic calorie calculation when profile data is not available
 */
function calculateBasicCalories(
  activityType: ActivityType,
  duration: number,
  distance: number,
  speed: number
): number {
  // Basic estimation: 1 kcal per 20 meters for running, 1 kcal per 15 meters for walking
  if (activityType === 'running') {
    return Math.round(distance / 20);
  } else {
    return Math.round(distance / 15);
  }
}

/**
 * Calculate calories per minute for a given activity type and speed
 */
export function calculateCaloriesPerMinute(
  activityType: ActivityType,
  speed: number
): number {
  const { age, gender, height, weight, calculateBMR } = useProfileStore.getState();

  if (!age || !gender || !height || !weight) {
    // Basic estimation
    if (activityType === 'running') {
      return speed * 0.8; // Rough estimate
    } else {
      return speed * 0.5; // Rough estimate
    }
  }

  const bmr = calculateBMR();
  if (!bmr) {
    return 0;
  }

  let met = 1.0;
  if (activityType === 'running') {
    if (speed < 6.5) met = 6.0;
    else if (speed < 8.0) met = 8.3;
    else if (speed < 9.5) met = 9.8;
    else if (speed < 11.0) met = 11.0;
    else met = 12.5;
  } else if (activityType === 'walking') {
    if (speed < 3.0) met = 2.0;
    else if (speed < 4.5) met = 2.8;
    else if (speed < 5.5) met = 3.5;
    else met = 4.3;
  }

  // Calories per minute = MET × (BMR / 1440)
  return met * (bmr / 1440);
}

