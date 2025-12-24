import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStepStore } from '../stores/stepStore';
import { useGoalStore } from '../stores/goalStore';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 64;

export const StepDayDetailScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { date } = route.params || {};
  const { getDailyActivity, dailySteps, calculateStepLength, hourlySteps: currentHourlySteps, steps: currentSteps, distance: currentDistance, calories: currentCalories } = useStepStore();
  const { stepsGoal: STEP_GOAL } = useGoalStore();

  // Parse date from route params
  const selectedDate = useMemo(() => {
    if (date) {
      return new Date(date.year, date.month - 1, date.day);
    }
    return new Date();
  }, [date]);

  // Check if selected date is today
  const isToday = useMemo(() => {
    const today = new Date();
    return (
      selectedDate.getFullYear() === today.getFullYear() &&
      selectedDate.getMonth() === today.getMonth() &&
      selectedDate.getDate() === today.getDate()
    );
  }, [selectedDate]);

  const dateKey = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, [selectedDate]);

  // Get activity data for the selected date
  let activityData = getDailyActivity(dateKey);
  
  // If today, use current data
  if (isToday) {
    const stepLength = calculateStepLength();
    activityData = {
      steps: currentSteps,
      distance: currentDistance,
      calories: currentCalories,
      activityMinutes: Math.floor(currentSteps / 100),
      totalCaloriesBurned: 0,
    };
  } else if (!activityData) {
    // If no activity data, try to get from dailySteps and calculate
    const simpleDateKey = `${selectedDate.getMonth() + 1}/${selectedDate.getDate()}`;
    const daySteps = dailySteps[simpleDateKey] || 0;
    if (daySteps > 0) {
      const stepLength = calculateStepLength();
      activityData = {
        steps: daySteps,
        distance: daySteps * stepLength,
        calories: Math.round(daySteps * 0.04),
        activityMinutes: Math.floor(daySteps / 100),
        totalCaloriesBurned: 0,
      };
    }
  }
  
  // Generate hourly steps data
  const hourlySteps = useMemo(() => {
    // If today, use current hourly steps
    if (isToday) {
      return [...currentHourlySteps];
    }
    
    // For past dates, generate mock hourly distribution based on total steps
    const totalSteps = activityData?.steps || 0;
    const hourlyData = new Array(24).fill(0);
    
    if (totalSteps > 0) {
      // Distribute steps across active hours (simulate realistic pattern)
      const activeHours = [7, 8, 9, 12, 13, 17, 18, 19, 20, 21];
      const stepsPerActiveHour = Math.floor(totalSteps / activeHours.length);
      const remainder = totalSteps % activeHours.length;
      
      activeHours.forEach((hour, index) => {
        hourlyData[hour] = stepsPerActiveHour + (index < remainder ? 1 : 0);
      });
      
      // Add some variation for more realistic distribution
      activeHours.forEach((hour) => {
        const baseValue = hourlyData[hour];
        const variation = Math.floor(baseValue * 0.15);
        hourlyData[hour] = baseValue + Math.floor(Math.random() * variation) - Math.floor(variation / 2);
        hourlyData[hour] = Math.max(0, hourlyData[hour]);
      });
    }
    
    return hourlyData;
  }, [isToday, currentHourlySteps, activityData]);

  const steps = activityData?.steps || 0;
  const distance = activityData?.distance || 0;
  const calories = activityData?.calories || 0;
  const distanceKm = (distance / 1000).toFixed(2);
  const stepsProgress = (steps / STEP_GOAL) * 100;

  const formatDate = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth() + 1;
    const day = selectedDate.getDate();
    const weekday = ['日', '一', '二', '三', '四', '五', '六'][selectedDate.getDay()];
    return `${year}年${month}月${day}日, 週${weekday}`;
  };

  const maxHourlySteps = Math.max(...hourlySteps, 1);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>步數詳情</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Date Header */}
        <Card style={styles.dateCard}>
          <Text style={styles.dateText}>{formatDate()}</Text>
        </Card>

        {/* Steps Summary */}
        <Card>
          <Text style={styles.stepsValue}>{steps.toLocaleString()} 步</Text>
          <ProgressBar
            progress={stepsProgress}
            showLabels={true}
            minLabel="0"
            maxLabel={`目標: ${STEP_GOAL.toLocaleString()}`}
            height={10}
          />
          <View style={styles.metricsRow}>
            <Text style={styles.metric}>{distanceKm} 公里</Text>
            <View style={styles.divider} />
            <Text style={styles.metric}>{Math.round(calories)} 千卡</Text>
          </View>
        </Card>

        {/* Hourly Steps Distribution */}
        <Card>
          <Text style={styles.sectionTitle}>一天中不同時間的步數</Text>
          <View style={styles.hourlyChartContainer}>
            <Svg width={CHART_WIDTH} height={100}>
              {hourlySteps.map((hourSteps, hour) => {
                const barHeight = (hourSteps / maxHourlySteps) * 60;
                const barWidth = 4;
                const x = (hour / 24) * (CHART_WIDTH - 40) + 20;
                const y = 80 - barHeight;

                return (
                  <Rect
                    key={hour}
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    fill="#00C166"
                    rx={2}
                  />
                );
              })}
              {/* X-axis labels */}
              {[0, 6, 12, 18].map((hour) => (
                <SvgText
                  key={hour}
                  x={(hour / 24) * (CHART_WIDTH - 40) + 20}
                  y={95}
                  fontSize={10}
                  fill="#999"
                  textAnchor="middle"
                >
                  {hour}
                </SvgText>
              ))}
              <SvgText
                x={CHART_WIDTH - 20}
                y={95}
                fontSize={10}
                fill="#999"
                textAnchor="end"
              >
                (時)
              </SvgText>
            </Svg>
          </View>

          {/* Hourly Steps List */}
          <View style={styles.hourlyList}>
            {hourlySteps.map((hourSteps, hour) => {
              if (hourSteps === 0) return null;
              return (
                <View key={hour} style={styles.hourlyItem}>
                  <Text style={styles.hourlyTime}>
                    {hour.toString().padStart(2, '0')}:00 - {(hour + 1).toString().padStart(2, '0')}:00
                  </Text>
                  <Text style={styles.hourlySteps}>{hourSteps.toLocaleString()} 步</Text>
                </View>
              );
            })}
          </View>
        </Card>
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
  placeholder: {
    width: 24,
  },
  scrollView: {
    flex: 1,
  },
  dateCard: {
    marginTop: 8,
    marginHorizontal: 16,
    padding: 16,
  },
  dateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  stepsValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  metric: {
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: '#E0E0E0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 16,
  },
  hourlyChartContainer: {
    marginTop: 8,
    marginBottom: 24,
  },
  hourlyList: {
    marginTop: 16,
  },
  hourlyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  hourlyTime: {
    fontSize: 14,
    color: '#666',
  },
  hourlySteps: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00C166',
  },
});

