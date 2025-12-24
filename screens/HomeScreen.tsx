import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStepStore } from '../stores/stepStore';
import { useFoodStore } from '../stores/foodStore';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { ThreeProgressBars } from '../components/ThreeProgressBars';
import { pedometerService } from '../services/PedometerService';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const STEP_GOAL = 4700;

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { steps, distance, calories, updateSteps } = useStepStore();
  const { getDailyFoods, calorieGoal } = useFoodStore();
  
  const todayFoods = getDailyFoods(new Date());
  const foodProgress = Math.min(100, (todayFoods.totalCalories / calorieGoal) * 100);

  useEffect(() => {
    // Initialize pedometer
    pedometerService.getInitialStepCount().then((initialSteps) => {
      updateSteps(initialSteps);
    });
    pedometerService.start();

    return () => {
      pedometerService.stop();
    };
  }, []);

  const stepsProgress = (steps / STEP_GOAL) * 100;
  const minutesProgress = Math.min(100, (steps / 100) * 10); // Rough estimate
  const caloriesProgress = Math.min(100, (calories / 500) * 100);

  const distanceKm = (distance / 1000).toFixed(2);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Samsung Health</Text>
          <View style={styles.headerIcons}>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
              <Ionicons name="person-outline" size={24} color="#666" />
            </TouchableOpacity>
            <Ionicons name="star-outline" size={24} color="#666" />
            <View style={styles.iconContainer}>
              <Ionicons name="ellipsis-vertical" size={24} color="#666" />
              <View style={styles.notificationDot} />
            </View>
          </View>
        </View>

        {/* Daily Activity Summary Card */}
        <TouchableOpacity
          onPress={() => navigation.navigate('DailyActivity')}
          activeOpacity={0.9}
        >
          <Card style={styles.activityCard}>
          <View style={styles.activityContent}>
            <View style={styles.activityStats}>
              <View style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: '#00C166' }]}>
                  <Ionicons name="footsteps" size={20} color="#FFF" />
                </View>
                <View style={styles.statTextContainer}>
                  <Text style={styles.statValue}>{steps}</Text>
                  <Text style={styles.statUnit}>步</Text>
                </View>
              </View>

              <View style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: '#4A90E2' }]}>
                  <Ionicons name="time-outline" size={20} color="#FFF" />
                </View>
                <View style={styles.statTextContainer}>
                  <Text style={styles.statValue}>4</Text>
                  <Text style={styles.statUnit}>分鐘</Text>
                </View>
              </View>

              <View style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: '#FF6B9D' }]}>
                  <Ionicons name="flame" size={20} color="#FFF" />
                </View>
                <View style={styles.statTextContainer}>
                  <Text style={styles.statValue}>{Math.round(calories)}</Text>
                  <Text style={styles.statUnit}>千卡</Text>
                </View>
              </View>
            </View>

            <View style={styles.ringsContainer}>
              <ThreeProgressBars
                stepsProgress={stepsProgress}
                minutesProgress={minutesProgress}
                caloriesProgress={caloriesProgress}
                size={width * 0.3}
                orientation="vertical"
              />
            </View>
          </View>
        </Card>
        </TouchableOpacity>

        {/* Steps Progress Card */}
        <TouchableOpacity
          onPress={() => navigation.navigate('StepDetail')}
          activeOpacity={0.9}
        >
          <Card>
          <View style={styles.stepsCardContent}>
            <View style={styles.stepsLeft}>
              <Text style={styles.stepsValue}>{steps}</Text>
              <Text style={styles.stepsGoal}>/{STEP_GOAL.toLocaleString()} 步</Text>
            </View>
            <View style={styles.stepsRight}>
              <ProgressBar
                progress={stepsProgress}
                showPercentage={true}
                height={10}
              />
            </View>
          </View>
        </Card>
        </TouchableOpacity>

        {/* Food Card */}
        <TouchableOpacity
          onPress={() => navigation.navigate('FoodTab')}
          activeOpacity={0.9}
        >
          <Card style={styles.foodCard}>
            <View style={styles.foodCardContent}>
              <View style={styles.foodCardLeft}>
                <Ionicons name="restaurant" size={24} color="#666" />
                <Text style={styles.foodCardLabel}>食物</Text>
                <TouchableOpacity
                  style={styles.foodCardButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    navigation.navigate('AddFood', { date: Date.now() });
                  }}
                >
                  <Text style={styles.foodCardButtonText}>輸入</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.foodCardRight}>
                <ProgressBar
                  progress={foodProgress}
                  height={8}
                  showLabels={false}
                />
              </View>
            </View>
          </Card>
        </TouchableOpacity>

        {/* Quick Action Buttons */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('RunStart', { activityType: 'walking' })}
          >
            <Ionicons name="footsteps" size={28} color="#666" />
            <Text style={styles.actionButtonLabel}>步行</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('RunStart', { activityType: 'running' })}
          >
            <Ionicons name="walk" size={28} color="#666" />
            <Text style={styles.actionButtonLabel}>跑步</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 18,
    color: '#999',
    fontWeight: '400',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconContainer: {
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B00',
  },
  activityCard: {
    marginTop: 8,
  },
  activityContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityStats: {
    flex: 1,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statTextContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginRight: 4,
  },
  statUnit: {
    fontSize: 14,
    color: '#666',
  },
  ringsContainer: {
    marginLeft: 16,
  },
  stepsCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepsLeft: {
    flex: 1,
  },
  stepsValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#000',
  },
  stepsGoal: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  stepsRight: {
    flex: 1,
    marginLeft: 16,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#F5F5F5',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 20,
  },
  actionButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  actionButtonLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  foodCard: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  foodCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  foodCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  foodCardLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginLeft: 12,
    marginRight: 16,
  },
  foodCardButton: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  foodCardButtonText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
  },
  foodCardRight: {
    flex: 1,
    marginLeft: 16,
  },
});

