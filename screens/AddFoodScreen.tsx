import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFoodStore, FoodItem, CustomFood } from '../stores/foodStore';
import { Card } from '../components/Card';
import { NumberPicker } from '../components/NumberPicker';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '../utils/i18n';
import { useLanguageStore } from '../stores/languageStore';

const { width } = Dimensions.get('window');

// Common foods database - base data (nutritional values are language-independent)
const COMMON_FOODS_BASE = [
  { calories: 130, carbs: 28, fat: 0.3, protein: 2.7, unitKey: 'grams100' },
  { calories: 165, carbs: 0, fat: 3.6, protein: 31, unitKey: 'grams100' },
  { calories: 155, carbs: 1.1, fat: 11, protein: 13, unitKey: 'piece' },
  { calories: 52, carbs: 14, fat: 0.2, protein: 0.3, unitKey: 'grams100' },
  { calories: 89, carbs: 23, fat: 0.3, protein: 1.1, unitKey: 'grams100' },
  { calories: 389, carbs: 66, fat: 6.9, protein: 17, unitKey: 'grams100' },
  { calories: 247, carbs: 41, fat: 4.2, protein: 13, unitKey: 'grams100' },
  { calories: 42, carbs: 5, fat: 1, protein: 3.4, unitKey: 'milliliters100' },
  { calories: 59, carbs: 3.6, fat: 3.3, protein: 10, unitKey: 'grams100' },
  { calories: 208, carbs: 0, fat: 12, protein: 20, unitKey: 'grams100' },
  { calories: 25, carbs: 5, fat: 0.3, protein: 3, unitKey: 'grams100' },
  { calories: 18, carbs: 3.9, fat: 0.2, protein: 0.9, unitKey: 'grams100' },
  { calories: 250, carbs: 30, fat: 8, protein: 12, unitKey: 'serving' },
  { calories: 131, carbs: 25, fat: 1.1, protein: 5, unitKey: 'grams100' },
  { calories: 250, carbs: 0, fat: 15, protein: 26, unitKey: 'grams100' },
  { calories: 76, carbs: 1.9, fat: 4.8, protein: 8, unitKey: 'grams100' },
  { calories: 2, carbs: 0, fat: 0, protein: 0, unitKey: 'milliliters100' },
  { calories: 2, carbs: 0, fat: 0, protein: 0.3, unitKey: 'milliliters100' },
];

// Food names by language
const FOOD_NAMES: Record<string, string[]> = {
  'zh-TW': [
    '白米飯', '雞胸肉', '雞蛋', '蘋果', '香蕉', '燕麥', '全麥麵包', '牛奶',
    '優格', '鮭魚', '花椰菜', '番茄', '雞蛋三明治', '義大利麵', '牛肉', '豆腐', '綠茶', '咖啡'
  ],
  'en': [
    'White Rice', 'Chicken Breast', 'Egg', 'Apple', 'Banana', 'Oats', 'Whole Wheat Bread', 'Milk',
    'Yogurt', 'Salmon', 'Broccoli', 'Tomato', 'Egg Sandwich', 'Pasta', 'Beef', 'Tofu', 'Green Tea', 'Coffee'
  ],
};

// Helper function to get common foods based on language
const getCommonFoods = (language: 'en' | 'zh-TW', t: (key: string) => string) => {
  const names = FOOD_NAMES[language] || FOOD_NAMES['en'];
  return COMMON_FOODS_BASE.map((food, index) => ({
    name: names[index],
    calories: food.calories,
    carbs: food.carbs,
    fat: food.fat,
    protein: food.protein,
    unit: t(food.unitKey),
  }));
};

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

type FoodSource = {
  name: string;
  calories: number;
  carbs: number;
  fat: number;
  protein: number;
  unit: string;
  isCustom?: boolean;
  customId?: string;
};

export const AddFoodScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { t } = useTranslation();
  const { language } = useLanguageStore();
  const { addFood, customFoods, addCustomFood, updateCustomFood, deleteCustomFood } = useFoodStore();
  const selectedDate = route.params?.date 
    ? new Date(route.params.date) 
    : new Date();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMealType, setSelectedMealType] = useState<MealType>('breakfast');
  const [selectedFood, setSelectedFood] = useState<FoodSource | null>(null);
  const [amount, setAmount] = useState(100);
  const [showAmountModal, setShowAmountModal] = useState(false);
  const [showCustomFoodModal, setShowCustomFoodModal] = useState(false);
  const [editingCustomFood, setEditingCustomFood] = useState<CustomFood | null>(null);
  
  // Custom food form state
  const [customFoodName, setCustomFoodName] = useState('');
  const [customFoodCalories, setCustomFoodCalories] = useState(100);
  const [customFoodCarbs, setCustomFoodCarbs] = useState(0);
  const [customFoodFat, setCustomFoodFat] = useState(0);
  const [customFoodProtein, setCustomFoodProtein] = useState(0);
  const [customFoodUnit, setCustomFoodUnit] = useState(t('grams100'));

  // Get common foods based on current language
  const commonFoods = useMemo(() => {
    return getCommonFoods(language, t);
  }, [language, t]);

  // Combine common foods and custom foods
  const allFoods = useMemo(() => {
    const common: FoodSource[] = commonFoods.map((f) => ({ ...f, isCustom: false }));
    const custom: FoodSource[] = customFoods.map((f) => ({
      name: f.name,
      calories: f.calories,
      carbs: f.carbs,
      fat: f.fat,
      protein: f.protein,
      unit: f.unit,
      isCustom: true,
      customId: f.id,
    }));
    return [...common, ...custom];
  }, [commonFoods, customFoods]);

  const filteredFoods = useMemo(() => {
    if (!searchQuery) return allFoods;
    return allFoods.filter((food) =>
      food.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, allFoods]);

  useEffect(() => {
    if (editingCustomFood) {
      setCustomFoodName(editingCustomFood.name);
      setCustomFoodCalories(editingCustomFood.calories);
      setCustomFoodCarbs(editingCustomFood.carbs);
      setCustomFoodFat(editingCustomFood.fat);
      setCustomFoodProtein(editingCustomFood.protein);
      setCustomFoodUnit(editingCustomFood.unit);
      setShowCustomFoodModal(true);
    }
  }, [editingCustomFood]);

  const handleAddFood = () => {
    if (!selectedFood) return;

    // Validate amount
    if (!amount || amount <= 0 || isNaN(amount) || !isFinite(amount)) {
      Alert.alert(t('error'), t('enterValidAmount'));
      return;
    }

    // Validate food values
    const calories = selectedFood.calories ?? 0;
    const carbs = selectedFood.carbs ?? 0;
    const fat = selectedFood.fat ?? 0;
    const protein = selectedFood.protein ?? 0;

    if (isNaN(calories) || isNaN(carbs) || isNaN(fat) || isNaN(protein) ||
        !isFinite(calories) || !isFinite(carbs) || !isFinite(fat) || !isFinite(protein)) {
      Alert.alert(t('error'), t('invalidFoodData'));
      return;
    }

    const foodItem: FoodItem = {
      id: `food_${Date.now()}_${Math.random()}`,
      name: selectedFood.name || t('unknownFood'),
      calories: Math.max(0, Math.round((calories * amount) / 100)),
      carbs: Math.max(0, Math.round((carbs * amount) / 100 * 10) / 10),
      fat: Math.max(0, Math.round((fat * amount) / 100 * 10) / 10),
      protein: Math.max(0, Math.round((protein * amount) / 100 * 10) / 10),
      amount: Math.max(0, amount),
      unit: selectedFood.unit || t('grams'),
      mealType: selectedMealType,
      timestamp: selectedDate.getTime(),
    };

    addFood(foodItem, selectedDate);
    navigation.goBack();
  };

  const handleSaveCustomFood = async () => {
    // Validate name
    const trimmedName = customFoodName.trim();
    if (!trimmedName) {
      Alert.alert(t('error'), t('enterFoodName'));
      return;
    }

    // Validate unit
    const trimmedUnit = customFoodUnit.trim();
    if (!trimmedUnit) {
      Alert.alert(t('error'), t('enterUnit'));
      return;
    }

    // Validate numeric values
    const calories = Number(customFoodCalories);
    const carbs = Number(customFoodCarbs);
    const fat = Number(customFoodFat);
    const protein = Number(customFoodProtein);

    if (isNaN(calories) || isNaN(carbs) || isNaN(fat) || isNaN(protein) ||
        !isFinite(calories) || !isFinite(carbs) || !isFinite(fat) || !isFinite(protein)) {
      Alert.alert(t('error'), t('enterValidValue'));
      return;
    }

    if (calories < 0 || carbs < 0 || fat < 0 || protein < 0) {
      Alert.alert(t('error'), t('valueCannotBeNegative'));
      return;
    }

    // Sanitize values
    const sanitizedFood = {
      name: trimmedName,
      calories: Math.max(0, Math.round(calories)),
      carbs: Math.max(0, Math.round(carbs * 10) / 10),
      fat: Math.max(0, Math.round(fat * 10) / 10),
      protein: Math.max(0, Math.round(protein * 10) / 10),
      unit: trimmedUnit,
    };

    if (editingCustomFood) {
      // Update existing custom food
      await updateCustomFood(editingCustomFood.id, sanitizedFood);
    } else {
      // Add new custom food
      await addCustomFood(sanitizedFood);
    }

    // Reset form
    setCustomFoodName('');
    setCustomFoodCalories(100);
    setCustomFoodCarbs(0);
    setCustomFoodFat(0);
    setCustomFoodProtein(0);
    setCustomFoodUnit(t('grams100'));
    setEditingCustomFood(null);
    setShowCustomFoodModal(false);
  };

  const handleDeleteCustomFood = (foodId: string) => {
    Alert.alert(t('deleteFood'), t('confirmDeleteCustomFood'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: () => deleteCustomFood(foodId),
      },
    ]);
  };

  const handleEditCustomFood = (food: FoodSource) => {
    if (!food.customId) return;
    const customFood = customFoods.find((f) => f.id === food.customId);
    if (customFood) {
      setEditingCustomFood(customFood);
    }
  };

  const mealTypes: { type: MealType; label: string; icon: string }[] = [
    { type: 'breakfast', label: t('breakfast'), icon: 'sunny' },
    { type: 'lunch', label: t('lunch'), icon: 'sunny-outline' },
    { type: 'dinner', label: t('dinner'), icon: 'moon' },
    { type: 'snack', icon: 'cafe', label: t('snack') },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('addFood')}</Text>
        <TouchableOpacity onPress={() => setShowCustomFoodModal(true)}>
          <Ionicons name="add-circle" size={28} color="#2196F3" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Meal Type Selector */}
        <View style={styles.mealTypeContainer}>
          {mealTypes.map((meal) => (
            <TouchableOpacity
              key={meal.type}
              style={[
                styles.mealTypeButton,
                selectedMealType === meal.type && styles.mealTypeButtonActive,
              ]}
              onPress={() => setSelectedMealType(meal.type)}
            >
              <Ionicons
                name={meal.icon as any}
                size={20}
                color={selectedMealType === meal.type ? '#2196F3' : '#666'}
              />
              <Text
                style={[
                  styles.mealTypeText,
                  selectedMealType === meal.type && styles.mealTypeTextActive,
                ]}
              >
                {meal.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchFood')}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#999"
          />
        </View>

        {/* Food List */}
        <View style={styles.foodList}>
          {filteredFoods.map((food, index) => (
            <Card key={food.isCustom ? food.customId : index} style={styles.foodItem}>
              <TouchableOpacity
                onPress={() => {
                  setSelectedFood(food);
                  setAmount(100);
                  setShowAmountModal(true);
                }}
              >
                <View style={styles.foodItemContent}>
                  <View style={styles.foodItemLeft}>
                    <View style={styles.foodItemHeader}>
                      <Text style={styles.foodItemName}>{food.name || ''}</Text>
                      {food.isCustom && (
                        <View style={styles.customBadge}>
                          <Text style={styles.customBadgeText}>{t('custom')}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.foodItemUnit}>{food.unit || ''}</Text>
                  </View>
                  <View style={styles.foodItemRight}>
                    <Text style={styles.foodItemCalories}>{food.calories ?? 0} {t('kcal')}</Text>
                    {food.isCustom ? (
                      <View style={styles.customFoodActions}>
                        <TouchableOpacity
                          onPress={(e) => {
                            e.stopPropagation();
                            handleEditCustomFood(food);
                          }}
                          style={styles.actionButton}
                        >
                          <Ionicons name="create-outline" size={18} color="#2196F3" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={(e) => {
                            e.stopPropagation();
                            if (food.customId) handleDeleteCustomFood(food.customId);
                          }}
                          style={styles.actionButton}
                        >
                          <Ionicons name="trash-outline" size={18} color="#FF5252" />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <Ionicons name="chevron-forward" size={20} color="#999" />
                    )}
                  </View>
                </View>
                <View style={styles.foodItemMacros}>
                  <Text style={styles.foodItemMacro}>{t('carbs')} {food.carbs ?? 0}{t('g')}</Text>
                  <Text style={styles.foodItemMacro}>{t('fat')} {food.fat ?? 0}{t('g')}</Text>
                  <Text style={styles.foodItemMacro}>{t('protein')} {food.protein ?? 0}{t('g')}</Text>
                </View>
              </TouchableOpacity>
            </Card>
          ))}
        </View>
      </ScrollView>

      {/* Amount Selection Modal */}
      <Modal
        visible={showAmountModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAmountModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowAmountModal(false)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedFood?.name}</Text>
              <TouchableOpacity onPress={() => setShowAmountModal(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>

            <View style={styles.amountPickerContainer}>
              <NumberPicker
                value={amount}
                onValueChange={setAmount}
                min={10}
                max={1000}
                step={10}
              />
              <Text style={styles.amountUnit}>{selectedFood?.unit || t('grams')}</Text>
            </View>

            {selectedFood && (
              <View style={styles.previewContainer}>
                <Text style={styles.previewTitle}>{t('nutritionInfo')}</Text>
                <View style={styles.previewMetrics}>
                  <View style={styles.previewMetric}>
                    <Text style={styles.previewLabel}>{t('calories')}</Text>
                    <Text style={styles.previewValue}>
                      {Math.round((selectedFood.calories * amount) / 100)} {t('kcal')}
                    </Text>
                  </View>
                  <View style={styles.previewMetric}>
                    <Text style={styles.previewLabel}>{t('carbohydrates')}</Text>
                    <Text style={styles.previewValue}>
                      {Math.round((selectedFood.carbs * amount) / 100 * 10) / 10} {t('grams')}
                    </Text>
                  </View>
                  <View style={styles.previewMetric}>
                    <Text style={styles.previewLabel}>{t('fat')}</Text>
                    <Text style={styles.previewValue}>
                      {Math.round((selectedFood.fat * amount) / 100 * 10) / 10} {t('grams')}
                    </Text>
                  </View>
                  <View style={styles.previewMetric}>
                    <Text style={styles.previewLabel}>{t('protein')}</Text>
                    <Text style={styles.previewValue}>
                      {Math.round((selectedFood.protein * amount) / 100 * 10) / 10} {t('grams')}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            <TouchableOpacity style={styles.addButton} onPress={handleAddFood}>
              <Text style={styles.addButtonText}>{t('add')}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Custom Food Modal */}
      <Modal
        visible={showCustomFoodModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setShowCustomFoodModal(false);
          setEditingCustomFood(null);
        }}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => {
            setShowCustomFoodModal(false);
            setEditingCustomFood(null);
          }}
        >
          <Pressable style={styles.customFoodModalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingCustomFood ? t('editFood') : t('addCustomFood')}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowCustomFoodModal(false);
                  setEditingCustomFood(null);
                }}
              >
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.customFoodForm} showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>{t('foodName')}</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder={t('foodNamePlaceholder')}
                  value={customFoodName}
                  onChangeText={setCustomFoodName}
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>{t('unit')}</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder={t('unitPlaceholder')}
                  value={customFoodUnit}
                  onChangeText={setCustomFoodUnit}
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>{t('caloriesPerUnit').replace('{unit}', customFoodUnit || t('grams100'))}</Text>
                <View style={styles.numberPickerWrapper}>
                  <NumberPicker
                    value={customFoodCalories}
                    onValueChange={setCustomFoodCalories}
                    min={0}
                    max={1000}
                    step={10}
                  />
                  <Text style={styles.numberPickerUnit}>{t('kcal')}</Text>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>{t('carbsPerUnit').replace('{unit}', customFoodUnit || t('grams100'))}</Text>
                <View style={styles.numberPickerWrapper}>
                  <NumberPicker
                    value={customFoodCarbs}
                    onValueChange={setCustomFoodCarbs}
                    min={0}
                    max={100}
                    step={1}
                  />
                  <Text style={styles.numberPickerUnit}>{t('grams')}</Text>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>{t('fatPerUnit').replace('{unit}', customFoodUnit || t('grams100'))}</Text>
                <View style={styles.numberPickerWrapper}>
                  <NumberPicker
                    value={customFoodFat}
                    onValueChange={setCustomFoodFat}
                    min={0}
                    max={100}
                    step={1}
                  />
                  <Text style={styles.numberPickerUnit}>{t('grams')}</Text>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>{t('proteinPerUnit').replace('{unit}', customFoodUnit || t('grams100'))}</Text>
                <View style={styles.numberPickerWrapper}>
                  <NumberPicker
                    value={customFoodProtein}
                    onValueChange={setCustomFoodProtein}
                    min={0}
                    max={100}
                    step={1}
                  />
                  <Text style={styles.numberPickerUnit}>{t('grams')}</Text>
                </View>
              </View>
            </ScrollView>

            <View style={styles.customFoodModalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowCustomFoodModal(false);
                  setEditingCustomFood(null);
                }}
              >
                <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveCustomFood}
              >
                <Text style={styles.saveButtonText}>
                  {editingCustomFood ? t('save') : t('add')}
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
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
  },
  scrollView: {
    flex: 1,
  },
  mealTypeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  mealTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    backgroundColor: '#F5F5F5',
  },
  mealTypeButtonActive: {
    backgroundColor: '#E3F2FD',
  },
  mealTypeText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  mealTypeTextActive: {
    color: '#2196F3',
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  foodList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  foodItem: {
    marginBottom: 12,
  },
  foodItemContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  foodItemLeft: {
    flex: 1,
  },
  foodItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  foodItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginRight: 8,
  },
  customBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  customBadgeText: {
    fontSize: 10,
    color: '#2196F3',
    fontWeight: '600',
  },
  foodItemUnit: {
    fontSize: 12,
    color: '#999',
  },
  foodItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  foodItemCalories: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2196F3',
    marginRight: 8,
  },
  customFoodActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  foodItemMacros: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  foodItemMacro: {
    fontSize: 12,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 32,
    maxHeight: '80%',
  },
  customFoodModalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 32,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  amountPickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  amountUnit: {
    fontSize: 18,
    color: '#000',
    marginLeft: 12,
    fontWeight: '500',
  },
  previewContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 16,
  },
  previewMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  previewMetric: {
    flex: 1,
    minWidth: '45%',
  },
  previewLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  previewValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  addButton: {
    marginHorizontal: 20,
    backgroundColor: '#2196F3',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
  },
  customFoodForm: {
    paddingHorizontal: 20,
    maxHeight: 400,
  },
  formGroup: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  numberPickerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  numberPickerUnit: {
    fontSize: 16,
    color: '#000',
    marginLeft: 12,
    fontWeight: '500',
  },
  customFoodModalActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  saveButton: {
    backgroundColor: '#2196F3',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
});
