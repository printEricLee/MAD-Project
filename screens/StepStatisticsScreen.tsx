import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useStepStore } from '../stores/stepStore';
import { useGoalStore } from '../stores/goalStore';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Line, Text as SvgText, Circle } from 'react-native-svg';
import { useTranslation } from '../utils/i18n';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 64;
const CHART_HEIGHT = 200;

type TimeRange = '7days' | '31days' | '12months';

export const StepStatisticsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  const { dailySteps, dailyActivity } = useStepStore();
  const { stepsGoal: STEP_GOAL } = useGoalStore();
  const [selectedRange, setSelectedRange] = useState<TimeRange>('7days');
  const [selectedDate, setSelectedDate] = useState<{ year: number; month: number; day: number } | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // Force re-render by updating refresh key
      setRefreshKey(prev => prev + 1);
    }, [])
  );

  // Generate data based on selected range
  const chartData = useMemo(() => {
    const today = new Date();
    const data: Array<{ date: Date; steps: number; day: number; month: number; year: number }> = [];

    if (selectedRange === '7days') {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        const activity = dailyActivity[dateKey];
        const steps = activity?.steps || dailySteps[`${date.getMonth() + 1}/${date.getDate()}`] || 0;
        data.push({
          date,
          steps,
          day: date.getDate(),
          month: date.getMonth() + 1,
          year: date.getFullYear(),
        });
      }
    } else if (selectedRange === '31days') {
      for (let i = 30; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        const activity = dailyActivity[dateKey];
        const steps = activity?.steps || dailySteps[`${date.getMonth() + 1}/${date.getDate()}`] || 0;
        data.push({
          date,
          steps,
          day: date.getDate(),
          month: date.getMonth() + 1,
          year: date.getFullYear(),
        });
      }
    } else if (selectedRange === '12months') {
      for (let i = 11; i >= 0; i--) {
        const date = new Date(today);
        date.setMonth(date.getMonth() - i);
        date.setDate(1);
        // Calculate average steps for the month
        let totalSteps = 0;
        let daysCount = 0;
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        for (let d = 1; d <= new Date(year, month, 0).getDate(); d++) {
          const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const activity = dailyActivity[dateKey];
          if (activity) {
            totalSteps += activity.steps;
            daysCount++;
          }
        }
        const avgSteps = daysCount > 0 ? Math.floor(totalSteps / daysCount) : 0;
        data.push({
          date,
          steps: avgSteps,
          day: 1,
          month: month,
          year: year,
        });
      }
    }

    return data;
  }, [selectedRange, dailySteps, dailyActivity, refreshKey]);

  // Calculate statistics
  const statistics = useMemo(() => {
    const totalSteps = chartData.reduce((sum, d) => sum + d.steps, 0);
    const avgSteps = chartData.length > 0 ? Math.floor(totalSteps / chartData.length) : 0;
    const maxSteps = Math.max(...chartData.map((d) => d.steps), 0);
    const goalDays = chartData.filter((d) => d.steps >= STEP_GOAL).length;

    // Calculate average distance and calories
    let totalDistance = 0;
    let totalCalories = 0;
    chartData.forEach((d) => {
      const dateKey = `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
      const activity = dailyActivity[dateKey];
      if (activity) {
        totalDistance += activity.distance;
        totalCalories += activity.calories;
      }
    });
    const avgDistance = chartData.length > 0 ? (totalDistance / chartData.length / 1000).toFixed(2) : '0.00';
    const avgCalories = chartData.length > 0 ? Math.floor(totalCalories / chartData.length) : 0;

    return {
      avgSteps,
      totalSteps,
      avgDistance,
      avgCalories,
      maxSteps,
      goalDays,
    };
  }, [chartData, STEP_GOAL, dailyActivity]);

  const maxSteps = Math.max(...chartData.map((d) => d.steps), STEP_GOAL);

  const formatDateRange = () => {
    if (chartData.length === 0) return '';
    const start = chartData[0].date;
    const end = chartData[chartData.length - 1].date;
    
    if (selectedRange === '7days') {
      return `${start.getMonth() + 1}${t('month')}${start.getDate()}${t('day')} - ${end.getMonth() + 1}${t('month')}${end.getDate()}${t('day')}`;
    } else if (selectedRange === '31days') {
      return `${start.getMonth() + 1}${t('month')}${start.getDate()}${t('day')} - ${end.getMonth() + 1}${t('month')}${end.getDate()}${t('day')}`;
    } else {
      return `${start.getFullYear()}${t('year')}${start.getMonth() + 1}${t('month')} - ${end.getFullYear()}${t('year')}${end.getMonth() + 1}${t('month')}`;
    }
  };

  const formatSelectedDate = () => {
    if (!selectedDate) return '';
    return `${selectedDate.year}${t('year')}${selectedDate.month}${t('month')}${selectedDate.day}${t('day')}`;
  };

  const getWeekday = (date: Date) => {
    const weekdays = [
      t('weekdaySun'),
      t('weekdayMon'),
      t('weekdayTue'),
      t('weekdayWed'),
      t('weekdayThu'),
      t('weekdayFri'),
      t('weekdaySat'),
    ];
    return weekdays[date.getDay()];
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('stepStatistics')}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Time Range Selector */}
        <View style={styles.rangeSelector}>
          <TouchableOpacity
            style={[styles.rangeButton, selectedRange === '7days' && styles.rangeButtonActive]}
            onPress={() => setSelectedRange('7days')}
          >
            <Text style={[styles.rangeButtonText, selectedRange === '7days' && styles.rangeButtonTextActive]}>
              {t('days7')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.rangeButton, selectedRange === '31days' && styles.rangeButtonActive]}
            onPress={() => setSelectedRange('31days')}
          >
            <Text style={[styles.rangeButtonText, selectedRange === '31days' && styles.rangeButtonTextActive]}>
              {t('days31')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.rangeButton, selectedRange === '12months' && styles.rangeButtonActive]}
            onPress={() => setSelectedRange('12months')}
          >
            <Text style={[styles.rangeButtonText, selectedRange === '12months' && styles.rangeButtonTextActive]}>
              {t('months12')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Date Range */}
        <Text style={styles.dateRange}>{formatDateRange()}</Text>

        {/* Statistics Summary */}
        <Card style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>{t('averageSteps')}</Text>
            <Text style={styles.statValue}>{statistics.avgSteps.toLocaleString()} {t('stepsPerDay')}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>{t('averageDistance')}</Text>
            <Text style={styles.statValue}>{t('average')} {statistics.avgDistance} {t('km')}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>{t('averageCalories')}</Text>
            <Text style={styles.statValue}>{statistics.avgCalories} {t('kcal')}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>{t('totalSteps')}</Text>
            <Text style={styles.statValue}>{t('totalSteps')} {statistics.totalSteps.toLocaleString()}</Text>
          </View>
          {selectedRange === '7days' && (
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>{t('goalAchievement')}</Text>
              <View style={styles.goalBadge}>
                <Text style={styles.goalBadgeText}>{t('daysGoalAchieved')}</Text>
              </View>
            </View>
          )}
        </Card>

        {/* Chart */}
        <Card style={styles.chartCard}>
          <View style={styles.chartContainer}>
            <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
              {/* Average line */}
              <Line
                x1={0}
                y1={CHART_HEIGHT - (statistics.avgSteps / maxSteps) * (CHART_HEIGHT - 60)}
                x2={CHART_WIDTH}
                y2={CHART_HEIGHT - (statistics.avgSteps / maxSteps) * (CHART_HEIGHT - 60)}
                stroke="#E0E0E0"
                strokeWidth={1}
                strokeDasharray="4,4"
              />
              <SvgText
                x={CHART_WIDTH - 10}
                y={CHART_HEIGHT - (statistics.avgSteps / maxSteps) * (CHART_HEIGHT - 60) - 5}
                fontSize={10}
                fill="#999"
                textAnchor="end"
              >
                {t('average')} {statistics.avgSteps.toLocaleString()}
              </SvgText>

              {/* Y-axis labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const value = Math.floor(maxSteps * ratio);
                const y = CHART_HEIGHT - (ratio * (CHART_HEIGHT - 60)) - 20;
                return (
                  <SvgText
                    key={ratio}
                    x={10}
                    y={y}
                    fontSize={10}
                    fill="#999"
                    textAnchor="start"
                  >
                    {value.toLocaleString()}
                  </SvgText>
                );
              })}

              {/* Bars */}
              {chartData.map((data, index) => {
                const barHeight = (data.steps / maxSteps) * (CHART_HEIGHT - 60);
                const barWidth = selectedRange === '12months' 
                  ? (CHART_WIDTH - 60) / chartData.length - 2
                  : (CHART_WIDTH - 60) / chartData.length;
                const x = 30 + index * ((CHART_WIDTH - 60) / chartData.length) + (barWidth > 4 ? (barWidth - 4) / 2 : 0);
                const y = CHART_HEIGHT - barHeight - 20;
                const isSelected = selectedDate && 
                  selectedDate.year === data.year &&
                  selectedDate.month === data.month &&
                  selectedDate.day === data.day;

                return (
                  <React.Fragment key={index}>
                    <Rect
                      x={x}
                      y={y}
                      width={Math.max(barWidth, 4)}
                      height={barHeight}
                      fill={isSelected ? "#00A855" : (data.steps >= STEP_GOAL ? "#00C166" : "#D0D0D0")}
                      rx={selectedRange === '12months' ? 2 : 10}
                    />
                    {isSelected && (
                      <Circle
                        cx={x + Math.max(barWidth, 4) / 2}
                        cy={CHART_HEIGHT - 10}
                        r={6}
                        fill="#00C166"
                      />
                    )}
                    {selectedRange === '7days' && (
                      <SvgText
                        x={x + Math.max(barWidth, 4) / 2}
                        y={CHART_HEIGHT - 2}
                        fontSize={10}
                        fill={isSelected ? '#000' : '#999'}
                        textAnchor="middle"
                      >
                        {data.day}
                      </SvgText>
                    )}
                  </React.Fragment>
                );
              })}
            </Svg>

            {/* Invisible touchable areas for bars */}
            {selectedRange !== '12months' && (
              <View style={styles.barTouchAreas}>
                {chartData.map((data, index) => {
                  const barWidth = (CHART_WIDTH - 60) / chartData.length;
                  const x = 30 + index * barWidth;
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.barTouchArea,
                        {
                          left: x,
                          width: barWidth,
                        },
                      ]}
                      activeOpacity={0.7}
                      onPress={() => {
                        setSelectedDate({ year: data.year, month: data.month, day: data.day });
                      }}
                    />
                  );
                })}
              </View>
            )}

            {/* Selected date tooltip */}
            {selectedDate && selectedRange !== '12months' && (() => {
              const selectedData = chartData.find(
                (d) => d.year === selectedDate.year && d.month === selectedDate.month && d.day === selectedDate.day
              );
              if (!selectedData) return null;
              const index = chartData.indexOf(selectedData);
              const x = 30 + index * ((CHART_WIDTH - 60) / chartData.length) + ((CHART_WIDTH - 60) / chartData.length) / 2;

              return (
                <View
                  style={[
                    styles.tooltip,
                    {
                      left: x - 80,
                      top: CHART_HEIGHT - ((selectedData.steps / maxSteps) * (CHART_HEIGHT - 60)) - 60,
                    },
                  ]}
                >
                  <Text style={styles.tooltipDate}>
                    {formatSelectedDate()}, {t('week')}{getWeekday(selectedData.date)} {'>'}
                  </Text>
                  <Text style={styles.tooltipSteps}>
                    {selectedData.steps.toLocaleString()} {t('steps')}
                  </Text>
                  <View style={styles.tooltipArrow} />
                </View>
              );
            })()}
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
  rangeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  rangeButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFF',
  },
  rangeButtonActive: {
    backgroundColor: '#E8E8E8',
  },
  rangeButtonText: {
    fontSize: 14,
    color: '#999',
  },
  rangeButtonTextActive: {
    color: '#000',
    fontWeight: '600',
  },
  dateRange: {
    fontSize: 14,
    color: '#666',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  statValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
  },
  goalBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  goalBadgeText: {
    fontSize: 12,
    color: '#00C166',
  },
  chartCard: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  chartContainer: {
    position: 'relative',
  },
  barTouchAreas: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: CHART_HEIGHT,
  },
  barTouchArea: {
    position: 'absolute',
    top: 0,
    height: CHART_HEIGHT,
  },
  tooltip: {
    position: 'absolute',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 160,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  tooltipDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  tooltipSteps: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00C166',
  },
  tooltipArrow: {
    position: 'absolute',
    bottom: -6,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#E8F5E9',
  },
});

