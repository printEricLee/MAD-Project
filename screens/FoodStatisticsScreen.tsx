import React, { useState, useMemo } from 'react';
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
import { useFoodStore } from '../stores/foodStore';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Text as SvgText, Line } from 'react-native-svg';
import { useTranslation } from '../utils/i18n';

const { width } = Dimensions.get('window');
const CHART_HEIGHT = 120;
const DAYS_TO_SHOW = 7;
const BAR_WIDTH = 30;
const BAR_SPACING = 12;

export const FoodStatisticsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  const { dailyFoods, calorieGoal, loadFoods } = useFoodStore();
  const [selectedRange, setSelectedRange] = useState<'7days' | '31days'>('7days');
  const [refreshKey, setRefreshKey] = useState(0);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadFoods();
      // Force re-render by updating refresh key
      setRefreshKey(prev => prev + 1);
    }, [loadFoods])
  );

  const chartData = useMemo(() => {
    const today = new Date();
    const data = [];
    const days = selectedRange === '7days' ? 7 : 31;

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const dailyData = dailyFoods[dateKey];
      const calories = dailyData?.totalCalories || 0;

      data.push({
        date,
        calories,
        day: date.getDate(),
        month: date.getMonth() + 1,
      });
    }

    return data;
  }, [dailyFoods, selectedRange, refreshKey]);

  const maxCalories = Math.max(...chartData.map((d) => d.calories), calorieGoal, 1);
  const chartWidth = Math.max(width - 64, (BAR_WIDTH + BAR_SPACING) * chartData.length + 40);

  // Calculate statistics
  const statistics = useMemo(() => {
    const totalCalories = chartData.reduce((sum, d) => sum + d.calories, 0);
    const avgCalories = chartData.length > 0 ? Math.round(totalCalories / chartData.length) : 0;
    const daysWithFood = chartData.filter((d) => d.calories > 0).length;
    const daysMetGoal = chartData.filter((d) => d.calories >= calorieGoal * 0.9 && d.calories <= calorieGoal * 1.1).length;

    return {
      totalCalories,
      avgCalories,
      daysWithFood,
      daysMetGoal,
    };
  }, [chartData, calorieGoal]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('foodStatistics')}</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Range Selector */}
        <View style={styles.rangeSelector}>
          <TouchableOpacity
            style={[styles.rangeButton, selectedRange === '7days' && styles.rangeButtonActive]}
            onPress={() => setSelectedRange('7days')}
          >
            <Text style={[styles.rangeText, selectedRange === '7days' && styles.rangeTextActive]}>
              {t('days7')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.rangeButton, selectedRange === '31days' && styles.rangeButtonActive]}
            onPress={() => setSelectedRange('31days')}
          >
            <Text style={[styles.rangeText, selectedRange === '31days' && styles.rangeTextActive]}>
              {t('days31')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Statistics Cards */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>{t('averageCalories')}</Text>
            <Text style={styles.statValue}>{statistics.avgCalories.toLocaleString()}</Text>
            <Text style={styles.statUnit}>{t('kcalPerDay')}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>{t('totalCalories')}</Text>
            <Text style={styles.statValue}>{statistics.totalCalories.toLocaleString()}</Text>
            <Text style={styles.statUnit}>{t('kcal')}</Text>
          </Card>
        </View>

        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>{t('recordedDays')}</Text>
            <Text style={styles.statValue}>{statistics.daysWithFood}</Text>
            <Text style={styles.statUnit}>{t('days')}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>{t('goalMet')}</Text>
            <Text style={styles.statValue}>{statistics.daysMetGoal}</Text>
            <Text style={styles.statUnit}>{t('days')}</Text>
          </Card>
        </View>

        {/* Chart */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>{t('calorieTrend')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chartScrollView}>
            <Svg width={chartWidth} height={CHART_HEIGHT}>
              {/* Goal line */}
              <Line
                x1={20}
                y1={CHART_HEIGHT - (calorieGoal / maxCalories) * (CHART_HEIGHT - 40)}
                x2={chartWidth - 20}
                y2={CHART_HEIGHT - (calorieGoal / maxCalories) * (CHART_HEIGHT - 40)}
                stroke="#E0E0E0"
                strokeWidth={1}
                strokeDasharray="4,4"
              />
              {/* Bars */}
              {chartData.map((data, index) => {
                const barHeight = (data.calories / maxCalories) * (CHART_HEIGHT - 40);
                const x = 20 + index * (BAR_WIDTH + BAR_SPACING);
                const y = CHART_HEIGHT - barHeight - 20;

                return (
                  <React.Fragment key={index}>
                    <Rect
                      x={x}
                      y={y}
                      width={BAR_WIDTH}
                      height={barHeight}
                      fill="#4CAF50"
                      rx={4}
                    />
                    <SvgText
                      x={x + BAR_WIDTH / 2}
                      y={CHART_HEIGHT - 2}
                      fontSize={10}
                      fill="#999"
                      textAnchor="middle"
                    >
                      {data.day}
                    </SvgText>
                  </React.Fragment>
                );
              })}
            </Svg>
          </ScrollView>
          <View style={styles.goalLabel}>
            <Text style={styles.goalText}>{t('goalColon')} {calorieGoal.toLocaleString()} {t('kcal')}</Text>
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
  rangeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  rangeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
  },
  rangeButtonActive: {
    backgroundColor: '#2196F3',
  },
  rangeText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  rangeTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 4,
  },
  statUnit: {
    fontSize: 12,
    color: '#999',
  },
  chartCard: {
    margin: 16,
    marginTop: 0,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
  },
  chartScrollView: {
    marginBottom: 8,
  },
  goalLabel: {
    alignItems: 'flex-end',
    marginTop: 8,
  },
  goalText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
});

