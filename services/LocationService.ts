import * as Location from 'expo-location';
import { LatLng } from 'react-native-maps';
import { useRunStore } from '../stores/runStore';
import { calculateCalories } from '../utils/calorieCalculator';

class LocationService {
  private subscription: Location.LocationSubscription | null = null;
  private isActive: boolean = false;
  private lastLocation: Location.LocationObject | null = null;
  private totalDistance: number = 0; // in meters

  async start() {
    if (this.isActive) return;

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Location permission not granted');
        return;
      }

      // Check if location services are enabled
      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        console.warn('Location services are not enabled');
        return;
      }

      this.isActive = true;
      this.totalDistance = 0;
      this.lastLocation = null;

      try {
        await Location.enableNetworkProviderAsync();
      } catch (error) {
        console.warn('Failed to enable network provider:', error);
        // Continue anyway, GPS might still work
      }

      this.subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced, // Use Balanced instead of BestForNavigation for better compatibility
          timeInterval: 1000, // 1 second
          distanceInterval: 1, // 1 meter
        },
        (location) => {
          this.handleLocationUpdate(location);
        }
      );
    } catch (error) {
      console.error('Error starting location service:', error);
      this.isActive = false;
      // Don't throw, just log the error
    }
  }

  private handleLocationUpdate(location: Location.LocationObject) {
    try {
      // Validate location data
      if (!location || !location.coords || 
          typeof location.coords.latitude !== 'number' || 
          typeof location.coords.longitude !== 'number' ||
          isNaN(location.coords.latitude) || 
          isNaN(location.coords.longitude)) {
        console.warn('Invalid location data received');
        return;
      }

      const { 
        isRunning, 
        isPaused, 
        startTime, 
        goalType,
        distanceGoal, 
        calorieGoal,
        durationGoal,
        pauseOnGoal, 
        pauseRun 
      } = useRunStore.getState();

      if (!isRunning || isPaused) return;

      const latLng: LatLng = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

    // Calculate distance
    if (this.lastLocation) {
      const distance = this.calculateDistance(
        this.lastLocation.coords.latitude,
        this.lastLocation.coords.longitude,
        location.coords.latitude,
        location.coords.longitude
      );
      this.totalDistance += distance;
    }

    // Update store
    const { updateLocation, updateMetrics } = useRunStore.getState();
    updateLocation(latLng);

    // Calculate duration
    const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;

    // Calculate speed (km/h)
    const speed = location.coords.speed ? location.coords.speed * 3.6 : 0;

    // Calculate calories using profile data and activity type
    const { activityType } = useRunStore.getState();
    const calories = calculateCalories({
      activityType,
      duration,
      distance: this.totalDistance,
      speed,
    });

    updateMetrics(this.totalDistance, duration, speed, calories);

    // Check if goal reached based on goal type
    if (pauseOnGoal) {
      let goalReached = false;
      
      if (goalType === 'distance' && distanceGoal > 0 && this.totalDistance >= distanceGoal) {
        goalReached = true;
      } else if (goalType === 'calorie' && calorieGoal > 0 && calories >= calorieGoal) {
        goalReached = true;
      } else if (goalType === 'duration' && durationGoal > 0 && duration >= durationGoal) {
        goalReached = true;
      }
      
      if (goalReached) {
        pauseRun();
      }
    }

      this.lastLocation = location;
    } catch (error) {
      console.error('Error handling location update:', error);
      // Don't throw, just log the error to prevent crashes
    }
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  stop() {
    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }
    this.isActive = false;
    this.lastLocation = null;
    this.totalDistance = 0;
  }

  async getCurrentLocation(): Promise<LatLng | null> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Location permission not granted');
        return null;
      }

      // Check if location services are enabled
      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        console.warn('Location services are not enabled');
        return null;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced, // Use Balanced instead of BestForNavigation for better compatibility
      });
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.error('Error getting current location:', error);
      // Return default location (Hong Kong) if location cannot be obtained
      return {
        latitude: 22.3193,
        longitude: 114.1694,
      };
    }
  }
}

export const locationService = new LocationService();

