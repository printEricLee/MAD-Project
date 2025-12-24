import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStepStore } from '../stores/stepStore';
import { useGoalStore } from '../stores/goalStore';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';

const { width } = Dimensions.get('window');
const CHART_HEIGHT = 120;
const DAYS_TO_SHOW = 30; // 顯示30天的數據
const BAR_WIDTH = 20; // 每個柱狀圖的寬度
const BAR_SPACING = 8; // 柱狀圖之間的間距
const CHART_PADDING = 30; // 圖表左右邊距

export const StepDetailScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { steps, distance, calories, dailySteps, hourlySteps, updateDailyActivity, getDailyActivity, calculateStepLength } = useStepStore();
  const { stepsGoal: STEP_GOAL } = useGoalStore();
  const [showMenu, setShowMenu] = useState(false);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const scrollViewRef = React.useRef<ScrollView>(null);

  // Generate realistic mock data for past dates
  const generateMockSteps = useCallback((date: Date, dayIndex: number): number => {
    const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    // Base steps: weekends typically have fewer steps
    let baseSteps = isWeekend ? 3500 : 4500;
    
    // Add variation based on day index (more recent days might have more steps)
    const recencyFactor = 1 - (dayIndex / DAYS_TO_SHOW) * 0.3; // Recent days have 30% more steps
    baseSteps = Math.floor(baseSteps * (0.7 + recencyFactor * 0.3));
    
    // Add random variation (±20%)
    const variation = baseSteps * 0.2;
    const randomVariation = (Math.random() - 0.5) * variation;
    baseSteps = Math.floor(baseSteps + randomVariation);
    
    // Ensure steps are within reasonable range (2000-8000)
    return Math.max(2000, Math.min(8000, baseSteps));
  }, []);

  // Initialize mock data for past dates
  useEffect(() => {
    const today = new Date();
    const stepLength = calculateStepLength();
    
    for (let i = DAYS_TO_SHOW - 1; i > 0; i--) { // Skip today (i === 0)
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      
      // Check if data already exists
      const existingData = getDailyActivity(dateKey);
      if (!existingData) {
        const mockSteps = generateMockSteps(date, i);
        const mockDistance = mockSteps * stepLength;
        const mockCalories = Math.round(mockSteps * 0.04);
        const mockMinutes = Math.floor(mockSteps / 100);
        
        updateDailyActivity(dateKey, {
          steps: mockSteps,
          distance: mockDistance,
          calories: mockCalories,
          activityMinutes: mockMinutes,
          totalCaloriesBurned: 0,
        });
      }
    }
  }, [calculateStepLength, getDailyActivity, updateDailyActivity, generateMockSteps]);

  // Generate daily step data for the last N days
  const dailyData = useMemo(() => {
    const today = new Date();
    const data = [];
    for (let i = DAYS_TO_SHOW - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const simpleDateKey = `${date.getMonth() + 1}/${date.getDate()}`;
      
      let daySteps: number;
      if (i === 0) {
        // Today: use current steps
        daySteps = steps;
      } else {
        // Past dates: try to get from dailyActivity first, then dailySteps, then generate mock
        const activityData = getDailyActivity(dateKey);
        if (activityData) {
          daySteps = activityData.steps;
        } else {
          daySteps = dailySteps[simpleDateKey] || generateMockSteps(date, i);
        }
      }
      
      data.push({
        day: date.getDate(),
        month: date.getMonth() + 1,
        year: date.getFullYear(),
        date: date,
        steps: daySteps,
      });
    }
    return data;
  }, [dailySteps, steps, getDailyActivity, generateMockSteps]);

  const maxSteps = Math.max(...dailyData.map((d) => d.steps), STEP_GOAL);
  const chartWidth = Math.max(width - 64, (BAR_WIDTH + BAR_SPACING) * dailyData.length + CHART_PADDING * 2);

  // Scroll to the end (most recent dates) when component mounts
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: false });
    }, 100);
  }, []);

  const stepsProgress = (steps / STEP_GOAL) * 100;
  const distanceKm = (distance / 1000).toFixed(2);

  const formatTimeRange = (hour: number) => {
    const startHour = hour.toString().padStart(2, '0');
    const endHour = (hour + 1).toString().padStart(2, '0');
    return `${startHour}:00 - ${endHour}:00`;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>步數</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity
            onPress={() => navigation.navigate('StepStatistics')}
            style={styles.headerIcon}
          >
            <Ionicons name="bar-chart" size={24} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowMenu(true)}>
            <Ionicons name="ellipsis-vertical" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Daily Step Bar Chart */}
        <Card style={styles.chartCard}>
          <View style={styles.chartContainer}>
            <ScrollView
              ref={scrollViewRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 16 }}
              style={styles.horizontalScrollView}
            >
              <Svg width={chartWidth} height={CHART_HEIGHT}>
                {/* Goal line */}
                <Line
                  x1={CHART_PADDING}
                  y1={CHART_HEIGHT - (STEP_GOAL / maxSteps) * (CHART_HEIGHT - 40)}
                  x2={chartWidth - CHART_PADDING}
                  y2={CHART_HEIGHT - (STEP_GOAL / maxSteps) * (CHART_HEIGHT - 40)}
                  stroke="#E0E0E0"
                  strokeWidth={1}
                  strokeDasharray="4,4"
                />
                {/* Bars */}
                {dailyData.map((data, index) => {
                  const barHeight = (data.steps / maxSteps) * (CHART_HEIGHT - 40);
                  const x = CHART_PADDING + index * (BAR_WIDTH + BAR_SPACING);
                  const y = CHART_HEIGHT - barHeight - 20;
                  const isToday = index === dailyData.length - 1; // Last item is today
                  const isSelected = isToday;

                  return (
                    <React.Fragment key={index}>
                      <Rect
                        x={x}
                        y={y}
                        width={BAR_WIDTH}
                        height={barHeight}
                        fill="#00C166"
                        rx={10}
                      />
                      {isSelected && (
                        <Rect
                          x={x - 4}
                          y={CHART_HEIGHT - 10}
                          width={BAR_WIDTH + 8}
                          height={24}
                          fill="#FFF"
                          rx={12}
                        />
                      )}
                      <SvgText
                        x={x + BAR_WIDTH / 2}
                        y={CHART_HEIGHT - 2}
                        fontSize={10}
                        fill={isSelected ? '#000' : '#999'}
                        textAnchor="middle"
                      >
                        {data.day}
                      </SvgText>
                    </React.Fragment>
                  );
                })}
              </Svg>
              
              {/* Invisible touchable areas for bars */}
              <View style={[styles.barTouchAreas, { width: chartWidth }]}>
                {dailyData.map((data, index) => {
                  const x = CHART_PADDING + index * (BAR_WIDTH + BAR_SPACING);
                  
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.barTouchArea,
                        {
                          left: x - BAR_SPACING / 2,
                          width: BAR_WIDTH + BAR_SPACING,
                        },
                      ]}
                      activeOpacity={0.7}
                      onPress={() => {
                        navigation.navigate('StepDayDetail', {
                          date: {
                            year: data.year,
                            month: data.month,
                            day: data.day,
                          },
                        });
                      }}
                    />
                  );
                })}
              </View>
            </ScrollView>
            <View style={styles.goalLabel}>
              <Text style={styles.goalText}>{STEP_GOAL.toLocaleString()}</Text>
            </View>
          </View>
        </Card>

        {/* Current Day's Step Summary */}
        <Card>
          <Text style={styles.currentSteps}>{steps.toLocaleString()} 步</Text>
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

        {/* 24-Hour Step Distribution */}
        <Card>
          <Text style={styles.sectionTitle}>一天中不同時間的步數</Text>
          <View style={styles.hourlyChartContainer}>
            <Svg width={width - 64} height={100}>
              {hourlySteps.map((hourSteps, hour) => {
                const barHeight = (hourSteps / Math.max(...hourlySteps, 1)) * 60;
                const barWidth = 4;
                const hourlyChartWidth = width - 64;
                const x = (hour / 24) * (hourlyChartWidth - 40) + 20;
                const y = 80 - barHeight;

                return (
                  <Rect
                    key={hour}
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    fill={selectedHour === hour ? "#00A855" : "#00C166"}
                    rx={2}
                  />
                );
              })}
              {/* X-axis labels */}
              {[0, 6, 12, 18].map((hour) => {
                const hourlyChartWidth = width - 64;
                return (
                  <SvgText
                    key={hour}
                    x={(hour / 24) * (hourlyChartWidth - 40) + 20}
                    y={95}
                    fontSize={10}
                    fill="#999"
                    textAnchor="middle"
                  >
                    {hour}
                  </SvgText>
                );
              })}
              <SvgText
                x={(width - 64) - 20}
                y={95}
                fontSize={10}
                fill="#999"
                textAnchor="end"
              >
                (時)
              </SvgText>
            </Svg>
            
            {/* Invisible touchable areas for each hour */}
            <View style={styles.hourlyTouchAreas}>
              {hourlySteps.map((hourSteps, hour) => {
                const hourlyChartWidth = width - 64;
                const x = (hour / 24) * (hourlyChartWidth - 40) + 20;
                return (
                  <TouchableOpacity
                    key={hour}
                    style={[
                      styles.hourlyTouchArea,
                      {
                        left: x - 8,
                        width: 16,
                      },
                    ]}
                    activeOpacity={0.7}
                    onPress={() => {
                      if (hourSteps > 0) {
                        setSelectedHour(selectedHour === hour ? null : hour);
                      }
                    }}
                  />
                );
              })}
            </View>
            
            {/* Tooltip for selected hour */}
            {selectedHour !== null && hourlySteps[selectedHour] > 0 && (
              <View
                style={[
                  styles.tooltip,
                  {
                    left: (selectedHour / 24) * ((width - 64) - 40) + 20 - 60,
                    top: 80 - ((hourlySteps[selectedHour] / Math.max(...hourlySteps, 1)) * 60) - 50,
                  },
                ]}
              >
                <Text style={styles.tooltipTime}>
                  {formatTimeRange(selectedHour)}
                </Text>
                <Text style={styles.tooltipSteps}>
                  {hourlySteps[selectedHour].toLocaleString()} 步
                </Text>
                <View style={styles.tooltipArrow} />
              </View>
            )}
          </View>
        </Card>
      </ScrollView>

      {/* Menu Modal */}
      <Modal
        visible={showMenu}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <Pressable style={styles.menuOverlay} onPress={() => setShowMenu(false)}>
          <View style={styles.menuContainer}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                navigation.navigate('StepsGoal');
              }}
            >
              <Ionicons name="flag-outline" size={20} color="#000" />
              <Text style={styles.menuItemText}>設定目標</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                navigation.navigate('AboutSteps');
              }}
            >
              <Ionicons name="information-circle-outline" size={20} color="#000" />
              <Text style={styles.menuItemText}>關於步數</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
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
  scrollView: {
    flex: 1,
  },
  chartCard: {
    marginTop: 8,
  },
  chartContainer: {
    position: 'relative',
  },
  horizontalScrollView: {
    flexGrow: 0,
  },
  barTouchAreas: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: CHART_HEIGHT,
  },
  barTouchArea: {
    position: 'absolute',
    top: 0,
    height: CHART_HEIGHT,
  },
  goalLabel: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  goalText: {
    fontSize: 14,
    color: '#00C166',
    fontWeight: '600',
  },
  currentSteps: {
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
    position: 'relative',
  },
  hourlyTouchAreas: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  hourlyTouchArea: {
    position: 'absolute',
    top: 0,
    height: 100,
  },
  tooltip: {
    position: 'absolute',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  tooltipTime: {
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
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  menuContainer: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
    paddingTop: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  menuItemText: {
    fontSize: 16,
    color: '#000',
    marginLeft: 16,
  },
});
