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
import { useFocusEffect } from '@react-navigation/native';
import { useStepStore } from '../stores/stepStore';
import { useGoalStore } from '../stores/goalStore';
import { Card } from '../components/Card';
import { ThreeProgressBars } from '../components/ThreeProgressBars';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '../utils/i18n';

const { width } = Dimensions.get('window');

export const DailyActivityScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  const { steps, distance, calories, getDailyActivity, updateDailyActivity } = useStepStore();
  const { stepsGoal: STEP_GOAL, activityMinutesGoal: MINUTES_GOAL, caloriesGoal: CALORIES_GOAL } = useGoalStore();

  // Get today's date key
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const todayActivity = getDailyActivity(todayKey);
  
  // Get yesterday's date key
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  const yesterdayActivity = getDailyActivity(yesterdayKey);
  
  // Calculate total calories burned (BMR + exercise calories)
  // Default BMR is around 1500-2000 kcal/day, we'll use 1800 as default
  const baseBMR = 1800;
  const totalCaloriesBurned = todayActivity?.totalCaloriesBurned || (baseBMR + calories);
  
  const distanceKm = (distance / 1000).toFixed(2);
  const displayMinutes = Math.floor(steps / 100);
  
  // Calculate comparison with yesterday
  const yesterdaySteps = yesterdayActivity?.steps || 0;
  const yesterdayMinutes = yesterdayActivity?.activityMinutes || 0;
  const yesterdayCalories = yesterdayActivity?.calories || 0;
  
  const stepsDiff = steps - yesterdaySteps;
  const minutesDiff = displayMinutes - yesterdayMinutes;
  const caloriesDiff = Math.round(calories - yesterdayCalories);
  
  // Check goal achievement status
  const stepsGoalAchieved = steps >= STEP_GOAL;
  const minutesGoalAchieved = displayMinutes >= MINUTES_GOAL;
  const caloriesGoalAchieved = calories >= CALORIES_GOAL;
  const allGoalsAchieved = stepsGoalAchieved && minutesGoalAchieved && caloriesGoalAchieved;

  // Update today's activity data
  useEffect(() => {
    const currentActivity = getDailyActivity(todayKey);
    if (!currentActivity || currentActivity.steps !== steps) {
      updateDailyActivity(todayKey, {
        steps,
        distance,
        calories,
        activityMinutes: Math.floor(steps / 100),
        totalCaloriesBurned: baseBMR + calories,
      });
    }
  }, [steps, distance, calories]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // Update today's activity data when screen comes into focus
      const today = new Date();
      const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      updateDailyActivity(todayKey, {
        steps,
        distance,
        calories,
        activityMinutes: Math.floor(steps / 100),
        totalCaloriesBurned: baseBMR + calories,
      });
    }, [steps, distance, calories, updateDailyActivity])
  );

  const stepsProgress = (steps / STEP_GOAL) * 100;
  const minutesProgress = Math.min(100, (steps / 100) / MINUTES_GOAL * 100);
  const caloriesProgress = (calories / CALORIES_GOAL) * 100;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={24}
          color="#000"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>{t('dailyActivity')}</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => navigation.navigate('GoalSetting')}>
            <Ionicons name="ellipsis-vertical" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Goal Achievement Status */}
        {allGoalsAchieved && (
          <Card style={styles.achievementCard}>
            <View style={styles.achievementContent}>
              <View style={styles.achievementIconContainer}>
                <Ionicons name="trophy" size={32} color="#FFD700" />
              </View>
              <View style={styles.achievementTextContainer}>
                <Text style={styles.achievementTitle}>{t('allGoalsAchieved')}</Text>
                <Text style={styles.achievementDescription}>{t('keepUpTheGoodWork')}</Text>
              </View>
            </View>
          </Card>
        )}

        {/* Comparison with Yesterday */}
        {yesterdayActivity && (
          <Card style={styles.comparisonCard}>
            <Text style={styles.comparisonTitle}>{t('compareWithYesterday')}</Text>
            <View style={styles.comparisonRow}>
              <View style={styles.comparisonItem}>
                <Text style={styles.comparisonLabel}>{t('steps')}</Text>
                <View style={styles.comparisonValueContainer}>
                  <Ionicons 
                    name={stepsDiff >= 0 ? "arrow-up" : "arrow-down"} 
                    size={16} 
                    color={stepsDiff >= 0 ? "#4CAF50" : "#F44336"} 
                  />
                  <Text style={[
                    styles.comparisonValue,
                    { color: stepsDiff >= 0 ? "#4CAF50" : "#F44336" }
                  ]}>
                    {stepsDiff >= 0 ? '+' : ''}{stepsDiff.toLocaleString()}
                  </Text>
                </View>
              </View>
              <View style={styles.comparisonItem}>
                <Text style={styles.comparisonLabel}>{t('activityTime')}</Text>
                <View style={styles.comparisonValueContainer}>
                  <Ionicons 
                    name={minutesDiff >= 0 ? "arrow-up" : "arrow-down"} 
                    size={16} 
                    color={minutesDiff >= 0 ? "#4CAF50" : "#F44336"} 
                  />
                  <Text style={[
                    styles.comparisonValue,
                    { color: minutesDiff >= 0 ? "#4CAF50" : "#F44336" }
                  ]}>
                    {minutesDiff >= 0 ? '+' : ''}{minutesDiff} {t('minutes')}
                  </Text>
                </View>
              </View>
              <View style={styles.comparisonItem}>
                <Text style={styles.comparisonLabel}>{t('calories')}</Text>
                <View style={styles.comparisonValueContainer}>
                  <Ionicons 
                    name={caloriesDiff >= 0 ? "arrow-up" : "arrow-down"} 
                    size={16} 
                    color={caloriesDiff >= 0 ? "#4CAF50" : "#F44336"} 
                  />
                  <Text style={[
                    styles.comparisonValue,
                    { color: caloriesDiff >= 0 ? "#4CAF50" : "#F44336" }
                  ]}>
                    {caloriesDiff >= 0 ? '+' : ''}{caloriesDiff} {t('kcal')}
                  </Text>
                </View>
              </View>
            </View>
          </Card>
        )}

        {/* Main Activity Card */}
        <Card style={styles.mainCard}>
          {/* Large Activity Progress Bars */}
          <View style={styles.ringsContainer}>
            <ThreeProgressBars
              stepsProgress={stepsProgress}
              minutesProgress={minutesProgress}
              caloriesProgress={caloriesProgress}
              size={width * 0.6}
              orientation="vertical"
            />
          </View>

          {/* Daily Statistics */}
          <View style={styles.statsContainer}>
            <View style={styles.statColumn}>
              <Text style={styles.statLabel}>{t('steps')}</Text>
              <View style={[
                styles.statIconContainer, 
                { backgroundColor: stepsGoalAchieved ? '#00C166' : '#00C166' }
              ]}>
                <Ionicons name="footsteps" size={20} color="#FFF" />
              </View>
              <Text style={styles.statValue}>{steps.toLocaleString()}</Text>
              <Text style={styles.statGoal}>/{STEP_GOAL.toLocaleString()}</Text>
              <Text style={styles.statProgress}>{Math.round(stepsProgress)}%</Text>
              {stepsGoalAchieved && (
                <View style={styles.goalBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                  <Text style={styles.goalBadgeText}>{t('goalAchieved')}</Text>
                </View>
              )}
            </View>

            <View style={styles.statColumn}>
              <Text style={styles.statLabel}>{t('activityTime')}</Text>
              <View style={[
                styles.statIconContainer, 
                { backgroundColor: minutesGoalAchieved ? '#4A90E2' : '#4A90E2' }
              ]}>
                <Ionicons name="time-outline" size={20} color="#FFF" />
              </View>
              <Text style={styles.statValue}>{displayMinutes}</Text>
              <Text style={styles.statGoal}>/{MINUTES_GOAL}{t('minutes')}</Text>
              <Text style={styles.statProgress}>{Math.round(minutesProgress)}%</Text>
              {minutesGoalAchieved && (
                <View style={styles.goalBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                  <Text style={styles.goalBadgeText}>{t('goalAchieved')}</Text>
                </View>
              )}
            </View>

            <View style={styles.statColumn}>
              <Text style={styles.statLabel}>{t('exerciseCalories')}</Text>
              <View style={[
                styles.statIconContainer, 
                { backgroundColor: caloriesGoalAchieved ? '#FF6B9D' : '#FF6B9D' }
              ]}>
                <Ionicons name="flame" size={20} color="#FFF" />
              </View>
              <Text style={styles.statValue}>{Math.round(calories)}</Text>
              <Text style={styles.statGoal}>/{CALORIES_GOAL}{t('kcal')}</Text>
              <Text style={styles.statProgress}>{Math.round(caloriesProgress)}%</Text>
              {caloriesGoalAchieved && (
                <View style={styles.goalBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                  <Text style={styles.goalBadgeText}>{t('goalAchieved')}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Summary Statistics */}
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('activityDistance')}</Text>
              <Text style={styles.summaryValue}>{distanceKm} {t('km')}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('totalCaloriesBurned')}</Text>
              <Text style={styles.summaryValue}>{Math.round(totalCaloriesBurned).toLocaleString()} {t('kcal')}</Text>
            </View>
          </View>
        </Card>

        {/* Quick Navigation Cards */}
        <View style={styles.navigationCards}>
          <TouchableOpacity
            onPress={() => navigation.navigate('ActivityResults')}
            activeOpacity={0.7}
          >
            <Card style={styles.navCard}>
              <View style={styles.navCardContent}>
                <View style={[styles.navCardIcon, { backgroundColor: '#E8F5E9' }]}>
                  <Ionicons name="fitness" size={24} color="#4CAF50" />
                </View>
                <View style={styles.navCardInfo}>
                  <Text style={styles.navCardTitle}>{t('activityResults')}</Text>
                  <Text style={styles.navCardDescription}>{t('viewDetailedActivityData')}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </View>
            </Card>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('AllActivities')}
            activeOpacity={0.7}
          >
            <Card style={styles.navCard}>
              <View style={styles.navCardContent}>
                <View style={[styles.navCardIcon, { backgroundColor: '#E3F2FD' }]}>
                  <Ionicons name="bar-chart" size={24} color="#2196F3" />
                </View>
                <View style={styles.navCardInfo}>
                  <Text style={styles.navCardTitle}>{t('allActivities')}</Text>
                  <Text style={styles.navCardDescription}>{t('viewAllActivityRecords')}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </View>
            </Card>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('StepStatistics')}
            activeOpacity={0.7}
          >
            <Card style={styles.navCard}>
              <View style={styles.navCardContent}>
                <View style={[styles.navCardIcon, { backgroundColor: '#FFF3E0' }]}>
                  <Ionicons name="stats-chart" size={24} color="#FF9800" />
                </View>
                <View style={styles.navCardInfo}>
                  <Text style={styles.navCardTitle}>{t('statisticsAnalysis')}</Text>
                  <Text style={styles.navCardDescription}>{t('viewStepStatisticsChart')}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </View>
            </Card>
          </TouchableOpacity>
        </View>

        {/* Quick Action Buttons */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('RunStart', { activityType: 'walking' })}
            activeOpacity={0.8}
          >
            <View style={[styles.actionButtonIcon, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="footsteps" size={28} color="#4CAF50" />
            </View>
            <Text style={styles.actionButtonLabel}>{t('startWalking')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('RunStart', { activityType: 'running' })}
            activeOpacity={0.8}
          >
            <View style={[styles.actionButtonIcon, { backgroundColor: '#FFEBEE' }]}>
              <Ionicons name="walk" size={28} color="#F44336" />
            </View>
            <Text style={styles.actionButtonLabel}>{t('startRunning')}</Text>
          </TouchableOpacity>
        </View>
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
  scrollView: {
    flex: 1,
  },
  mainCard: {
    marginTop: 8,
  },
  ringsContainer: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  statColumn: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    fontWeight: '500',
  },
  statIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  statGoal: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  summaryContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  statProgress: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '600',
    marginTop: 4,
  },
  navigationCards: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  navCard: {
    marginBottom: 12,
  },
  navCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  navCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  navCardInfo: {
    flex: 1,
  },
  navCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  navCardDescription: {
    fontSize: 12,
    color: '#666',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingVertical: 20,
    marginBottom: 16,
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
  },
  actionButtonIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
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
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
  },
  achievementCard: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#FFF9E6',
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  achievementContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  achievementIconContainer: {
    marginRight: 12,
  },
  achievementTextContainer: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 14,
    color: '#666',
  },
  comparisonCard: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  comparisonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  comparisonItem: {
    alignItems: 'center',
    flex: 1,
  },
  comparisonLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  comparisonValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  comparisonValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  goalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  goalBadgeText: {
    fontSize: 10,
    color: '#4CAF50',
    fontWeight: '600',
  },
});
