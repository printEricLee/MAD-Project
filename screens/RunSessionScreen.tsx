import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Polyline, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRunStore } from '../stores/runStore';
import { locationService } from '../services/LocationService';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { Ionicons } from '@expo/vector-icons';
import { LatLng } from 'react-native-maps';
import { GoalType, ActivityType } from '../stores/runStore';
import { useTranslation } from '../utils/i18n';

const { width, height } = Dimensions.get('window');

export const RunSessionScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const { t, language } = useTranslation();
  const {
    goalType: routeGoalType,
    distanceGoal: routeDistanceGoal,
    calorieGoal: routeCalorieGoal,
    durationGoal: routeDurationGoal,
    pauseOnGoal,
    activityType: routeActivityType,
  } = route.params || {};
  const {
    isRunning,
    isPaused,
    distance,
    duration,
    speed,
    calories,
    path,
    goalType,
    distanceGoal,
    calorieGoal,
    durationGoal,
    startRun,
    pauseRun,
    resumeRun,
    stopRun,
  } = useRunStore();
  const mapRef = useRef<MapView>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Helper function to update duration every second
  const startDurationTimer = () => {
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
    }
    durationIntervalRef.current = setInterval(() => {
      const state = useRunStore.getState();
      if (state.isRunning && !state.isPaused && state.startTime) {
        const currentDuration = Math.floor((Date.now() - state.startTime) / 1000);
        const { activityType } = state;
        const { calculateCalories } = require('../utils/calorieCalculator');
        const updatedCalories = calculateCalories({
          activityType,
          duration: currentDuration,
          distance: state.distance,
          speed: state.speed,
        });
        state.updateMetrics(state.distance, currentDuration, state.speed, updatedCalories);
      }
    }, 1000);
  };

  const stopDurationTimer = () => {
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
  };

  useEffect(() => {
    // Start the run
    try {
      startRun(
        (routeGoalType || 'distance') as GoalType,
        routeDistanceGoal || 0,
        routeCalorieGoal || 0,
        routeDurationGoal || 0,
        pauseOnGoal || false,
        (routeActivityType || 'running') as ActivityType
      );
      
      // Get initial location and zoom to it
      locationService.getCurrentLocation()
        .then((location) => {
          if (location && mapRef.current) {
            mapRef.current.animateToRegion(
              {
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              },
              500
            );
          }
        })
        .catch((error) => {
          console.error('Error getting initial location:', error);
        });
      
      // Start location service with error handling
      locationService.start().catch((error) => {
        console.error('Error starting location service:', error);
        // Continue even if location service fails
      });
      
      startDurationTimer();
    } catch (error) {
      console.error('Error starting run:', error);
      // Navigate back if there's an error
      navigation.goBack();
    }

    return () => {
      stopDurationTimer();
      try {
        locationService.stop();
      } catch (error) {
        console.error('Error stopping location service:', error);
      }
      stopRun();
    };
  }, []);

  // Restart timer when pause/resume state changes
  useEffect(() => {
    if (isRunning && !isPaused) {
      startDurationTimer();
    } else {
      stopDurationTimer();
    }
  }, [isRunning, isPaused]);

  useEffect(() => {
    // Update map region when location changes
    if (path.length > 0 && mapRef.current) {
      const lastLocation = path[path.length - 1];
      // Calculate appropriate zoom level based on path distance
      let latitudeDelta = 0.01;
      let longitudeDelta = 0.01;
      
      if (path.length > 1) {
        // Calculate bounding box
        const lats = path.map(p => p.latitude);
        const lngs = path.map(p => p.longitude);
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);
        
        latitudeDelta = Math.max(0.01, (maxLat - minLat) * 1.5);
        longitudeDelta = Math.max(0.01, (maxLng - minLng) * 1.5);
        
        // Cap the zoom level
        latitudeDelta = Math.min(latitudeDelta, 0.1);
        longitudeDelta = Math.min(longitudeDelta, 0.1);
      }
      
      mapRef.current.animateToRegion(
        {
          latitude: lastLocation.latitude,
          longitude: lastLocation.longitude,
          latitudeDelta,
          longitudeDelta,
        },
        500
      );
    }
  }, [path]);

  // Check if duration goal is reached and auto-complete
  useEffect(() => {
    if (
      goalType === 'duration' &&
      durationGoal > 0 &&
      duration >= durationGoal &&
      isRunning &&
      !isPaused
    ) {
      // Auto-complete when duration goal is reached
      locationService.stop();
      stopRun();
      navigation.navigate('RunSummary');
    }
  }, [duration, durationGoal, goalType, isRunning, isPaused, stopRun, navigation]);


  const handlePause = () => {
    if (isPaused) {
      resumeRun();
    } else {
      pauseRun();
    }
  };

  const handleResume = () => {
    resumeRun();
  };

  const handleComplete = () => {
    locationService.stop();
    stopRun();
    navigation.navigate('RunSummary');
  };

  const handleStop = () => {
    locationService.stop();
    stopRun();
    navigation.goBack();
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTimeWithHours = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const remainingDistance = distanceGoal > 0 ? Math.max(0, distanceGoal - distance) : 0;
  const distanceKm = (distance / 1000).toFixed(2);
  const speedKmh = speed.toFixed(1);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={24}
          color="#000"
          onPress={handleStop}
        />
        <Text style={styles.headerTitle}>
          {routeActivityType === 'walking' ? t('walking') : t('running')}
        </Text>
        <View style={styles.headerIcons} />
      </View>

      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          locale={language === 'zh-TW' ? 'zh-TW' : 'en'}
          showsUserLocation={false}
          followsUserLocation={false}
          initialRegion={
            path.length > 0
              ? {
                  latitude: path[0].latitude,
                  longitude: path[0].longitude,
                  latitudeDelta: 0.4,
                  longitudeDelta: 0.4,
                }
              : {
                  latitude: 22.3193,
                  longitude: 114.1694,
                  latitudeDelta: 0.4,
                  longitudeDelta: 0.4,
                }
          }
          onError={(error) => {
            console.error('MapView error:', error);
          }}
        >
          {path.length > 1 && (
            <Polyline
              coordinates={path}
              strokeColor="#00C166"
              strokeWidth={4}
            />
          )}
          {path.length > 0 && (
            <Marker coordinate={path[path.length - 1]}>
              <Ionicons name="location" size={32} color="#00C166" />
            </Marker>
          )}
        </MapView>

        {isPaused ? (
          <View style={styles.detectingOverlay}>
            <View style={styles.pausedBadge}>
              <Ionicons name="location" size={14} color="#00C166" />
              <Text style={styles.pausedText}>{t('paused')}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.detectingOverlay}>
            <View style={styles.detectingBadge}>
              <Text style={styles.detectingText}>{t('detecting')}</Text>
            </View>
          </View>
        )}

        <View style={styles.mapControls}>
          <TouchableOpacity 
            style={styles.mapIconButton}
            onPress={async () => {
              try {
                if (path.length > 0 && mapRef.current) {
                  const lastLocation = path[path.length - 1];
                  // Calculate appropriate zoom level
                  let latitudeDelta = 0.01;
                  let longitudeDelta = 0.01;
                  
                  if (path.length > 1) {
                    const lats = path.map(p => p.latitude);
                    const lngs = path.map(p => p.longitude);
                    const minLat = Math.min(...lats);
                    const maxLat = Math.max(...lats);
                    const minLng = Math.min(...lngs);
                    const maxLng = Math.max(...lngs);
                    
                    latitudeDelta = Math.max(0.01, (maxLat - minLat) * 1.5);
                    longitudeDelta = Math.max(0.01, (maxLng - minLng) * 1.5);
                    
                    latitudeDelta = Math.min(latitudeDelta, 0.1);
                    longitudeDelta = Math.min(longitudeDelta, 0.1);
                  }
                  
                  mapRef.current.animateToRegion(
                    {
                      latitude: lastLocation.latitude,
                      longitude: lastLocation.longitude,
                      latitudeDelta,
                      longitudeDelta,
                    },
                    500
                  );
                } else {
                  // If no path yet, get current location
                  const location = await locationService.getCurrentLocation();
                  if (location && mapRef.current) {
                    mapRef.current.animateToRegion(
                      {
                        latitude: location.latitude,
                        longitude: location.longitude,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                      },
                      500
                    );
                  }
                }
              } catch (error) {
                console.error('Error centering map:', error);
              }
            }}
          >
            <Ionicons name="locate" size={20} color="#00C166" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.mapIconButton}>
            <Ionicons name="layers" size={20} color="#666" />
          </TouchableOpacity>
        </View>
      </View>

      {goalType === 'distance' && distanceGoal > 0 && (
        <View style={styles.remainingDistanceContainer}>
          <Text style={styles.remainingDistanceLabel}>{t('remainingDistance')}</Text>
          <Text style={styles.remainingDistanceValue}>
            {Math.max(0, (distanceGoal - distance) / 1000).toFixed(2)} {t('km')}
          </Text>
          <View style={styles.progressBarContainer}>
            <ProgressBar
              progress={distanceGoal > 0 ? Math.min(100, (distance / distanceGoal) * 100) : 0}
              height={6}
            />
          </View>
        </View>
      )}

      {goalType === 'calorie' && calorieGoal > 0 && (
        <View style={styles.remainingDistanceContainer}>
          <Text style={styles.remainingDistanceLabel}>{t('remainingCalories')}</Text>
          <Text style={styles.remainingDistanceValue}>
            {Math.max(0, Math.round(calorieGoal - calories))} {t('kcal')}
          </Text>
          <View style={styles.progressBarContainer}>
            <ProgressBar
              progress={calorieGoal > 0 ? Math.min(100, (calories / calorieGoal) * 100) : 0}
              height={6}
            />
          </View>
        </View>
      )}

      {goalType === 'duration' && durationGoal > 0 && (
        <View style={styles.remainingDistanceContainer}>
          <Text style={styles.remainingDistanceLabel}>{t('remainingTime')}</Text>
          <Text style={styles.remainingDistanceValue}>
            {formatTimeWithHours(Math.max(0, durationGoal - duration))}
          </Text>
          <View style={styles.progressBarContainer}>
            <ProgressBar
              progress={durationGoal > 0 ? Math.min(100, (duration / durationGoal) * 100) : 0}
              height={6}
            />
          </View>
        </View>
      )}

      <View style={styles.metricsGrid}>
        <View style={[styles.metricCardWrapper, { marginRight: 16 }]}>
        <Card style={styles.metricCard}>
          <Text style={styles.metricLabel}>{t('calories')}</Text>
          <Text style={styles.metricValue}>{Math.round(calories)} {t('kcal')}</Text>
        </Card>
        </View>
        <View style={[styles.metricCardWrapper, { marginRight: 0 }]}>
        <Card style={styles.metricCard}>
          <Text style={styles.metricLabel}>{t('duration')}</Text>
          <Text style={styles.metricValue}>{formatTime(duration)}</Text>
        </Card>
        </View>
        <View style={[styles.metricCardWrapper, { marginRight: 16 }]}>
        <Card style={styles.metricCard}>
          <Text style={styles.metricLabel}>{t('distance')}</Text>
          <Text style={styles.metricValue}>{distanceKm} {t('km')}</Text>
        </Card>
        </View>
        <View style={[styles.metricCardWrapper, { marginRight: 0 }]}>
        <Card style={styles.metricCard}>
          <Text style={styles.metricLabel}>{t('speed')}</Text>
          <Text style={styles.metricValue}>{speedKmh} {t('kmPerHour')}</Text>
        </Card>
        </View>
      </View>

      <View style={styles.controls}>
        <View style={styles.controlDots}>
          <View style={[styles.dot, styles.activeDot]} />
          <View style={styles.dot} />
        </View>
        {isPaused ? (
          <View style={styles.pausedControlButtons}>
            <TouchableOpacity style={styles.continueButton} onPress={handleResume}>
              <Text style={styles.continueButtonText}>{t('continue')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.completeButton} onPress={handleComplete}>
              <Text style={styles.completeButtonText}>{t('complete')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
        <View style={styles.controlButtons}>
          <TouchableOpacity style={styles.pauseButton} onPress={handlePause}>
              <Text style={styles.pauseButtonText}>{t('pause')}</Text>
          </TouchableOpacity>
        </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: 16,
  },
  mapContainer: {
    height: height * 0.35,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  detectingOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
  },
  detectingBadge: {
    backgroundColor: 'rgba(173, 216, 230, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  detectingText: {
    fontSize: 12,
    color: '#666',
  },
  pausedBadge: {
    backgroundColor: 'rgba(173, 216, 230, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pausedText: {
    fontSize: 12,
    color: '#00C166',
    fontWeight: '500',
  },
  mapControls: {
    position: 'absolute',
    top: 16,
    right: 16,
    gap: 8,
  },
  mapIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  remainingDistanceContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  remainingDistanceLabel: {
    fontSize: 14,
    color: '#999',
  },
  remainingDistanceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 4,
  },
  progressBarContainer: {
    marginTop: 12,
    paddingHorizontal: 0,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  metricCardWrapper: {
    width: (width - 48) / 2, // width - paddingHorizontal(16*2) - gap(16) between cards
    marginBottom: 12,
  },
  metricCard: {
    width: '100%',
    marginHorizontal: 0,
    marginVertical: 0,
    padding: 12,
  },
  metricLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 6,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  controls: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  controlDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 16,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E0E0E0',
  },
  activeDot: {
    backgroundColor: '#999',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pauseButton: {
    minWidth: 200,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  pauseButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  pausedControlButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  continueButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  completeButton: {
    flex: 1,
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  completeButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

