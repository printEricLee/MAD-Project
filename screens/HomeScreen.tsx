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
import { useSleepStore } from '../stores/sleepStore';
import { useWaterStore } from '../stores/waterStore';
import { useLanguageStore } from '../stores/languageStore';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { ThreeProgressBars } from '../components/ThreeProgressBars';
import { pedometerService } from '../services/PedometerService';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '../utils/i18n';

const { width } = Dimensions.get('window');
const STEP_GOAL = 4700;

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguageStore();
  const { steps, distance, calories, updateSteps } = useStepStore();
  const { getDailyFoods, calorieGoal } = useFoodStore();
  const { records, loadRecords } = useSleepStore();
  const { getTodayIntake, settings, loadSettings, loadRecords: loadWaterRecords } = useWaterStore();
  
  const todayFoods = getDailyFoods(new Date());
  const foodProgress = Math.min(100, (todayFoods.totalCalories / calorieGoal) * 100);
  
  // Get today's sleep record (sum all records for today in case of multiple entries)
  const today = new Date().toISOString().split('T')[0];
  const todaySleepRecords = records.filter(record => record.date === today);
  const sleepDuration = todaySleepRecords.reduce((sum, record) => sum + record.duration, 0);
  const sleepHours = Math.floor(sleepDuration / 60);
  const sleepMinutes = sleepDuration % 60;
  
  // Sleep goal: 8 hours = 480 minutes
  const SLEEP_GOAL = 480;
  const sleepProgress = Math.min(100, (sleepDuration / SLEEP_GOAL) * 100);
  
  // Water intake
  const todayWaterIntake = getTodayIntake();
  const waterProgress = Math.min(100, (todayWaterIntake / settings.dailyGoal) * 100);
  
  useEffect(() => {
    loadRecords();
    loadSettings();
    loadWaterRecords();
    // Initialize pedometer
    pedometerService.getInitialStepCount().then((initialSteps) => {
      updateSteps(initialSteps);
    });
    pedometerService.start();

    return () => {
      pedometerService.stop();
    };
  }, [loadRecords, updateSteps]);

  const stepsProgress = (steps / STEP_GOAL) * 100;
  const minutesProgress = Math.min(100, (steps / 100) * 10); // Rough estimate
  const caloriesProgress = Math.min(100, (calories / 500) * 100);

  const distanceKm = (distance / 1000).toFixed(2);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Health</Text>
          <View style={styles.headerIcons}>
            {/* <TouchableOpacity 
              style={styles.languageButton}
              onPress={() => {
                const newLanguage = language === 'en' ? 'zh-TW' : 'en';
                setLanguage(newLanguage);
              }}
            >
              <Text style={styles.languageButtonText}>
                {language === 'en' ? t('switchToChinese') : t('switchToEnglish')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('ProfileTab')}>
              <Ionicons name="person-outline" size={24} color="#666" />
            </TouchableOpacity> */}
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
                  <Text style={styles.statUnit}>{t('steps')}</Text>
                </View>
              </View>

              <View style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: '#4A90E2' }]}>
                  <Ionicons name="time-outline" size={20} color="#FFF" />
                </View>
                <View style={styles.statTextContainer}>
                  <Text style={styles.statValue}>4</Text>
                  <Text style={styles.statUnit}>{t('minutes')}</Text>
                </View>
              </View>

              <View style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: '#FF6B9D' }]}>
                  <Ionicons name="flame" size={20} color="#FFF" />
                </View>
                <View style={styles.statTextContainer}>
                  <Text style={styles.statValue}>{Math.round(calories)}</Text>
                  <Text style={styles.statUnit}>{t('kcal')}</Text>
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
              <Text style={styles.stepsGoal}>{`/${STEP_GOAL.toLocaleString()} ${t('steps')}`}</Text>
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

        {/* Quick Action Buttons */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('RunStart', { activityType: 'walking' })}
          >
            <Ionicons name="footsteps" size={28} color="#666" />
            <Text style={styles.actionButtonLabel}>{t('walking')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('RunStart', { activityType: 'running' })}
          >
            <Ionicons name="walk" size={28} color="#666" />
            <Text style={styles.actionButtonLabel}>{t('running')}</Text>
          </TouchableOpacity>
        </View>

        {/* Activity Results Card */}
        <TouchableOpacity
          onPress={() => navigation.navigate('ActivityResults')}
          activeOpacity={0.9}
        >
          <Card style={styles.activityResultsCard}>
            <View style={styles.activityResultsCardContent}>
              <View style={styles.activityResultsCardLeft}>
                <View style={styles.activityResultsIconContainer}>
                  <Ionicons name="fitness" size={24} color="#4CAF50" />
                </View>
                <View style={styles.activityResultsInfo}>
                  <Text style={styles.activityResultsCardLabel}>{t('activityResults')}</Text>
                  <Text style={styles.activityResultsCardDescription}>{t('viewDetailedActivityData')}</Text>
                </View>
              </View>
              <View style={styles.activityResultsCardRight}>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </View>
            </View>
          </Card>
        </TouchableOpacity>

        {/* Food Card */}
        <TouchableOpacity
          onPress={() => navigation.navigate('Food')}
          activeOpacity={0.9}
        >
          <Card style={styles.foodCard}>
            <View style={styles.foodCardContent}>
              <View style={styles.foodCardLeft}>
                <Ionicons name="restaurant" size={24} color="#666" />
                <Text style={styles.foodCardLabel}>{t('food')}</Text>
                <TouchableOpacity
                  style={styles.foodCardButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    navigation.navigate('AddFood', { date: Date.now() });
                  }}
                >
                  <Text style={styles.foodCardButtonText}>{t('input')}</Text>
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

        {/* Water Card */}
        <TouchableOpacity
          onPress={() => navigation.navigate('WaterReminder')}
          activeOpacity={0.9}
        >
          <Card style={styles.waterCard}>
            <View style={styles.waterCardContent}>
              <View style={styles.waterCardLeft}>
                <View style={styles.waterIconContainer}>
                  <Ionicons name="water" size={24} color="#3b82f6" />
                </View>
                <View style={styles.waterInfo}>
                  <Text style={styles.waterCardLabel}>{t('water')}</Text>
                  <Text style={styles.waterAmount}>
                    {`${todayWaterIntake} ${t('ml')} / ${settings.dailyGoal} ${t('ml')}`}
                  </Text>
                </View>
              </View>
              <View style={styles.waterCardRight}>
                <ProgressBar
                  progress={waterProgress}
                  height={8}
                  showLabels={false}
                  color="#3b82f6"
                />
              </View>
            </View>
          </Card>
        </TouchableOpacity>

        {/* Sleep Card */}
        <TouchableOpacity
          onPress={() => navigation.navigate('SleepTracker')}
          activeOpacity={0.9}
        >
          <Card style={styles.sleepCard}>
            <View style={styles.sleepCardContent}>
              <View style={styles.sleepCardLeft}>
                <Ionicons name="bed" size={24} color="#666" />
                <Text style={styles.sleepCardLabel}>{t('sleep')}</Text>
                <TouchableOpacity
                  style={styles.sleepCardButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    navigation.navigate('SleepCalculator');
                  }}
                >
                  <Text style={styles.sleepCardButtonText}>{t('record')}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.sleepCardRight}>
                <ProgressBar
                  progress={sleepProgress}
                  height={8}
                  showLabels={false}
                  color="#8B5CF6"
                />
              </View>
            </View>
          </Card>
        </TouchableOpacity>

        {/* Health Report Card */}
        <TouchableOpacity
          onPress={() => navigation.navigate('HealthReport')}
          activeOpacity={0.9}
        >
          <Card style={styles.reportCard}>
            <View style={styles.reportCardContent}>
              <View style={styles.reportCardLeft}>
                <View style={styles.reportIconContainer}>
                  <Ionicons name="document-text" size={24} color="#2196F3" />
                </View>
                <View style={styles.reportInfo}>
                  <Text style={styles.reportCardLabel}>{t('healthReport')}</Text>
                  <Text style={styles.reportCardDescription}>{t('healthDashboard')}</Text>
                </View>
              </View>
              <View style={styles.reportCardRight}>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </View>
            </View>
          </Card>
        </TouchableOpacity>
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
  languageButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  languageButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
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
  sleepCard: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  sleepCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sleepCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sleepCardLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginLeft: 12,
    marginRight: 16,
  },
  sleepCardButton: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  sleepCardButtonText: {
    fontSize: 14,
    color: '#8B5CF6',
    fontWeight: '500',
  },
  sleepCardRight: {
    flex: 1,
    marginLeft: 16,
  },
  waterCard: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  waterCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  waterCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  waterIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  waterInfo: {
    marginLeft: 12,
    flex: 1,
  },
  waterCardLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 4,
  },
  waterAmount: {
    fontSize: 14,
    color: '#666',
  },
  waterCardRight: {
    flex: 1,
    marginLeft: 16,
  },
  reportCard: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  reportCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reportCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  reportIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  reportInfo: {
    marginLeft: 12,
    flex: 1,
  },
  reportCardLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 4,
  },
  reportCardDescription: {
    fontSize: 14,
    color: '#666',
  },
  reportCardRight: {
    marginLeft: 16,
  },
  activityResultsCard: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  activityResultsCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityResultsCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  activityResultsIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityResultsInfo: {
    marginLeft: 12,
    flex: 1,
  },
  activityResultsCardLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 4,
  },
  activityResultsCardDescription: {
    fontSize: 14,
    color: '#666',
  },
  activityResultsCardRight: {
    marginLeft: 16,
  },
});

