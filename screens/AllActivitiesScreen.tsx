import React, { useState, useEffect, useMemo, useRef } from 'react';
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
import { useActivityStore } from '../stores/activityStore';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '../utils/i18n';

const { width } = Dimensions.get('window');

export const AllActivitiesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  const { activities, getActivitiesByDate, getWeeklyActivities, getTotalDuration, getTotalCalories, loadActivities } = useActivityStore();
  const [selectedDateIndex, setSelectedDateIndex] = useState(29); // Default to today (30 days)
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const dateScrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadActivities();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadActivities();
    }, [loadActivities])
  );

  // Generate date selector data - 30 days
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    const weekdays = [t('sunday'), t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday'), t('saturday')];
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      dates.push({
        day: date.getDate(),
        month: date.getMonth() + 1,
        weekday: weekdays[date.getDay()],
        fullDate: date,
      });
    }
    return dates;
  };

  // Generate month data for calendar
  const generateMonthData = (year: number, month: number) => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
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

    return days;
  };

  const dates = generateDates();
  const selectedDate = dates[selectedDateIndex]?.fullDate || new Date();
  const dayActivities = getActivitiesByDate(selectedDate);
  const weeklyActivities = getWeeklyActivities(selectedDate);
  const weeklyDuration = getTotalDuration(weeklyActivities);
  const weeklyCalories = getTotalCalories(weeklyActivities);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}`;
    }
    return `00:${mins.toString().padStart(2, '0')}`;
  };

  const formatDate = (date: Date) => {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekdays = [t('sunday'), t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday'), t('saturday')];
    const weekday = weekdays[date.getDay()];
    return `${month}${t('month')}${day}${t('dayWeek')}${weekday}`;
  };

  const formatTimeOnly = (timestamp: number) => {
    const date = new Date(timestamp);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'running':
        return 'walk';
      case 'walking':
        return 'footsteps';
      default:
        return 'fitness';
    }
  };

  const getActivityName = (activityType: string) => {
    switch (activityType) {
      case 'running':
        return t('running');
      case 'walking':
        return t('walking');
      default:
        return t('activity');
    }
  };

  // Group activities by date
  const groupedActivities = useMemo(() => {
    const grouped: { [key: string]: typeof activities } = {};
    activities.forEach((activity) => {
      const date = new Date(activity.startTime);
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(activity);
    });
    return grouped;
  }, [activities]);

  const sortedDateKeys = Object.keys(groupedActivities).sort((a, b) => b.localeCompare(a));

  // Auto scroll to selected date
  useEffect(() => {
    if (dateScrollViewRef.current && !showCalendar) {
      setTimeout(() => {
        dateScrollViewRef.current?.scrollTo({
          x: selectedDateIndex * 60,
          animated: true,
        });
      }, 100);
    }
  }, [selectedDateIndex, showCalendar]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('allActivities')}</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity 
            style={styles.headerIcon}
            onPress={() => navigation.navigate('StepStatistics')}
          >
            <Ionicons name="bar-chart-outline" size={24} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerIcon}
            onPress={() => setShowCalendar(!showCalendar)}
          >
            <Ionicons 
              name={showCalendar ? "calendar" : "calendar-outline"} 
              size={24} 
              color="#000" 
            />
          </TouchableOpacity>
        </View>
      </View>

      {!showCalendar ? (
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
                const dateActivities = getActivitiesByDate(date.fullDate);
                const hasActivity = dateActivities.length > 0;
                const isSelected = index === selectedDateIndex;

                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.dateItem, isSelected && styles.dateItemSelected]}
                    onPress={() => setSelectedDateIndex(index)}
                  >
                    <Text style={[styles.dateWeekday, isSelected && styles.dateWeekdaySelected]}>
                      {date.weekday}
                    </Text>
                    <Text style={[styles.dateDay, isSelected && styles.dateDaySelected]}>
                      {date.day}
                    </Text>
                    {date.month !== dates[0].month && (
                      <Text style={[styles.dateMonth, isSelected && styles.dateMonthSelected]}>
                        {date.month}/12
                      </Text>
                    )}
                    {hasActivity && !isSelected && <View style={styles.activityDot} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Weekly Summary */}
        {weeklyActivities.length > 0 && (
          <Card style={styles.weeklyCard}>
            <Text style={styles.weeklyTitle}>{t('thisWeek')}</Text>
            <View style={styles.weeklyContent}>
              <Text style={styles.weeklyDuration}>{formatTime(weeklyDuration)}</Text>
              <View style={styles.weeklyStats}>
                <Text style={styles.weeklyStat}>{`${weeklyActivities.length} ${t('sessions')}`}</Text>
                <Text style={styles.weeklyStat}>{`${Math.round(weeklyCalories)} ${t('kcal')}`}</Text>
              </View>
            </View>
          </Card>
        )}

        {/* Selected Day Activities */}
        {dayActivities.length > 0 ? (
          <View style={styles.daySection}>
            <View style={styles.dayHeader}>
              <Text style={styles.dayTitle}>{formatDate(selectedDate)}</Text>
              <Text style={styles.dayTotal}>{formatTime(getTotalDuration(dayActivities))}</Text>
            </View>

            {dayActivities.map((activity, index) => {
              const distanceKm = (activity.distance / 1000).toFixed(2);
              return (
                <TouchableOpacity
                  key={activity.id}
                  onPress={() => navigation.navigate('ActivityDetail', { activityId: activity.id })}
                  activeOpacity={0.7}
                >
                  <Card style={styles.activityCard}>
                    <View style={styles.activityHeader}>
                      <View style={styles.activityIconContainer}>
                        <Ionicons name={getActivityIcon(activity.activityType)} size={24} color="#2196F3" />
                      </View>
                      <View style={styles.activityInfo}>
                        <Text style={styles.activityName}>{getActivityName(activity.activityType)}</Text>
                        <Text style={styles.activityTime}>
                          {`${formatTimeOnly(activity.startTime)} - ${formatTimeOnly(activity.endTime)}`}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.activityMetrics}>
                      <View style={styles.activityMetric}>
                        <Text style={styles.activityMetricValue}>{formatTime(activity.duration)}</Text>
                        <Text style={styles.activityMetricLabel}>{t('duration')}</Text>
                      </View>
                      <View style={styles.activityMetric}>
                        <Text style={styles.activityMetricValue}>{distanceKm}</Text>
                        <Text style={styles.activityMetricLabel}>{t('km')}</Text>
                      </View>
                      <View style={styles.activityMetric}>
                        <Text style={styles.activityMetricValue}>{Math.round(activity.calories)}</Text>
                        <Text style={styles.activityMetricLabel}>{t('kcal')}</Text>
                      </View>
                    </View>
                  </Card>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="fitness-outline" size={64} color="#CCC" />
            <Text style={styles.emptyText}>{t('noActivityRecordsForDay')}</Text>
          </View>
        )}

        {/* Previous Weeks */}
        {sortedDateKeys.map((dateKey) => {
          const date = new Date(dateKey);
          const weekActivities = groupedActivities[dateKey];
          if (!weekActivities || weekActivities.length === 0) return null;

          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);

          const weekDuration = getTotalDuration(weekActivities);
          const weekCalories = getTotalCalories(weekActivities);

          return (
            <TouchableOpacity
              key={dateKey}
              onPress={() => {
                // Find the date index for the first day of the week
                const targetDate = weekStart;
                const targetIndex = dates.findIndex(d => {
                  const dDate = d.fullDate;
                  return dDate.getDate() === targetDate.getDate() &&
                         dDate.getMonth() === targetDate.getMonth() &&
                         dDate.getFullYear() === targetDate.getFullYear();
                });
                if (targetIndex >= 0) {
                  setSelectedDateIndex(targetIndex);
                  setShowCalendar(false);
                }
              }}
              activeOpacity={0.7}
            >
              <Card style={styles.previousWeekCard}>
                <Text style={styles.previousWeekTitle}>
                  {weekStart.getMonth() + 1}{t('month')}{weekStart.getDate()}{t('day')} - {weekEnd.getMonth() + 1}{t('month')}{weekEnd.getDate()}{t('day')}
                </Text>
                <Text style={styles.previousWeekDuration}>{formatTime(weekDuration)}</Text>
              </Card>
            </TouchableOpacity>
          );
        })}
          </ScrollView>
        </>
      ) : (
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Calendar View */}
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
                const monthData = generateMonthData(currentYear, currentMonth);
                return monthData.map((day, index) => {
                  if (day === null) {
                    return <View key={index} style={styles.calendarCell} />;
                  }

                  const date = new Date(currentYear, currentMonth, day);
                  const dateActivities = getActivitiesByDate(date);
                  const hasActivity = dateActivities.length > 0;
                  const isToday = currentYear === new Date().getFullYear() &&
                                  currentMonth === new Date().getMonth() &&
                                  day === new Date().getDate();
                  const isSelected = currentYear === selectedDate.getFullYear() &&
                                     currentMonth === selectedDate.getMonth() &&
                                     day === selectedDate.getDate();

                  return (
                    <TouchableOpacity
                      key={index}
                      style={styles.calendarCell}
                      onPress={() => {
                        const targetDate = new Date(currentYear, currentMonth, day);
                        const targetIndex = dates.findIndex(d => {
                          const dDate = d.fullDate;
                          return dDate.getDate() === targetDate.getDate() &&
                                 dDate.getMonth() === targetDate.getMonth() &&
                                 dDate.getFullYear() === targetDate.getFullYear();
                        });
                        if (targetIndex >= 0) {
                          setSelectedDateIndex(targetIndex);
                          setShowCalendar(false);
                        }
                      }}
                    >
                      <View style={styles.calendarDayContent}>
                        {hasActivity && <View style={styles.calendarActivityDot} />}
                        <Text style={[
                          styles.calendarDayText,
                          isToday && styles.calendarDayTextToday,
                          isSelected && styles.calendarDayTextSelected,
                        ]}>
                          {day}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                });
              })()}
            </View>
          </Card>
        </ScrollView>
      )}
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
  dateSelector: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dateScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateItem: {
    alignItems: 'center',
    marginRight: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    minWidth: 50,
  },
  dateItemSelected: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dateWeekday: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  dateWeekdaySelected: {
    color: '#000',
    fontWeight: '600',
  },
  dateDay: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  dateDaySelected: {
    color: '#2196F3',
  },
  dateMonth: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  dateMonthSelected: {
    color: '#2196F3',
  },
  activityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4CAF50',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  weeklyCard: {
    margin: 16,
    backgroundColor: '#F5F5F5',
  },
  weeklyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  weeklyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weeklyDuration: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  weeklyStats: {
    alignItems: 'flex-end',
  },
  weeklyStat: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  daySection: {
    paddingHorizontal: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  dayTotal: {
    fontSize: 16,
    color: '#666',
  },
  activityCard: {
    marginBottom: 12,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  activityIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
  },
  activityMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  activityMetric: {
    alignItems: 'center',
  },
  activityMetricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 4,
  },
  activityMetricLabel: {
    fontSize: 12,
    color: '#999',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  previousWeekCard: {
    margin: 16,
    marginTop: 0,
    backgroundColor: '#F5F5F5',
  },
  previousWeekTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  previousWeekDuration: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  calendarCard: {
    margin: 16,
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
    fontWeight: '500',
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
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  calendarActivityDot: {
    position: 'absolute',
    top: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#4CAF50',
  },
  calendarDayText: {
    fontSize: 14,
    color: '#000',
  },
  calendarDayTextToday: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  calendarDayTextSelected: {
    backgroundColor: '#E3F2FD',
    borderRadius: 16,
    width: 32,
    height: 32,
    textAlign: 'center',
    lineHeight: 32,
  },
});

