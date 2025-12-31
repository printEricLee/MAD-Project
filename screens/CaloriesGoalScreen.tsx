import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { NumberPicker } from '../components/NumberPicker';
import { Ionicons } from '@expo/vector-icons';
import { useFoodStore } from '../stores/foodStore';
import { useTranslation } from '../utils/i18n';

export const CaloriesGoalScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  const { calorieGoal, setCalorieGoal } = useFoodStore();
  const [localGoal, setLocalGoal] = useState(calorieGoal);

  const handleSave = () => {
    setCalorieGoal(localGoal);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={24}
          color="#000"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>{t('calories')}</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.instructionText}>
          {t('selectCalorieTrackingMode')}
        </Text>

        <Card style={styles.contentCard}>
          <View style={styles.optionRow}>
            <View style={styles.radioButton}>
              <View style={styles.radioButtonSelected} />
            </View>
            <Text style={styles.optionLabel}>{t('dailyCalorieGoal')}</Text>
            <Text style={styles.optionValue}>{localGoal.toLocaleString()} {t('kcal')}</Text>
          </View>

          <View style={styles.numberPickerContainer}>
            <NumberPicker
              value={localGoal}
              onValueChange={setLocalGoal}
              min={1000}
              max={5000}
              step={50}
            />
          </View>

          <Text style={styles.descriptionText}>
            {t('setDailyCalorieGoal')}
          </Text>
        </Card>

        <View style={styles.saveButtonContainer}>
          <Text style={styles.saveButton} onPress={handleSave}>
            {t('save')}
          </Text>
        </View>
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
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  headerPlaceholder: {
    width: 24,
  },
  scrollView: {
    flex: 1,
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  contentCard: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioButtonSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#000',
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    flex: 1,
  },
  optionValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  numberPickerContainer: {
    marginVertical: 16,
  },
  descriptionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginTop: 16,
  },
  saveButtonContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00C166',
    textAlign: 'center',
    paddingVertical: 12,
  },
});

