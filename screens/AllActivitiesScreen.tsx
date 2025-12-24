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
import { useActivityStore } from '../stores/activityStore';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export const AllActivitiesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { activities, getActivitiesByDate, getWeeklyActivities, getTotalDuration, getTotalCalories, loadActivities } = useActivityStore();
  const [selectedDateIndex, setSelectedDateIndex] = useState(6); // Default to today

  useEffect(() => {
    loadActivities();
  }, []);

  // Generate date selector data
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      dates.push({
        day: date.getDate(),
        month: date.getMonth() + 1,
        weekday: ['日', '一', '二', '三', '四', '五', '六'][date.getDay()],
        fullDate: date,
      });
    }
    return dates;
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
    const weekday = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()];
    return `${month}月${day}日週${weekday}`;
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
        return '跑步';
      case 'walking':
        return '步行';
      default:
        return '運動';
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>所有運動</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.headerIcon}>
            <Ionicons name="bar-chart-outline" size={24} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}>
            <Ionicons name="calendar-outline" size={24} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Ionicons name="ellipsis-vertical" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Date Selector */}
      <View style={styles.dateSelector}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateScrollContent}>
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
            <Text style={styles.weeklyTitle}>本週</Text>
            <View style={styles.weeklyContent}>
              <Text style={styles.weeklyDuration}>{formatTime(weeklyDuration)}</Text>
              <View style={styles.weeklyStats}>
                <Text style={styles.weeklyStat}>{weeklyActivities.length} 工作階段</Text>
                <Text style={styles.weeklyStat}>{Math.round(weeklyCalories)} 千卡</Text>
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
                <Card key={activity.id} style={styles.activityCard}>
                  <View style={styles.activityHeader}>
                    <View style={styles.activityIconContainer}>
                      <Ionicons name={getActivityIcon(activity.activityType)} size={24} color="#2196F3" />
                    </View>
                    <View style={styles.activityInfo}>
                      <Text style={styles.activityName}>{getActivityName(activity.activityType)}</Text>
                      <Text style={styles.activityTime}>
                        {formatTimeOnly(activity.startTime)} - {formatTimeOnly(activity.endTime)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.activityMetrics}>
                    <View style={styles.activityMetric}>
                      <Text style={styles.activityMetricValue}>{formatTime(activity.duration)}</Text>
                      <Text style={styles.activityMetricLabel}>持續時間</Text>
                    </View>
                    <View style={styles.activityMetric}>
                      <Text style={styles.activityMetricValue}>{distanceKm}</Text>
                      <Text style={styles.activityMetricLabel}>公里</Text>
                    </View>
                    <View style={styles.activityMetric}>
                      <Text style={styles.activityMetricValue}>{Math.round(activity.calories)}</Text>
                      <Text style={styles.activityMetricLabel}>千卡</Text>
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="fitness-outline" size={64} color="#CCC" />
            <Text style={styles.emptyText}>這一天沒有運動記錄</Text>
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
            <Card key={dateKey} style={styles.previousWeekCard}>
              <Text style={styles.previousWeekTitle}>
                {weekStart.getMonth() + 1}月{weekStart.getDate()}日 - {weekEnd.getMonth() + 1}月{weekEnd.getDate()}日
              </Text>
              <Text style={styles.previousWeekDuration}>{formatTime(weekDuration)}</Text>
            </Card>
          );
        })}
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
});

