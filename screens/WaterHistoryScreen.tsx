import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { useWaterStore } from '../stores/waterStore';
import { useTranslation } from '../utils/i18n';
import { Card } from '../components/Card';
import { WaterRecordList } from '../components/WaterRecordList';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 80;
const CHART_HEIGHT = 200;
const BAR_WIDTH = (CHART_WIDTH - 60) / 7;

export const WaterHistoryScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { records, settings, getTodayRecords, loadRecords } = useWaterStore();
  const [selectedBar, setSelectedBar] = useState<number | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    loadRecords();
  }, []);

  // Calculate statistics
  const calculateStats = () => {
    const recordsByDate: { [key: string]: any[] } = {};

    records.forEach((record) => {
      const dateKey = new Date(record.time).toDateString();
      if (!recordsByDate[dateKey]) {
        recordsByDate[dateKey] = [];
      }
      recordsByDate[dateKey].push(record);
    });

    const dailyTotals = Object.entries(recordsByDate).map(([date, records]) => ({
      date,
      total: records.reduce((sum, r) => sum + r.amount, 0),
      count: records.length,
    }));

    // Calculate average (total amount / number of days with records)
    const totalAmount = dailyTotals.reduce((sum, day) => sum + day.total, 0);
    const avgAmount = dailyTotals.length > 0 ? Math.round(totalAmount / dailyTotals.length) : 0;

    // Calculate goals hit (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toDateString();
    });

    const goalsHit = last7Days.filter((dateStr) => {
      const dayTotal = dailyTotals.find((d) => d.date === dateStr);
      return dayTotal && dayTotal.total >= settings.dailyGoal;
    }).length;

    const successRate = Math.round((goalsHit / 7) * 100);

    return { avgAmount, goalsHit, successRate, dailyTotals };
  };

  const { avgAmount, goalsHit, successRate, dailyTotals } = calculateStats();

  // Generate 7-day chart data
  const generate7DayChart = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const chartData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();

      const dayData = dailyTotals.find((d) => d.date === dateStr);
      const total = dayData ? dayData.total : 0;

      chartData.push({
        day: days[date.getDay() === 0 ? 6 : date.getDay() - 1],
        total,
        date: dateStr,
      });
    }

    const maxValue = Math.max(...chartData.map((d) => d.total), settings.dailyGoal, 600);
    return { chartData, maxValue };
  };

  const { chartData, maxValue } = generate7DayChart();

  // Get recent activity (last 7 days)
  const getRecentActivity = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toDateString();
    });

    return last7Days
      .map((dateStr) => {
        const dayData = dailyTotals.find((d) => d.date === dateStr);
        if (!dayData) return null;

        const date = new Date(dateStr);
        const percentage = Math.round((dayData.total / settings.dailyGoal) * 100);

        return {
          date,
          dateStr,
          total: dayData.total,
          count: dayData.count,
          percentage: Math.min(percentage, 100),
        };
      })
      .filter(Boolean)
      .reverse();
  };

  const recentActivity = getRecentActivity();
  const todayRecords = getTodayRecords();

  const handleBarPress = (index: number, x: number, y: number) => {
    setSelectedBar(index);
    setTooltipPosition({ x, y });
  };

  const handleBarRelease = () => {
    setTimeout(() => setSelectedBar(null), 2000);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('history')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Statistics Cards */}
        <View style={styles.statsContainer}>
          <Card style={[styles.statCard, styles.blueCard]}>
            <Ionicons name="water" size={32} color="#3b82f6" />
            <Text style={styles.statValue}>{avgAmount}</Text>
            <Text style={styles.statLabel}>{t('mlAverage')}</Text>
          </Card>
          <Card style={[styles.statCard, styles.greenCard]}>
            <Ionicons name="flag" size={32} color="#10b981" />
            <Text style={styles.statValue}>{goalsHit}/7</Text>
            <Text style={styles.statLabel}>{t('goalsHit')}</Text>
          </Card>
          <Card style={[styles.statCard, styles.purpleCard]}>
            <Ionicons name="person" size={32} color="#8b5cf6" />
            <Text style={styles.statValue}>{successRate}%</Text>
            <Text style={styles.statLabel}>{t('successRate')}</Text>
          </Card>
        </View>

        {/* 7-Day Overview Chart */}
        <Card style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View style={styles.chartTitleRow}>
              <Text style={styles.chartTitle}>{t('sevenDayOverview')}</Text>
              <Ionicons name="trending-up" size={24} color="#3b82f6" />
            </View>
          </View>
          <Text style={styles.chartSubtitle}>{t('trackHydrationProgress')}</Text>

          <View style={styles.chartContainer}>
            <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
              {/* Grid lines */}
              {[0, 150, 300, 450, 600].map((value, index) => {
                const y = CHART_HEIGHT - 40 - (value / maxValue) * (CHART_HEIGHT - 60);
                if (y < 0 || y > CHART_HEIGHT - 40) return null;

                return (
                  <G key={index}>
                    <Line
                      x1={30}
                      y1={y}
                      x2={CHART_WIDTH - 30}
                      y2={y}
                      stroke="#e5e7eb"
                      strokeWidth="1"
                      strokeDasharray="4,4"
                    />
                    <SvgText
                      x={25}
                      y={y + 4}
                      fontSize="10"
                      fill="#6b7280"
                      textAnchor="end"
                    >
                      {value}
                    </SvgText>
                  </G>
                );
              })}

              {/* Bars */}
              {chartData.map((data, index) => {
                const barHeight = data.total > 0
                  ? ((data.total / maxValue) * (CHART_HEIGHT - 60))
                  : 0;
                const x = 40 + index * (BAR_WIDTH + 5);
                const y = CHART_HEIGHT - 40 - barHeight;

                return (
                  <G key={index}>
                    <Rect
                      x={x}
                      y={y}
                      width={BAR_WIDTH}
                      height={barHeight || 0}
                      fill={selectedBar === index ? "#2563eb" : "#3b82f6"}
                      rx={4}
                      opacity={selectedBar === index ? 0.9 : 1}
                    />
                    <SvgText
                      x={x + BAR_WIDTH / 2}
                      y={CHART_HEIGHT - 20}
                      fontSize="11"
                      fill="#374151"
                      textAnchor="middle"
                      fontWeight="500"
                    >
                      {data.day}
                    </SvgText>
                  </G>
                );
              })}
            </Svg>

            {/* Interactive touchable bars */}
            <View style={styles.barsContainer} pointerEvents="box-none">
              {chartData.map((data, index) => {
                const x = 40 + index * (BAR_WIDTH + 5);

                return (
                  <Pressable
                    key={index}
                    style={[
                      styles.barTouchable,
                      {
                        left: x,
                        width: BAR_WIDTH,
                        height: CHART_HEIGHT - 40,
                      }
                    ]}
                    onPressIn={() => {
                      const centerX = x + BAR_WIDTH / 2;
                      const centerY = 50;
                      handleBarPress(index, centerX, centerY);
                    }}
                    onPressOut={handleBarRelease}
                  />
                );
              })}
            </View>

            {/* Tooltip */}
            {selectedBar !== null && chartData[selectedBar] && (
              <View
                style={[
                  styles.tooltip,
                  {
                    left: Math.max(10, Math.min(tooltipPosition.x - 60, CHART_WIDTH - 120)),
                    top: tooltipPosition.y - 70,
                  }
                ]}
              >
                <View style={styles.tooltipContent}>
                  <Text style={styles.tooltipDay}>
                    {chartData[selectedBar].day}
                  </Text>
                  <Text style={styles.tooltipValue}>
                    {chartData[selectedBar].total} {t('ml')}
                  </Text>
                  <Text style={styles.tooltipPercentage}>
                    {Math.round((chartData[selectedBar].total / settings.dailyGoal) * 100)}% {t('ofGoal')}
                  </Text>
                </View>
                <View style={styles.tooltipArrow} />
              </View>
            )}
          </View>
        </Card>

        {/* Recent Activity */}
        <Card style={styles.activityCard}>
          <View style={styles.chartHeader}>
            <View style={styles.chartTitleRow}>
              <Text style={styles.chartTitle}>{t('recentActivity')}</Text>
              <Ionicons name="calendar" size={24} color="#3b82f6" />
            </View>
          </View>
          <Text style={styles.chartSubtitle}>{t('yourDailyLogs')}</Text>
        </Card>

        {/* Today's Log */}
        <Card style={styles.recordsSection}>
          <View style={styles.titleRow}>
            <Text style={styles.sectionTitle}>{t('todayLog')}</Text>
            <Text style={styles.count}>{todayRecords.length} {t('entries')}</Text>
          </View>
          <Text style={styles.sectionSubtitle}>{t('drinkingHistory')}</Text>
          <WaterRecordList />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 130,
  },
  blueCard: {
    backgroundColor: '#dbeafe',
  },
  greenCard: {
    backgroundColor: '#d1fae5',
  },
  purpleCard: {
    backgroundColor: '#e9d5ff',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    textTransform: 'lowercase',
    fontWeight: '500',
  },
  chartCard: {
    marginBottom: 20,
  },
  chartHeader: {
    marginBottom: 4,
  },
  chartTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  chartSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
    marginTop: 10,
    position: 'relative',
  },
  barsContainer: {
    position: 'absolute',
    width: CHART_WIDTH,
    height: CHART_HEIGHT,
    top: 0,
    left: 0,
  },
  barTouchable: {
    position: 'absolute',
    top: 0,
  },
  tooltip: {
    position: 'absolute',
    zIndex: 1000,
  },
  tooltipContent: {
    backgroundColor: '#1f2937',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    minWidth: 110,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  tooltipDay: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  tooltipValue: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  tooltipPercentage: {
    color: '#9ca3af',
    fontSize: 11,
  },
  tooltipArrow: {
    position: 'absolute',
    bottom: -6,
    left: '50%',
    marginLeft: -6,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#1f2937',
  },
  activityCard: {
    marginBottom: 20,
  },
  recordsSection: {
    marginTop: 0,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  count: {
    fontSize: 14,
    color: '#6b7280',
  },
});

