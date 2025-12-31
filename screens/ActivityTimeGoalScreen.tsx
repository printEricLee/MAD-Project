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
import { useGoalStore } from '../stores/goalStore';
import { useTranslation } from '../utils/i18n';

export const ActivityTimeGoalScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  const { activityMinutesGoal, setActivityMinutesGoal, saveGoals } = useGoalStore();
  const [localGoal, setLocalGoal] = useState(activityMinutesGoal);

  const handleSave = () => {
    setActivityMinutesGoal(localGoal);
    saveGoals();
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
        <Text style={styles.headerTitle}>{t('time')}</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.instructionText}>
          {t('selectActivityTimeType')}
        </Text>

        <Card style={styles.contentCard}>
          <View style={styles.optionRow}>
            <View style={styles.radioButton}>
              <View style={styles.radioButtonSelected} />
            </View>
            <Text style={styles.optionLabel}>{t('activityTime')}</Text>
            <Text style={styles.optionValue}>{localGoal} {t('minutes')}</Text>
          </View>

          <View style={styles.numberPickerContainer}>
            <NumberPicker
              value={localGoal}
              onValueChange={setLocalGoal}
              min={10}
              max={300}
              step={10}
            />
          </View>

          <Text style={styles.descriptionText}>
            {t('activityTimeDescription')}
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

