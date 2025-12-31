import React, { useState, useEffect, useRef } from 'react';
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
import { ProgressBar } from '../components/ProgressBar';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '../utils/i18n';

const { width } = Dimensions.get('window');

export const ActivityResultsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  const { steps, distance, calories, updateDailyActivity, getDailyActivity } = useStepStore();
  const { stepsGoal: STEP_GOAL, activityMinutesGoal: MINUTES_GOAL, caloriesGoal: CALORIES_GOAL } = useGoalStore();
  const [selectedDateIndex, setSelectedDateIndex] = useState(29); // Default to today (last item in 30 days)
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<{ year: number; month: number; day: number } | null>(null);
  const dateScrollViewRef = useRef<ScrollView>(null);

  // Generate date selector data - 30 days
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      dates.push({
        day: date.getDate(),
        month: date.getMonth() + 1,
        weekday: [t('sunday'), t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday'), t('saturday')][date.getDay()],
        dateKey,
        fullDate: date,
      });
    }
    return dates;
  };

  // Generate month data for calendar
  const generateMonthData = (year: number, month: number) => {
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const days = [];
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({ day });
    }
    return days;
  };

  // Sample data generation removed - only use real data

  const dates = generateDates();
  const selectedDateObj = dates[selectedDateIndex];
  const selectedDateKey = selectedDateObj?.dateKey || '';
  
  // Get activity data for selected date
  const selectedActivity = getDailyActivity(selectedDateKey);
  const isToday = selectedDateIndex === 29;
  
  // Use current data if today, otherwise use stored data
  const displaySteps = isToday ? steps : (selectedActivity?.steps || 0);
  const displayDistance = isToday ? distance : (selectedActivity?.distance || 0);
  const displayCalories = isToday ? calories : (selectedActivity?.calories || 0);
  const displayMinutes = isToday ? Math.floor(steps / 100) : (selectedActivity?.activityMinutes || 0);
  const totalCaloriesBurned = selectedActivity?.totalCaloriesBurned || 0;

  // Update today's activity data periodically
  useEffect(() => {
    if (isToday) {
      // Generate today's date key
      const today = new Date();
      const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      const baseBMR = 1800; // Default BMR
      updateDailyActivity(todayKey, {
        steps,
        distance,
        calories,
        activityMinutes: Math.floor(steps / 100),
        totalCaloriesBurned: baseBMR + calories,
      });
    }
  }, [steps, distance, calories, isToday, updateDailyActivity]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (selectedDateIndex === 29) { // isToday
        // Generate today's date key
        const today = new Date();
        const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        const baseBMR = 1800; // Default BMR
        updateDailyActivity(todayKey, {
          steps,
          distance,
          calories,
          activityMinutes: Math.floor(steps / 100),
          totalCaloriesBurned: baseBMR + calories,
        });
      }
    }, [steps, distance, calories, selectedDateIndex, updateDailyActivity])
  );

  // Auto scroll to selected date
  useEffect(() => {
    if (dateScrollViewRef.current && !showCalendar) {
      setTimeout(() => {
        dateScrollViewRef.current?.scrollTo({
          x: selectedDateIndex * 68, // 60 (minWidth) + 8 (marginRight)
          animated: true,
        });
      }, 100);
    }
  }, [selectedDateIndex, showCalendar]);

  const stepsProgress = (displaySteps / STEP_GOAL) * 100;
  const minutesProgress = (displayMinutes / MINUTES_GOAL) * 100;
  const caloriesProgress = (displayCalories / CALORIES_GOAL) * 100;

  const distanceKm = (displayDistance / 1000).toFixed(2);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={24}
          color="#000"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>{t('activityResults')}</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity 
            onPress={() => navigation.navigate('AllActivities')}
            style={styles.headerIconButton}
          >
            <Ionicons name="bar-chart-outline" size={24} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowCalendar(!showCalendar)}>
            <View style={styles.calendarIconContainer}>
              <Ionicons name="calendar" size={24} color="#000" style={styles.headerIcon} />
              <Text style={styles.calendarIconText}>{new Date().getDate()}</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('GoalSetting')}>
            <Ionicons name="ellipsis-vertical" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {showCalendar ? (
          <Card style={styles.calendarCard}>
            {/* Month Header */}
            <View style={styles.monthHeader}>
              <TouchableOpacity
                onPress={() => {
                  const newDate = new Date(currentYear, currentMonth - 1, 1);
                  setCurrentMonth(newDate.getMonth());
                  setCurrentYear(newDate.getFullYear());
                }}
              >
                <Ionicons name="chevron-back" size={20} color="#666" />
              </TouchableOpacity>
              <Text style={styles.monthTitle}>
                {currentYear}{t('year')}{currentMonth + 1}{t('month')}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  const newDate = new Date(currentYear, currentMonth + 1, 1);
                  setCurrentMonth(newDate.getMonth());
                  setCurrentYear(newDate.getFullYear());
                }}
              >
                <Ionicons name="chevron-forward" size={20} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Month Summary */}
            {(() => {
              const monthData = generateMonthData(currentYear, currentMonth);
              const daysAchieved = monthData.filter(day => {
                const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day.day).padStart(2, '0')}`;
                const activity = getDailyActivity(dateKey);
                if (!activity) return false;
                return activity.steps >= STEP_GOAL && 
                       activity.activityMinutes >= MINUTES_GOAL && 
                       activity.calories >= CALORIES_GOAL;
              }).length;
              const totalSteps = monthData.reduce((sum, day) => {
                const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day.day).padStart(2, '0')}`;
                const activity = getDailyActivity(dateKey);
                return sum + (activity?.steps || 0);
              }, 0);
              const totalMinutes = monthData.reduce((sum, day) => {
                const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day.day).padStart(2, '0')}`;
                const activity = getDailyActivity(dateKey);
                return sum + (activity?.activityMinutes || 0);
              }, 0);
              const totalCalories = monthData.reduce((sum, day) => {
                const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day.day).padStart(2, '0')}`;
                const activity = getDailyActivity(dateKey);
                return sum + (activity?.calories || 0);
              }, 0);

              return (
                <>
                  <Text style={styles.monthSummary}>
                    {daysAchieved}{t('daysGoalAchievedOutOf')}{monthData.length}{t('day')}
                  </Text>
                  <View style={styles.monthStats}>
                    <Text style={styles.monthStatText}>{totalSteps.toLocaleString()} {t('steps')}</Text>
                    <Text style={styles.monthStatText}>{totalMinutes.toLocaleString()} {t('minutes')}</Text>
                    <Text style={styles.monthStatText}>{Math.round(totalCalories).toLocaleString()} {t('kcal')}</Text>
                  </View>
                </>
              );
            })()}

            {/* Calendar Grid */}
            <View style={styles.calendarGrid}>
              {/* Weekday Headers */}
              {[t('sunday'), t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday'), t('saturday')].map((day, index) => (
                <View key={index} style={styles.calendarHeaderCell}>
                  <Text style={styles.calendarHeaderText}>{day}</Text>
                </View>
              ))}

              {/* Calendar Days */}
              {(() => {
                const firstDay = new Date(currentYear, currentMonth, 1);
                const lastDay = new Date(currentYear, currentMonth + 1, 0);
                const firstDayOfWeek = firstDay.getDay();
                const daysInMonth = lastDay.getDate();
                const days = [];

                // Add empty cells for days before the first day of the month
                for (let i = 0; i < firstDayOfWeek; i++) {
                  days.push(null);
                }

                // Add all days of the month
                for (let day = 1; day <= daysInMonth; day++) {
                  days.push(day);
                }

                return days.map((day, index) => {
                  if (day === null) {
                    return <View key={index} style={styles.calendarCell} />;
                  }

                  const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const activity = getDailyActivity(dateKey);
                  const isToday = currentYear === new Date().getFullYear() &&
                                  currentMonth === new Date().getMonth() &&
                                  day === new Date().getDate();
                  
                  const stepsProgress = activity ? (activity.steps / STEP_GOAL) * 100 : 0;
                  const minutesProgress = activity ? (activity.activityMinutes / MINUTES_GOAL) * 100 : 0;
                  const caloriesProgress = activity ? (activity.calories / CALORIES_GOAL) * 100 : 0;
                  const allGoalsMet = activity && 
                    activity.steps >= STEP_GOAL && 
                    activity.activityMinutes >= MINUTES_GOAL && 
                    activity.calories >= CALORIES_GOAL;

                  return (
                    <TouchableOpacity
                      key={index}
                      style={styles.calendarCell}
                      onPress={() => {
                        setSelectedCalendarDate({ year: currentYear, month: currentMonth, day });
                      }}
                    >
                      <View style={styles.calendarDayContent}>
                        <ThreeProgressBars
                          stepsProgress={stepsProgress}
                          minutesProgress={minutesProgress}
                          caloriesProgress={caloriesProgress}
                          size={32}
                          orientation="horizontal"
                        />
                        <Text style={[styles.calendarDayText, isToday && styles.calendarDayTextToday]}>
                          {day}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                });
              })()}
            </View>

            {/* Daily Activity Detail Card */}
            {selectedCalendarDate && (() => {
              const selectedDateKey = `${selectedCalendarDate.year}-${String(selectedCalendarDate.month + 1).padStart(2, '0')}-${String(selectedCalendarDate.day).padStart(2, '0')}`;
              const selectedDateActivity = getDailyActivity(selectedDateKey);
              const selectedDate = new Date(selectedCalendarDate.year, selectedCalendarDate.month, selectedCalendarDate.day);
              const weekdays = [t('sunday'), t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday'), t('saturday')];
              const weekday = weekdays[selectedDate.getDay()];
              
              const detailSteps = selectedDateActivity?.steps || 0;
              const detailMinutes = selectedDateActivity?.activityMinutes || 0;
              const detailCalories = selectedDateActivity?.calories || 0;
              const detailStepsProgress = (detailSteps / STEP_GOAL) * 100;
              const detailMinutesProgress = (detailMinutes / MINUTES_GOAL) * 100;
              const detailCaloriesProgress = (detailCalories / CALORIES_GOAL) * 100;

              return (
                <Card style={styles.detailCard}>
                  <View style={styles.detailHeader}>
                    <TouchableOpacity
                      onPress={() => {
                        const selectedDate = new Date(selectedCalendarDate.year, selectedCalendarDate.month, selectedCalendarDate.day);
                        const today = new Date();
                        const diffDays = Math.floor((selectedDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                        if (diffDays >= -29 && diffDays <= 0) {
                          setSelectedDateIndex(29 + diffDays);
                          setShowCalendar(false);
                        }
                        navigation.navigate('StepDetail');
                      }}
                      style={styles.detailDateHeader}
                    >
                      <Text style={styles.detailDateText}>
                        {selectedCalendarDate.month + 1}{t('month')}{selectedCalendarDate.day}{t('dayWeek')}{weekday}
                      </Text>
                      <Ionicons name="chevron-forward" size={20} color="#000" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setSelectedCalendarDate(null)}>
                      <Ionicons name="close" size={24} color="#666" />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.detailContent}>
                    <View style={styles.detailLeftContainer}>
                      {/* Steps Progress */}
                      <View style={styles.detailProgressRow}>
                        <View style={[styles.detailProgressIcon, { backgroundColor: '#00C166' }]}>
                          <Ionicons name="footsteps" size={18} color="#FFF" />
                        </View>
                        <View style={styles.detailProgressBarContainer}>
                          <ProgressBar
                            progress={detailStepsProgress}
                            height={8}
                            color="#00C166"
                          />
                        </View>
                      </View>
                      
                      {/* Minutes Progress */}
                      <View style={styles.detailProgressRow}>
                        <View style={[styles.detailProgressIcon, { backgroundColor: '#4A90E2' }]}>
                          <Ionicons name="time-outline" size={18} color="#FFF" />
                        </View>
                        <View style={styles.detailProgressBarContainer}>
                          <ProgressBar
                            progress={detailMinutesProgress}
                            height={8}
                            color="#4A90E2"
                          />
                        </View>
                      </View>
                      
                      {/* Calories Progress */}
                      <View style={styles.detailProgressRow}>
                        <View style={[styles.detailProgressIcon, { backgroundColor: '#FF6B9D' }]}>
                          <Ionicons name="flame" size={18} color="#FFF" />
                        </View>
                        <View style={styles.detailProgressBarContainer}>
                          <ProgressBar
                            progress={detailCaloriesProgress}
                            height={8}
                            color="#FF6B9D"
                          />
                        </View>
                      </View>
                    </View>
                    
                    <View style={styles.detailRightContainer}>
                      <Text style={styles.detailStatText}>
                        {detailSteps.toLocaleString()} /{STEP_GOAL.toLocaleString()} {t('steps')}
                      </Text>
                      <Text style={styles.detailStatText}>
                        {detailMinutes} /{MINUTES_GOAL} {t('minutes')}
                      </Text>
                      <Text style={styles.detailStatText}>
                        {Math.round(detailCalories)} /{CALORIES_GOAL} {t('kcal')}
                      </Text>
                    </View>
                  </View>
                </Card>
              );
            })()}
          </Card>
        ) : (
          <>
            {/* Date Selector */}
            <View style={styles.dateSelector}>
              <ScrollView 
                ref={dateScrollViewRef}
                horizontal 
                showsHorizontalScrollIndicator={false} 
                contentContainerStyle={styles.dateScrollContent}
              >
                {dates.map((date, index) => {
                  const isSelected = index === selectedDateIndex;
                  const dateActivity = getDailyActivity(date.dateKey);
                  const dateStepsProgress = dateActivity ? (dateActivity.steps / STEP_GOAL) * 100 : 0;
                  const dateMinutesProgress = dateActivity ? (dateActivity.activityMinutes / MINUTES_GOAL) * 100 : 0;
                  const dateCaloriesProgress = dateActivity ? (dateActivity.calories / CALORIES_GOAL) * 100 : 0;
                  
                  return (
                    <TouchableOpacity
                      key={index}
                      style={styles.dateItem}
                      onPress={() => setSelectedDateIndex(index)}
                    >
                      <Text style={[styles.weekday, isSelected && styles.selectedWeekday]}>
                        {date.weekday}
                      </Text>
                      <View style={[styles.dateCircle, isSelected && styles.selectedDateCircle]}>
                        <ThreeProgressBars
                          stepsProgress={dateStepsProgress}
                          minutesProgress={dateMinutesProgress}
                          caloriesProgress={dateCaloriesProgress}
                          size={40}
                          orientation="horizontal"
                        />
                      </View>
                      <Text style={[styles.dateNumber, isSelected && styles.selectedDateNumber]}>
                        {index === 29
                          ? `${date.day}/${date.month}`
                          : date.day}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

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
                  <View style={[styles.statIconContainer, { backgroundColor: '#00C166' }]}>
                    <Ionicons name="footsteps" size={20} color="#FFF" />
                  </View>
                  <Text style={styles.statValue}>{displaySteps.toLocaleString()}</Text>
                  <Text style={styles.statGoal}>/{STEP_GOAL.toLocaleString()}</Text>
                </View>

                <View style={styles.statColumn}>
                  <Text style={styles.statLabel}>{t('activityTime')}</Text>
                  <View style={[styles.statIconContainer, { backgroundColor: '#4A90E2' }]}>
                    <Ionicons name="time-outline" size={20} color="#FFF" />
                  </View>
                  <Text style={styles.statValue}>{displayMinutes}</Text>
                  <Text style={styles.statGoal}>/{MINUTES_GOAL}{t('minutes')}</Text>
                </View>

                <View style={styles.statColumn}>
                  <Text style={styles.statLabel}>{t('exerciseCalories')}</Text>
                  <View style={[styles.statIconContainer, { backgroundColor: '#FF6B9D' }]}>
                    <Ionicons name="flame" size={20} color="#FFF" />
                  </View>
                  <Text style={styles.statValue}>{Math.round(displayCalories)}</Text>
                  <Text style={styles.statGoal}>/{CALORIES_GOAL}{t('kcal')}</Text>
                </View>
              </View>

              {/* Summary Statistics */}
              <View style={styles.summaryContainer}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{t('totalCaloriesBurned')}</Text>
                  <Text style={styles.summaryValue}>{totalCaloriesBurned.toLocaleString()} {t('kcal')}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{t('activityDistance')}</Text>
                  <Text style={styles.summaryValue}>{distanceKm} {t('km')}</Text>
                </View>
              </View>
            </Card>
          </>
        )}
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
  headerIconButton: {
    marginRight: 16,
  },
  headerIcon: {
    marginRight: 8,
  },
  scrollView: {
    flex: 1,
  },
  dateSelector: {
    paddingVertical: 8,
  },
  dateScrollContent: {
    paddingHorizontal: 16,
  },
  dateItem: {
    alignItems: 'center',
    minWidth: 60,
    marginRight: 8,
  },
  weekday: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  selectedWeekday: {
    color: '#000',
    fontWeight: '600',
  },
  dateCircle: {
    marginVertical: 4,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedDateCircle: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 4,
  },
  dateNumber: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  selectedDateNumber: {
    color: '#000',
    fontWeight: '600',
  },
  mainCard: {
    marginTop: 0,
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
  calendarIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  calendarIconText: {
    fontSize: 10,
    color: '#000',
    fontWeight: '600',
    marginTop: -2,
  },
  calendarCard: {
    marginTop: 8,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  monthSummary: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  monthStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  monthStatText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarHeaderCell: {
    width: (width - 64) / 7,
    alignItems: 'center',
    paddingVertical: 8,
  },
  calendarHeaderText: {
    fontSize: 12,
    color: '#999',
  },
  calendarCell: {
    width: (width - 64) / 7,
    height: (width - 64) / 7,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  calendarDayContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDayText: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  calendarDayTextToday: {
    color: '#000',
    fontWeight: 'bold',
  },
  detailCard: {
    marginTop: 16,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailDateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailDateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginRight: 4,
  },
  detailContent: {
    flexDirection: 'row',
    paddingHorizontal: 4,
  },
  detailLeftContainer: {
    flex: 1,
    marginRight: 16,
  },
  detailRightContainer: {
    justifyContent: 'center',
    alignItems: 'flex-start',
    minWidth: 120,
  },
  detailProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailProgressIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    flexShrink: 0,
  },
  detailProgressBarContainer: {
    flex: 1,
    minWidth: 0,
  },
  detailStatText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
    marginBottom: 16,
    textAlign: 'left',
  },
});

