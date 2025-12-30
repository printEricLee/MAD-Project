import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Card } from '../components/Card';
import { NumberPicker } from '../components/NumberPicker';
import { Ionicons } from '@expo/vector-icons';
import { locationService } from '../services/LocationService';
import { LatLng } from 'react-native-maps';
import { ActivityType, GoalType } from '../stores/runStore';

const { width, height } = Dimensions.get('window');

export const RunStartScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const activityType = (route.params?.activityType || 'running') as ActivityType;
  const [goalType, setGoalType] = useState<GoalType>('distance');
  const [isGoalTypeExpanded, setIsGoalTypeExpanded] = useState(false);
  const [distanceGoal, setDistanceGoal] = useState(10);
  const [distanceGoalDecimal, setDistanceGoalDecimal] = useState(0);
  const [calorieGoal, setCalorieGoal] = useState(300);
  const [durationHours, setDurationHours] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [pauseOnGoal, setPauseOnGoal] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<LatLng | null>(null);
  const mapRef = useRef<MapView>(null);

  const goalTypeOptions = [
    { value: 'distance' as GoalType, label: '距離目標' },
    { value: 'duration' as GoalType, label: '持續時間目標' },
    { value: 'calorie' as GoalType, label: '卡路里目標' },
  ];

  const handleGoalTypeSelect = (selectedType: GoalType) => {
    setGoalType(selectedType);
    setIsGoalTypeExpanded(false);
  };

  useEffect(() => {
    locationService.getCurrentLocation()
      .then((location) => {
        if (location) {
          setCurrentLocation(location);
          // Auto zoom to user location
          if (mapRef.current) {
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
      })
      .catch((error) => {
        console.error('Error getting current location:', error);
        // Set default location if getting current location fails
        const defaultLocation = {
          latitude: 22.3193,
          longitude: 114.1694,
        };
        setCurrentLocation(defaultLocation);
        // Auto zoom to default location
        if (mapRef.current) {
          mapRef.current.animateToRegion(
            {
              ...defaultLocation,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            },
            500
          );
        }
      });
  }, []);

  const handleStart = () => {
    const totalDistance = distanceGoal + distanceGoalDecimal / 100; // in km
    const distanceInMeters = totalDistance * 1000;
    const totalDurationSeconds = durationHours * 3600 + durationMinutes * 60 + durationSeconds;
    
    const params = {
      goalType,
      distanceGoal: goalType === 'distance' ? distanceInMeters : 0,
      calorieGoal: goalType === 'calorie' ? calorieGoal : 0,
      durationGoal: goalType === 'duration' ? totalDurationSeconds : 0,
      pauseOnGoal,
      activityType,
    };
    navigation.navigate('RunSession', params);
  };

  const getActivityTitle = () => {
    return activityType === 'walking' ? '步行' : '跑步';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={24}
          color="#000"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>{getActivityTitle()}</Text>
        <View style={styles.headerIcons}>
          <Ionicons name="musical-notes-outline" size={24} color="#000" style={styles.headerIcon} />
          <Ionicons name="headset-outline" size={24} color="#000" style={styles.headerIcon} />
          <Ionicons name="ellipsis-vertical" size={24} color="#000" />
        </View>
      </View>

      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={
            currentLocation
              ? {
                  latitude: currentLocation.latitude,
                  longitude: currentLocation.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }
              : {
                  latitude: 22.3193,
                  longitude: 114.1694,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }
          }
          showsUserLocation={false}
          showsMyLocationButton={false}
          onError={(error) => {
            console.error('MapView error:', error);
          }}
        >
          {currentLocation && (
            <Marker
              coordinate={currentLocation}
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <Ionicons name="location" size={32} color="#00C166" />
            </Marker>
          )}
        </MapView>

        <View style={styles.mapControls}>
          <TouchableOpacity style={styles.mapButton}>
            <Ionicons name="close" size={16} color="#666" />
            <Text style={styles.mapButtonText}>關閉</Text>
          </TouchableOpacity>
          <View style={styles.mapRightControls}>
            <TouchableOpacity 
              style={styles.mapIconButton}
              onPress={async () => {
                try {
                  const location = await locationService.getCurrentLocation();
                  if (location && mapRef.current) {
                    setCurrentLocation(location);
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
                } catch (error) {
                  console.error('Error getting location:', error);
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
      </View>

      <Card style={styles.settingsCard}>
        <TouchableOpacity
          style={styles.settingsHeader}
          onPress={() => setIsGoalTypeExpanded(!isGoalTypeExpanded)}
        >
          <Text style={styles.settingsTitle}>
            {goalTypeOptions.find(opt => opt.value === goalType)?.label || '距離目標'}
          </Text>
          <Ionicons 
            name={isGoalTypeExpanded ? "chevron-up" : "chevron-down"} 
            size={20} 
            color="#666" 
          />
        </TouchableOpacity>

        {isGoalTypeExpanded && (
          <View style={styles.goalTypeList}>
            {goalTypeOptions.map((option, index) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.goalTypeOption,
                  index === goalTypeOptions.length - 1 && styles.goalTypeOptionLast,
                ]}
                onPress={() => handleGoalTypeSelect(option.value)}
              >
                <Text
                  style={[
                    styles.goalTypeOptionText,
                    goalType === option.value && styles.goalTypeOptionTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
                {goalType === option.value && (
                  <Ionicons name="checkmark" size={20} color="#00C166" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {goalType === 'distance' && (
          <View style={styles.pickerContainer}>
            <NumberPicker
              value={distanceGoal}
              onValueChange={setDistanceGoal}
              min={0}
              max={99}
              step={1}
            />
            <Text style={styles.pickerDot}>.</Text>
            <NumberPicker
              value={distanceGoalDecimal}
              onValueChange={setDistanceGoalDecimal}
              min={0}
              max={99}
              step={1}
            />
            <Text style={styles.pickerUnit}>公里</Text>
          </View>
        )}

        {goalType === 'calorie' && (
          <View style={styles.pickerContainer}>
            <NumberPicker
              value={calorieGoal}
              onValueChange={setCalorieGoal}
              min={0}
              max={999}
              step={1}
            />
            <Text style={styles.pickerUnit}>千卡</Text>
          </View>
        )}

        {goalType === 'duration' && (
          <View style={styles.durationPickerContainer}>
            <View style={styles.durationPickerColumn}>
              <NumberPicker
                value={durationHours}
                onValueChange={setDurationHours}
                min={0}
                max={23}
                step={1}
              />
              <Text style={styles.durationLabel}>時</Text>
            </View>
            <View style={styles.durationPickerColumn}>
              <NumberPicker
                value={durationMinutes}
                onValueChange={setDurationMinutes}
                min={0}
                max={59}
                step={1}
              />
              <Text style={styles.durationLabel}>分</Text>
            </View>
            <View style={styles.durationPickerColumn}>
              <NumberPicker
                value={durationSeconds}
                onValueChange={setDurationSeconds}
                min={0}
                max={59}
                step={1}
              />
              <Text style={styles.durationLabel}>秒</Text>
            </View>
          </View>
        )}

        <View style={styles.toggleContainer}>
          <Text style={styles.toggleLabel}>達成目標時暫停</Text>
          <Switch
            value={pauseOnGoal}
            onValueChange={setPauseOnGoal}
            trackColor={{ false: '#E0E0E0', true: '#00C166' }}
            thumbColor="#FFF"
          />
        </View>

        <TouchableOpacity style={styles.startButton} onPress={handleStart}>
          <Text style={styles.startButtonText}>開始</Text>
        </TouchableOpacity>
      </Card>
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
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  mapControls: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  mapButtonText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  mapRightControls: {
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
  settingsCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    marginHorizontal: 0,
    paddingBottom: 40,
  },
  settingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  goalTypeList: {
    marginBottom: 24,
    borderRadius: 12,
    backgroundColor: '#F9F9F9',
    overflow: 'hidden',
  },
  goalTypeOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  goalTypeOptionLast: {
    borderBottomWidth: 0,
  },
  goalTypeOptionText: {
    fontSize: 16,
    color: '#000',
  },
  goalTypeOptionTextSelected: {
    color: '#00C166',
    fontWeight: '600',
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 32,
  },
  pickerDot: {
    fontSize: 24,
    color: '#000',
    marginHorizontal: 8,
    fontWeight: 'bold',
  },
  pickerUnit: {
    fontSize: 18,
    color: '#000',
    marginLeft: 8,
    fontWeight: '500',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  toggleLabel: {
    fontSize: 16,
    color: '#000',
  },
  durationPickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 32,
    gap: 16,
  },
  durationPickerColumn: {
    alignItems: 'center',
  },
  durationLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  startButton: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
});

