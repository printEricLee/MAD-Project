import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { NumberPicker } from '../components/NumberPicker';
import { Ionicons } from '@expo/vector-icons';
import { useGoalStore } from '../stores/goalStore';

export const StepsGoalScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { stepsGoal, setStepsGoal, saveGoals } = useGoalStore();
  const [localGoal, setLocalGoal] = useState(stepsGoal);

  const handleSave = () => {
    setStepsGoal(localGoal);
    saveGoals();
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>設定目標</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.instructionText}>
          設定每日步數目標以協助您保持健康活力。
        </Text>

        <Card style={styles.contentCard}>
          <Text style={styles.cardTitle}>每日步數</Text>
          
          <View style={styles.numberPickerContainer}>
            <NumberPicker
              value={localGoal}
              onValueChange={setLocalGoal}
              min={1000}
              max={20000}
              step={100}
            />
          </View>
        </Card>

        <Text style={styles.badgeHint}>
          您的步數目標必須至少為 6,000 步才能獲得連勝徽章。
        </Text>

        <View style={styles.saveButtonContainer}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>儲存</Text>
          </TouchableOpacity>
        </View>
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
    paddingTop: 16,
    paddingBottom: 8,
    lineHeight: 20,
  },
  contentCard: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
    padding: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 24,
  },
  numberPickerContainer: {
    marginVertical: 16,
  },
  badgeHint: {
    fontSize: 14,
    color: '#666',
    paddingHorizontal: 16,
    marginBottom: 24,
    lineHeight: 20,
  },
  saveButtonContainer: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  saveButton: {
    backgroundColor: '#00C166',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
});
