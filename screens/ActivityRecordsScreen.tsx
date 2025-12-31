import React, { useState, useEffect, useMemo } from 'react';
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
import { ActivityType } from '../stores/runStore';
import { useTranslation } from '../utils/i18n';

const { width } = Dimensions.get('window');

export const ActivityRecordsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  const { activities, getActivitiesByDate, loadActivities } = useActivityStore();
  const [selectedActivityType, setSelectedActivityType] = useState<ActivityType | 'all'>('all');
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    loadActivities();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadActivities();
    }, [loadActivities])
  );

  // Filter activities by type
  const filteredActivities = useMemo(() => {
    let filtered = activities;
    if (selectedActivityType !== 'all') {
      filtered = activities.filter((activity) => activity.activityType === selectedActivityType);
    }
    return filtered.sort((a, b) => b.startTime - a.startTime);
  }, [activities, selectedActivityType]);

  // Generate month data for calendar
  const generateMonthData = (year: number, month: number) => {
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  };

  const monthData = generateMonthData(currentYear, currentMonth);

  // Get activities for a specific date
  const getActivitiesForDate = (day: number | null) => {
    if (day === null) return [];
    const date = new Date(currentYear, currentMonth, day);
    return getActivitiesByDate(date).filter((activity) => {
      if (selectedActivityType === 'all') return true;
      return activity.activityType === selectedActivityType;
    });
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}`;
    }
    return `00:${mins.toString().padStart(2, '0')}`;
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

  const navigateMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    } else {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    }
    setSelectedDate(null);
  };

  const monthNames = [
    t('month1'), t('month2'), t('month3'), t('month4'),
    t('month5'), t('month6'), t('month7'), t('month8'),
    t('month9'), t('month10'), t('month11'), t('month12')
  ];
  const weekdays = [
    t('weekdaySun'), t('weekdayMon'), t('weekdayTue'), t('weekdayWed'),
    t('weekdayThu'), t('weekdayFri'), t('weekdaySat')
  ];

  // Get activities for selected date or all filtered activities
  const displayActivities = selectedDate
    ? getActivitiesForDate(selectedDate.getDate())
    : filteredActivities;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('activityRecords')}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Ionicons name="person-outline" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Activity Type Filter */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, selectedActivityType === 'all' && styles.filterButtonActive]}
          onPress={() => setSelectedActivityType('all')}
        >
          <Text style={[styles.filterText, selectedActivityType === 'all' && styles.filterTextActive]}>
            {t('all')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, selectedActivityType === 'running' && styles.filterButtonActive]}
          onPress={() => setSelectedActivityType('running')}
        >
          <Ionicons name="walk" size={16} color={selectedActivityType === 'running' ? '#FFF' : '#666'} />
          <Text style={[styles.filterText, selectedActivityType === 'running' && styles.filterTextActive]}>
            {t('running')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, selectedActivityType === 'walking' && styles.filterButtonActive]}
          onPress={() => setSelectedActivityType('walking')}
        >
          <Ionicons name="footsteps" size={16} color={selectedActivityType === 'walking' ? '#FFF' : '#666'} />
          <Text style={[styles.filterText, selectedActivityType === 'walking' && styles.filterTextActive]}>
            {t('walking')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Calendar Section */}
        <Card style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={() => navigateMonth('prev')}>
              <Ionicons name="chevron-back" size={24} color="#000" />
            </TouchableOpacity>
            <Text style={styles.monthYear}>
              {currentYear}{t('year')} {monthNames[currentMonth]}
            </Text>
            <TouchableOpacity onPress={() => navigateMonth('next')}>
              <Ionicons name="chevron-forward" size={24} color="#000" />
            </TouchableOpacity>
          </View>

          {/* Weekday Headers */}
          <View style={styles.weekdayRow}>
            {weekdays.map((day) => (
              <View key={day} style={styles.weekdayCell}>
                <Text style={styles.weekdayText}>{day}</Text>
              </View>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>
            {monthData.map((day, index) => {
              const dateActivities = getActivitiesForDate(day);
              const hasActivity = dateActivities.length > 0;
              const isSelected = selectedDate && day === selectedDate.getDate();
              const isToday =
                day !== null &&
                currentYear === new Date().getFullYear() &&
                currentMonth === new Date().getMonth() &&
                day === new Date().getDate();

              return (
                <TouchableOpacity
                  key={index}
                  style={[styles.calendarDay, isSelected && styles.calendarDaySelected]}
                  onPress={() => {
                    if (day !== null) {
                      const date = new Date(currentYear, currentMonth, day);
                      setSelectedDate(selectedDate?.getDate() === day ? null : date);
                    }
                  }}
                  disabled={day === null}
                >
                  {day !== null && (
                    <>
                      <Text
                        style={[
                          styles.dayText,
                          isToday && styles.todayText,
                          isSelected && styles.selectedDayText,
                        ]}
                      >
                        {day}
                      </Text>
                      {hasActivity && (
                        <View style={[styles.activityDot, isSelected && styles.activityDotSelected]} />
                      )}
                    </>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        {/* Activities List */}
        {selectedDate && (
          <View style={styles.selectedDateHeader}>
            <Text style={styles.selectedDateText}>
              {currentYear}{t('year')}{currentMonth + 1}{t('month')}{selectedDate.getDate()}{t('day')}
            </Text>
            <TouchableOpacity onPress={() => setSelectedDate(null)}>
              <Ionicons name="close-circle" size={24} color="#666" />
            </TouchableOpacity>
          </View>
        )}

        {displayActivities.length > 0 ? (
          <View style={styles.activitiesList}>
            {displayActivities.map((activity) => {
              const distanceKm = (activity.distance / 1000).toFixed(2);
              const activityDate = new Date(activity.startTime);
              const dateKey = `${activityDate.getFullYear()}-${String(activityDate.getMonth() + 1).padStart(2, '0')}-${String(activityDate.getDate()).padStart(2, '0')}`;

              return (
                <Card key={activity.id} style={styles.activityCard}>
                  <View style={styles.activityHeader}>
                    <View style={styles.activityIconContainer}>
                      <Ionicons name={getActivityIcon(activity.activityType)} size={24} color="#2196F3" />
                    </View>
                    <View style={styles.activityInfo}>
                      <Text style={styles.activityName}>{getActivityName(activity.activityType)}</Text>
                      <Text style={styles.activityDate}>{dateKey}</Text>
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
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="fitness-outline" size={64} color="#CCC" />
            <Text style={styles.emptyText}>
              {selectedDate ? t('noActivityRecordsForDay') : t('noActivityRecords')}
            </Text>
          </View>
        )}
      </ScrollView>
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    gap: 4,
  },
  filterButtonActive: {
    backgroundColor: '#2196F3',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  calendarCard: {
    margin: 16,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthYear: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekdayText: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: width / 7 - 16 / 7,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  calendarDaySelected: {
    backgroundColor: '#E3F2FD',
    borderRadius: 20,
  },
  dayText: {
    fontSize: 16,
    color: '#000',
  },
  todayText: {
    fontWeight: 'bold',
    color: '#2196F3',
  },
  selectedDayText: {
    fontWeight: 'bold',
    color: '#2196F3',
  },
  activityDot: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#4CAF50',
  },
  activityDotSelected: {
    backgroundColor: '#2196F3',
  },
  selectedDateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  selectedDateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  activitiesList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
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
  activityDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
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
});

