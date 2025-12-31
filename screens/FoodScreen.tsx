import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useFoodStore } from '../stores/foodStore';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTranslation } from '../utils/i18n';

const { width } = Dimensions.get('window');

export const FoodScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  const { getDailyFoods, calorieGoal, getCalorieRange, loadFoods, removeFood } = useFoodStore();
  const [selectedDateIndex, setSelectedDateIndex] = useState(6); // Default to today
  const [showMenu, setShowMenu] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<'all' | 'breakfast' | 'lunch' | 'dinner' | 'snack'>('all');

  useEffect(() => {
    loadFoods();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadFoods();
    }, [loadFoods])
  );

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
        fullDate: date,
      });
    }
    return dates;
  };

  const dates = generateDates();
  const selectedDate = dates[selectedDateIndex]?.fullDate || new Date();
  const dailyFoods = getDailyFoods(selectedDate);
  const calorieRange = getCalorieRange();

  // Filter foods by meal type
  const filteredFoods = useMemo(() => {
    if (selectedMealType === 'all') {
      return dailyFoods.foods;
    }
    return dailyFoods.foods.filter((food) => food.mealType === selectedMealType);
  }, [dailyFoods.foods, selectedMealType]);

  // Group foods by meal type
  const foodsByMeal = useMemo(() => {
    const grouped: { [key: string]: typeof dailyFoods.foods } = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: [],
    };
    dailyFoods.foods.forEach((food) => {
      const mealType = food.mealType || 'snack';
      if (grouped[mealType]) {
        grouped[mealType].push(food);
      }
    });
    return grouped;
  }, [dailyFoods.foods]);

  const handleRemoveFood = (foodId: string) => {
    Alert.alert(t('deleteFood'), t('confirmDelete'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: () => removeFood(foodId, selectedDate),
      },
    ]);
  };

  // Validate calorieGoal to prevent division by zero
  const safeCalorieGoal = Math.max(1, calorieGoal || 2000);
  const safeTotalCalories = Math.max(0, Number(dailyFoods.totalCalories) || 0);
  const caloriesProgress = Math.min(100, Math.max(0, (safeTotalCalories / safeCalorieGoal) * 100));
  const maxCalories = Math.max(safeCalorieGoal, safeTotalCalories, calorieRange.max);

  // Calculate macronutrient percentages with validation
  const safeCarbs = Math.max(0, Number(dailyFoods.totalCarbs) || 0);
  const safeFat = Math.max(0, Number(dailyFoods.totalFat) || 0);
  const safeProtein = Math.max(0, Number(dailyFoods.totalProtein) || 0);
  const totalMacros = safeCarbs + safeFat + safeProtein;
  const carbsPercent = totalMacros > 0 ? (safeCarbs / totalMacros) * 100 : 0;
  const fatPercent = totalMacros > 0 ? (safeFat / totalMacros) * 100 : 0;
  const proteinPercent = totalMacros > 0 ? (safeProtein / totalMacros) * 100 : 0;

  // Target percentages (typical recommendations)
  const targetCarbsPercent = 55;
  const targetFatPercent = 25;
  const targetProteinPercent = 20;

  // Pie chart component
  const PieChart = ({ carbs: c, fat: f, protein: p, size = 80 }: { carbs: number; fat: number; protein: number; size?: number }) => {
    const radius = size / 2 - 5;
    const center = size / 2;
    
    const total = c + f + p;
    if (total === 0) {
      return (
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#E0E0E0"
            strokeWidth={8}
          />
        </Svg>
      );
    }

    const carbsAngle = (c / total) * 360;
    const fatAngle = (f / total) * 360;
    const proteinAngle = (p / total) * 360;

    let currentAngle = -90; // Start from top

    const getArcPath = (angle: number, startAngle: number) => {
      if (angle <= 0) return '';
      if (angle >= 360) {
        // Full circle
        return `M ${center} ${center} m -${radius} 0 a ${radius} ${radius} 0 1 1 ${radius * 2} 0 a ${radius} ${radius} 0 1 1 -${radius * 2} 0`;
      }
      
      const startRad = (startAngle * Math.PI) / 180;
      const endRad = ((startAngle + angle) * Math.PI) / 180;
      const x1 = center + radius * Math.cos(startRad);
      const y1 = center + radius * Math.sin(startRad);
      const x2 = center + radius * Math.cos(endRad);
      const y2 = center + radius * Math.sin(endRad);
      const largeArc = angle > 180 ? 1 : 0;
      return `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    };

    return (
      <Svg width={size} height={size}>
        {/* Carbs */}
        {c > 0 && (
          <Path
            d={getArcPath(carbsAngle, currentAngle)}
            fill="#4A90E2"
          />
        )}
        {currentAngle += carbsAngle}
        
        {/* Fat */}
        {f > 0 && (
          <Path
            d={getArcPath(fatAngle, currentAngle)}
            fill="#FF9800"
          />
        )}
        {currentAngle += fatAngle}
        
        {/* Protein */}
        {p > 0 && (
          <Path
            d={getArcPath(proteinAngle, currentAngle)}
            fill="#FFC107"
          />
        )}
      </Svg>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('food')}</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity
            style={styles.headerIcon}
            onPress={() => navigation.navigate('FoodStatistics')}
          >
            <Ionicons name="bar-chart-outline" size={24} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowMenu(true)}>
            <Ionicons name="ellipsis-vertical" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Date Selector */}
        <View style={styles.dateSelector}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateScrollContent}>
            {dates.map((date, index) => {
              const isSelected = index === selectedDateIndex;
              const dateFoods = getDailyFoods(date.fullDate);
              const hasFood = dateFoods.foods.length > 0;

              return (
                <TouchableOpacity
                  key={index}
                  style={[styles.dateItem, isSelected && styles.dateItemSelected]}
                  onPress={() => setSelectedDateIndex(index)}
                >
                  <Text style={[styles.dateNumber, isSelected && styles.dateNumberSelected]}>
                    {date.day}
                  </Text>
                  {hasFood && !isSelected && <View style={styles.foodDot} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={styles.goalButton}>
            <Text style={styles.goalDate}>
              {selectedDate.getMonth() + 1}/{selectedDate.getDate()}
            </Text>
            <Text style={styles.goalCalories}>{calorieGoal.toLocaleString()}</Text>
          </View>
        </View>

        {/* Calorie Summary Card */}
        <Card style={styles.calorieCard}>
          <Text style={styles.calorieValue}>{dailyFoods.totalCalories.toLocaleString()} {t('kcal')}</Text>
          <Text style={styles.calorieGoal}>{t('goal')} {calorieGoal.toLocaleString()}</Text>
          
          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBackground}>
                {/* Target Range Indicator */}
                <View
                  style={[
                    styles.targetRange,
                    {
                      left: `${(calorieRange.min / maxCalories) * 100}%`,
                      width: `${((calorieRange.max - calorieRange.min) / maxCalories) * 100}%`,
                    },
                  ]}
                />
                {/* Current Progress */}
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(100, (dailyFoods.totalCalories / maxCalories) * 100)}%`,
                    },
                  ]}
                />
              </View>
              <View style={styles.progressLabels}>
                <Text style={styles.progressLabel}>0</Text>
                <Text style={styles.progressLabel}>{maxCalories.toLocaleString()}</Text>
              </View>
            </View>
            <Text style={styles.targetRangeText}>
              {t('targetRange')} {calorieRange.min.toLocaleString()} - {calorieRange.max.toLocaleString()} {t('kcal')}
            </Text>
          </View>
        </Card>

        {/* Nutritional Information Card */}
        <Card style={styles.nutritionCard}>
          <View style={styles.nutritionHeader}>
            <Text style={styles.nutritionTitle}>{t('nutritionInfo')}</Text>
          </View>

          {/* Macronutrients */}
          <View style={styles.macrosList}>
            <View style={styles.macroItem}>
              <View style={styles.macroLeft}>
                <View style={[styles.macroDot, { backgroundColor: '#4A90E2' }]} />
                <Text style={styles.macroLabel}>{t('carbs')}</Text>
              </View>
              <Text style={styles.macroValue}>{Math.round(dailyFoods.totalCarbs)} {t('g')}</Text>
            </View>
            <View style={styles.macroItem}>
              <View style={styles.macroLeft}>
                <View style={[styles.macroDot, { backgroundColor: '#FF9800' }]} />
                <Text style={styles.macroLabel}>{t('fat')}</Text>
              </View>
              <Text style={styles.macroValue}>{Math.round(dailyFoods.totalFat)} {t('g')}</Text>
            </View>
            <View style={styles.macroItem}>
              <View style={styles.macroLeft}>
                <View style={[styles.macroDot, { backgroundColor: '#FFC107' }]} />
                <Text style={styles.macroLabel}>{t('protein')}</Text>
              </View>
              <Text style={styles.macroValue}>{Math.round(dailyFoods.totalProtein)} {t('g')}</Text>
            </View>
          </View>

          {/* Pie Charts */}
          <View style={styles.chartsContainer}>
            <View style={styles.chartItem}>
              <Text style={styles.chartLabel}>{t('targetRatio')}</Text>
              <PieChart carbs={targetCarbsPercent} fat={targetFatPercent} protein={targetProteinPercent} />
              <View style={styles.chartLegend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#4A90E2' }]} />
                  <Text style={styles.legendText}>{targetCarbsPercent}%</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#FF9800' }]} />
                  <Text style={styles.legendText}>{targetFatPercent}%</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#FFC107' }]} />
                  <Text style={styles.legendText}>{targetProteinPercent}%</Text>
                </View>
              </View>
            </View>
            <View style={styles.chartItem}>
              <Text style={styles.chartLabel}>{t('actualRatio')}</Text>
              <PieChart
                carbs={totalMacros > 0 ? dailyFoods.totalCarbs : 0}
                fat={totalMacros > 0 ? dailyFoods.totalFat : 0}
                protein={totalMacros > 0 ? dailyFoods.totalProtein : 0}
              />
              <View style={styles.chartLegend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#4A90E2' }]} />
                  <Text style={styles.legendText}>{totalMacros > 0 ? Math.round(carbsPercent) : 0}%</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#FF9800' }]} />
                  <Text style={styles.legendText}>{totalMacros > 0 ? Math.round(fatPercent) : 0}%</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#FFC107' }]} />
                  <Text style={styles.legendText}>{totalMacros > 0 ? Math.round(proteinPercent) : 0}%</Text>
                </View>
              </View>
            </View>
          </View>
        </Card>

        {/* Meal Type Filter */}
        {dailyFoods.foods.length > 0 && (
          <View style={styles.mealFilterContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mealFilterContent}>
              <TouchableOpacity
                style={[styles.mealFilterButton, selectedMealType === 'all' && styles.mealFilterButtonActive]}
                onPress={() => setSelectedMealType('all')}
              >
                <Text style={[styles.mealFilterText, selectedMealType === 'all' && styles.mealFilterTextActive]}>
                  {t('all')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mealFilterButton, selectedMealType === 'breakfast' && styles.mealFilterButtonActive]}
                onPress={() => setSelectedMealType('breakfast')}
              >
                <Ionicons name="sunny" size={16} color={selectedMealType === 'breakfast' ? '#FFF' : '#666'} />
                <Text style={[styles.mealFilterText, selectedMealType === 'breakfast' && styles.mealFilterTextActive]}>
                  {t('breakfast')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mealFilterButton, selectedMealType === 'lunch' && styles.mealFilterButtonActive]}
                onPress={() => setSelectedMealType('lunch')}
              >
                <Ionicons name="sunny-outline" size={16} color={selectedMealType === 'lunch' ? '#FFF' : '#666'} />
                <Text style={[styles.mealFilterText, selectedMealType === 'lunch' && styles.mealFilterTextActive]}>
                  {t('lunch')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mealFilterButton, selectedMealType === 'dinner' && styles.mealFilterButtonActive]}
                onPress={() => setSelectedMealType('dinner')}
              >
                <Ionicons name="moon" size={16} color={selectedMealType === 'dinner' ? '#FFF' : '#666'} />
                <Text style={[styles.mealFilterText, selectedMealType === 'dinner' && styles.mealFilterTextActive]}>
                  {t('dinner')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mealFilterButton, selectedMealType === 'snack' && styles.mealFilterButtonActive]}
                onPress={() => setSelectedMealType('snack')}
              >
                <Ionicons name="cafe" size={16} color={selectedMealType === 'snack' ? '#FFF' : '#666'} />
                <Text style={[styles.mealFilterText, selectedMealType === 'snack' && styles.mealFilterTextActive]}>
                  {t('snack')}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )}

        {/* Add Food Button */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddFood', { date: selectedDate.getTime() })}
        >
          <Ionicons name="add-circle" size={24} color="#2196F3" />
          <Text style={styles.addButtonText}>{t('addFood')}</Text>
        </TouchableOpacity>

        {/* Food List by Meal Type */}
        {selectedMealType === 'all' ? (
          // Show grouped by meal type
          Object.entries(foodsByMeal).map(([mealType, foods]) => {
            if (foods.length === 0) return null;
            const mealLabels: { [key: string]: string } = {
              breakfast: t('breakfast'),
              lunch: t('lunch'),
              dinner: t('dinner'),
              snack: t('snack'),
            };
            const mealIcons: { [key: string]: string } = {
              breakfast: 'sunny',
              lunch: 'sunny-outline',
              dinner: 'moon',
              snack: 'cafe',
            };
            const mealCalories = foods.reduce((sum, f) => sum + f.calories, 0);

            return (
              <View key={mealType} style={styles.mealSection}>
                <View style={styles.mealSectionHeader}>
                  <View style={styles.mealSectionLeft}>
                    <Ionicons name={mealIcons[mealType] as any} size={20} color="#2196F3" />
                    <Text style={styles.mealSectionTitle}>{mealLabels[mealType]}</Text>
                  </View>
                  <Text style={styles.mealSectionCalories}>{mealCalories} {t('kcal')}</Text>
                </View>
                {foods.map((food) => (
                  <Card key={food.id} style={styles.foodItem}>
                    <View style={styles.foodItemHeader}>
                      <View style={styles.foodItemLeft}>
                        <Text style={styles.foodName}>{food.name}</Text>
                        {food.amount && food.unit && (
                          <Text style={styles.foodAmount}>
                            {food.amount} {food.unit}
                          </Text>
                        )}
                      </View>
                      <TouchableOpacity onPress={() => handleRemoveFood(food.id)}>
                        <Ionicons name="close-circle" size={20} color="#999" />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.foodItemMetrics}>
                      <Text style={styles.foodMetric}>{food.calories} {t('kcal')}</Text>
                      <Text style={styles.foodMetric}>{t('carbs')} {food.carbs}{t('g')}</Text>
                      <Text style={styles.foodMetric}>{t('fat')} {food.fat}{t('g')}</Text>
                      <Text style={styles.foodMetric}>{t('protein')} {food.protein}{t('g')}</Text>
                    </View>
                  </Card>
                ))}
              </View>
            );
          })
        ) : (
          // Show filtered foods
          filteredFoods.length > 0 ? (
            <View style={styles.foodList}>
              {filteredFoods.map((food) => (
                <Card key={food.id} style={styles.foodItem}>
                  <View style={styles.foodItemHeader}>
                    <View style={styles.foodItemLeft}>
                      <Text style={styles.foodName}>{food.name}</Text>
                      {food.amount && food.unit && (
                        <Text style={styles.foodAmount}>
                          {food.amount} {food.unit}
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity onPress={() => handleRemoveFood(food.id)}>
                      <Ionicons name="close-circle" size={20} color="#999" />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.foodItemMetrics}>
                    <Text style={styles.foodMetric}>{food.calories} {t('kcal')}</Text>
                    <Text style={styles.foodMetric}>{t('carbs')} {food.carbs}{t('g')}</Text>
                    <Text style={styles.foodMetric}>{t('fat')} {food.fat}{t('g')}</Text>
                    <Text style={styles.foodMetric}>{t('protein')} {food.protein}{t('g')}</Text>
                  </View>
                </Card>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="restaurant-outline" size={64} color="#CCC" />
              <Text style={styles.emptyText}>{t('noFoodRecords')}</Text>
            </View>
          )
        )}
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
                navigation.navigate('CaloriesGoal');
              }}
            >
              <Ionicons name="flag-outline" size={20} color="#000" />
              <Text style={styles.menuItemText}>{t('setGoal')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                navigation.navigate('FoodStatistics');
              }}
            >
              <Ionicons name="bar-chart-outline" size={20} color="#000" />
              <Text style={styles.menuItemText}>{t('statistics')}</Text>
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
    flex: 1,
    textAlign: 'center',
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
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dateScrollContent: {
    flex: 1,
    paddingRight: 12,
  },
  dateItem: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    minWidth: 40,
    paddingVertical: 8,
  },
  dateItemSelected: {
    backgroundColor: '#E3F2FD',
    borderRadius: 20,
    paddingHorizontal: 12,
  },
  dateNumber: {
    fontSize: 16,
    color: '#666',
  },
  dateNumberSelected: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  foodDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#4CAF50',
    marginTop: 4,
  },
  goalButton: {
    backgroundColor: '#E8F5E9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
  },
  goalDate: {
    fontSize: 12,
    color: '#666',
  },
  goalCalories: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  calorieCard: {
    margin: 16,
  },
  calorieValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  calorieGoal: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  progressContainer: {
    marginTop: 16,
  },
  progressBarContainer: {
    marginBottom: 8,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  targetRange: {
    position: 'absolute',
    top: 0,
    height: '100%',
    backgroundColor: '#E8F5E9',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#4CAF50',
  },
  progressFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  progressLabel: {
    fontSize: 12,
    color: '#999',
  },
  targetRangeText: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  nutritionCard: {
    margin: 16,
    marginTop: 0,
  },
  nutritionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  nutritionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  macrosList: {
    marginBottom: 24,
  },
  macroItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  macroLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  macroLabel: {
    fontSize: 16,
    color: '#000',
  },
  macroValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  chartsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  chartItem: {
    alignItems: 'center',
  },
  chartLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  chartLegend: {
    marginTop: 8,
    alignItems: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 16,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  addButtonText: {
    fontSize: 16,
    color: '#2196F3',
    marginLeft: 8,
    fontWeight: '500',
  },
  foodList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  foodItem: {
    marginBottom: 12,
  },
  foodItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  foodItemLeft: {
    flex: 1,
  },
  foodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  foodItemMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  foodMetric: {
    fontSize: 14,
    color: '#666',
  },
  mealFilterContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  mealFilterContent: {
    gap: 8,
  },
  mealFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    gap: 4,
  },
  mealFilterButtonActive: {
    backgroundColor: '#2196F3',
  },
  mealFilterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  mealFilterTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  mealSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  mealSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mealSectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mealSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  mealSectionCalories: {
    fontSize: 14,
    color: '#666',
  },
  foodAmount: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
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

