import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { useProfileStore } from '../stores/profileStore';
import { useStepStore } from '../stores/stepStore';
import { useActivityStore } from '../stores/activityStore';
import { useFoodStore } from '../stores/foodStore';
import { useWaterStore } from '../stores/waterStore';
import { useSleepStore } from '../stores/sleepStore';
import { useTranslation } from '../utils/i18n';

const { width } = Dimensions.get('window');

export const HealthReportScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  
  // Profile data
  const { age, gender, height, weight, calculateBMI, calculateBMR, loadProfile } = useProfileStore();
  const bmi = calculateBMI();
  const bmr = calculateBMR();
  
  // Step data
  const { steps, distance, calories, dailyActivity } = useStepStore();
  
  // Activity data
  const { activities, getWeeklyActivities, getTotalDuration, getTotalCalories, loadActivities } = useActivityStore();
  
  // Food data
  const { getDailyFoods, calorieGoal, loadFoods } = useFoodStore();
  const todayFoods = getDailyFoods(new Date());
  
  // Water data
  const { getTodayIntake, settings, loadSettings, loadRecords: loadWaterRecords, records } = useWaterStore();
  const todayWaterIntake = getTodayIntake();
  
  // Sleep data
  const { records: sleepRecords, loadRecords: loadSleepRecords } = useSleepStore();
  
  const [reportDate, setReportDate] = useState(new Date());

  useEffect(() => {
    loadProfile();
    loadActivities();
    loadFoods();
    loadSettings();
    loadWaterRecords();
    loadSleepRecords();
    setReportDate(new Date());
  }, []);

  // Calculate weekly statistics
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  
  // Calculate last 7 days for average sleep
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);
  
  const weeklyActivities = getWeeklyActivities(today);
  const weeklyTotalDuration = getTotalDuration(weeklyActivities);
  const weeklyTotalCalories = getTotalCalories(weeklyActivities);
  
  // Calculate weekly water intake
  const weeklyWaterRecords = records.filter(record => {
    const recordDate = new Date(record.time);
    return recordDate >= startOfWeek;
  });
  const weeklyWaterIntake = weeklyWaterRecords.reduce((sum, record) => sum + record.amount, 0);
  
  // Calculate weekly sleep (last 7 days)
  const weeklySleepRecords = sleepRecords.filter(record => {
    const recordDate = new Date(record.date);
    return recordDate >= sevenDaysAgo;
  });
  
  // Group records by date to handle multiple records per day
  const sleepByDate = new Map<string, number>();
  weeklySleepRecords.forEach(record => {
    const dateKey = record.date;
    const existing = sleepByDate.get(dateKey) || 0;
    sleepByDate.set(dateKey, existing + record.duration);
  });
  
  // Calculate total weekly sleep minutes
  const weeklySleepMinutes = Array.from(sleepByDate.values()).reduce((sum, minutes) => sum + minutes, 0);
  
  // Calculate average sleep from last 7 days
  // Use actual number of days with records, or 7 if we want to include days without records
  const daysWithRecords = sleepByDate.size;
  const averageSleepMinutes = daysWithRecords > 0 ? weeklySleepMinutes / daysWithRecords : 0;
  const averageSleep = {
    averageHours: Math.floor(averageSleepMinutes / 60),
    averageMinutes: Math.round(averageSleepMinutes % 60)
  };
  
  // Calculate total weekly sleep hours
  const weeklySleepHours = Math.floor(weeklySleepMinutes / 60);
  const weeklySleepMinutesRemainder = weeklySleepMinutes % 60;
  
  // Calculate weekly steps
  const weeklySteps = Object.entries(dailyActivity)
    .filter(([date]) => {
      const activityDate = new Date(date);
      return activityDate >= startOfWeek;
    })
    .reduce((sum, [, data]) => sum + data.steps, 0);
  
  const weeklyDistance = Object.entries(dailyActivity)
    .filter(([date]) => {
      const activityDate = new Date(date);
      return activityDate >= startOfWeek;
    })
    .reduce((sum, [, data]) => sum + data.distance, 0);
  
  const weeklyCaloriesBurned = Object.entries(dailyActivity)
    .filter(([date]) => {
      const activityDate = new Date(date);
      return activityDate >= startOfWeek;
    })
    .reduce((sum, [, data]) => sum + data.calories, 0);

  const getBMICategory = (bmi: number | null): { label: string; color: string } => {
    if (!bmi) return { label: t('notCalculated'), color: '#999' };
    if (bmi < 18.5) return { label: t('underweight'), color: '#4A90E2' };
    if (bmi < 24) return { label: t('normal'), color: '#4CAF50' };
    if (bmi < 27) return { label: t('overweight'), color: '#FF9800' };
    return { label: t('obese'), color: '#F44336' };
  };

  const bmiCategory = getBMICategory(bmi);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}${t('hours')} ${minutes}${t('minutes')}`;
    }
    return `${minutes}${t('minutes')}`;
  };

  const formatDate = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('healthReport')}</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Report Header */}
        <Card style={styles.headerCard}>
          <Text style={styles.reportTitle}>{t('healthDashboard')}</Text>
          <Text style={styles.reportDate}>
            {t('reportGenerated')}: {formatDate(reportDate)}
          </Text>
        </Card>

        {/* Personal Health Panel */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('personalInfo')}</Text>
          
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>{t('age')}</Text>
              <Text style={styles.infoValue}>{age || '--'}</Text>
              {age != null && <Text style={styles.infoUnit}>{t('years')}</Text>}
            </View>
            
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>{t('gender')}</Text>
              <Text style={styles.infoValue}>
                {gender === 'male' ? t('male') : gender === 'female' ? t('female') : '--'}
              </Text>
            </View>
            
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>{t('height')}</Text>
              <Text style={styles.infoValue}>{height || '--'}</Text>
              {height != null && <Text style={styles.infoUnit}>{t('cm')}</Text>}
            </View>
            
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>{t('weight')}</Text>
              <Text style={styles.infoValue}>{weight || '--'}</Text>
              {weight != null && <Text style={styles.infoUnit}>{t('kg')}</Text>}
            </View>
          </View>

          <View style={styles.indicatorsContainer}>
            <View style={styles.indicatorItem}>
              <Text style={styles.indicatorLabel}>{t('bmi')}</Text>
              <Text style={[styles.indicatorValue, { color: bmiCategory.color }]}>
                {bmi ? bmi.toFixed(1) : '--'}
              </Text>
              <Text style={[styles.indicatorCategory, { color: bmiCategory.color }]}>
                {bmiCategory.label}
              </Text>
            </View>
            
            <View style={styles.indicatorItem}>
              <Text style={styles.indicatorLabel}>{t('bmr')}</Text>
              <Text style={[styles.indicatorValue, { color: '#2196F3' }]}>
                {bmr ? Math.round(bmr) : '--'}
              </Text>
              <Text style={styles.indicatorUnit}>{t('kcalPerDay')}</Text>
            </View>
          </View>
        </Card>

        {/* Today's Summary */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('today')}</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Ionicons name="footsteps" size={24} color="#2196F3" />
              <Text style={styles.statValue}>{steps.toLocaleString()}</Text>
              <Text style={styles.statLabel}>{t('steps')}</Text>
            </View>
            
            <View style={styles.statItem}>
              <Ionicons name="map" size={24} color="#4CAF50" />
              <Text style={styles.statValue}>{(distance / 1000).toFixed(2)}</Text>
              <Text style={styles.statLabel}>{t('km')}</Text>
            </View>
            
            <View style={styles.statItem}>
              <Ionicons name="flame" size={24} color="#FF9800" />
              <Text style={styles.statValue}>{Math.round(calories)}</Text>
              <Text style={styles.statLabel}>{t('kcal')}</Text>
            </View>
          </View>
        </Card>

        {/* Weekly Summary */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('thisWeek')}</Text>
          
          <View style={styles.weeklyStatsContainer}>
            <View style={styles.weeklyStatRow}>
              <Text style={styles.weeklyStatLabel}>{t('weeklySteps')}</Text>
              <Text style={styles.weeklyStatValue}>{weeklySteps.toLocaleString()}</Text>
            </View>
            
            <View style={styles.weeklyStatRow}>
              <Text style={styles.weeklyStatLabel}>{t('weeklyDistance')}</Text>
              <Text style={styles.weeklyStatValue}>{(weeklyDistance / 1000).toFixed(2)} {t('km')}</Text>
            </View>
            
            <View style={styles.weeklyStatRow}>
              <Text style={styles.weeklyStatLabel}>{t('weeklyCalories')}</Text>
              <Text style={styles.weeklyStatValue}>{Math.round(weeklyCaloriesBurned)} {t('kcal')}</Text>
            </View>
          </View>
        </Card>

        {/* Activity Summary */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('activitySummary')}</Text>
          
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('totalActivities')}</Text>
              <Text style={styles.summaryValue}>{activities.length}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('totalWorkoutTime')}</Text>
              <Text style={styles.summaryValue}>
                {weeklyTotalDuration > 0 ? formatDuration(weeklyTotalDuration) : t('noDataAvailable')}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('totalWorkoutCalories')}</Text>
              <Text style={styles.summaryValue}>
                {Math.round(weeklyTotalCalories)} {t('kcal')}
              </Text>
            </View>
          </View>
        </Card>

        {/* Nutrition Summary */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('nutritionSummary')}</Text>
          
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('totalFoodCalories')}</Text>
              <Text style={styles.summaryValue}>
                {Math.round(todayFoods.totalCalories)} / {calorieGoal} {t('kcal')}
              </Text>
            </View>
            
            <View style={styles.nutritionBreakdown}>
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionLabel}>{t('carbs')}</Text>
                <Text style={styles.nutritionValue}>{Math.round(todayFoods.totalCarbs)} {t('g')}</Text>
              </View>
              
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionLabel}>{t('protein')}</Text>
                <Text style={styles.nutritionValue}>{Math.round(todayFoods.totalProtein)} {t('g')}</Text>
              </View>
              
              <View style={styles.nutritionItem}>
                <Text style={styles.nutritionLabel}>{t('fat')}</Text>
                <Text style={styles.nutritionValue}>{Math.round(todayFoods.totalFat)} {t('g')}</Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Water Summary */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('waterSummary')}</Text>
          
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('waterIntake')} ({t('today')})</Text>
              <Text style={styles.summaryValue}>
                {todayWaterIntake} / {settings.dailyGoal} {t('ml')}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('weeklyWaterIntake')}</Text>
              <Text style={styles.summaryValue}>
                {weeklyWaterIntake} {t('ml')}
              </Text>
            </View>
          </View>
        </Card>

        {/* Sleep Summary */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('sleepSummary')}</Text>
          
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('averageSleep')}</Text>
              <Text style={styles.summaryValue}>
                {averageSleep.averageHours > 0 || averageSleep.averageMinutes > 0
                  ? `${averageSleep.averageHours}${t('hours')} ${averageSleep.averageMinutes}${t('minutes')}`
                  : t('noDataAvailable')}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('weeklySleepHours')}</Text>
              <Text style={styles.summaryValue}>
                {weeklySleepHours > 0 || weeklySleepMinutesRemainder > 0
                  ? `${weeklySleepHours}${t('hours')} ${weeklySleepMinutesRemainder}${t('minutes')}`
                  : t('noDataAvailable')}
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  headerRight: {
    width: 24,
  },
  scrollView: {
    flex: 1,
  },
  headerCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 0,
    backgroundColor: '#2196F3',
  },
  reportTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
  },
  reportDate: {
    fontSize: 14,
    color: '#E3F2FD',
  },
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  infoItem: {
    width: '50%',
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  infoUnit: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  indicatorsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  indicatorItem: {
    alignItems: 'center',
  },
  indicatorLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  indicatorValue: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  indicatorCategory: {
    fontSize: 12,
    fontWeight: '500',
  },
  indicatorUnit: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  weeklyStatsContainer: {
    gap: 12,
  },
  weeklyStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  weeklyStatLabel: {
    fontSize: 16,
    color: '#666',
  },
  weeklyStatValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  summaryContainer: {
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
    flex: 1,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    textAlign: 'right',
  },
  nutritionBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  nutritionValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
});

