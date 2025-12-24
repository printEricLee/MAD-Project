import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { NumberPicker } from '../components/NumberPicker';
import { Ionicons } from '@expo/vector-icons';
import { useProfileStore } from '../stores/profileStore';

const { width } = Dimensions.get('window');

export const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const {
    age,
    gender,
    height,
    weight,
    setAge,
    setGender,
    setHeight,
    setWeight,
    updateProfile,
    calculateBMI,
    calculateBMR,
    loadProfile,
  } = useProfileStore();

  const [localAge, setLocalAge] = useState<number>(age || 25);
  const [localGender, setLocalGender] = useState<'male' | 'female' | null>(gender);
  const [localHeight, setLocalHeight] = useState<number>(height || 170);
  const [localWeight, setLocalWeight] = useState<number>(weight || 70);

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    if (age) setLocalAge(age);
    if (gender) setLocalGender(gender);
    if (height) setLocalHeight(height);
    if (weight) setLocalWeight(weight);
  }, [age, gender, height, weight]);

  const handleSave = () => {
    updateProfile({
      age: localAge,
      gender: localGender,
      height: localHeight,
      weight: localWeight,
    });
    // Show success message or navigate back
    navigation.goBack();
  };

  const bmi = calculateBMI();
  const bmr = calculateBMR();

  const getBMICategory = (bmi: number | null): { label: string; color: string } => {
    if (!bmi) return { label: '未計算', color: '#999' };
    if (bmi < 18.5) return { label: '體重過輕', color: '#4A90E2' };
    if (bmi < 24) return { label: '正常', color: '#4CAF50' };
    if (bmi < 27) return { label: '體重過重', color: '#FF9800' };
    return { label: '肥胖', color: '#F44336' };
  };

  const bmiCategory = getBMICategory(bmi);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>個人資料</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Basic Information */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>基本資料</Text>

          {/* Age */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>年齡</Text>
            <View style={styles.pickerContainer}>
              <NumberPicker
                value={localAge}
                onValueChange={setLocalAge}
                min={1}
                max={120}
                step={1}
              />
              <Text style={styles.unit}>歲</Text>
            </View>
          </View>

          {/* Gender */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>性別</Text>
            <View style={styles.genderContainer}>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  localGender === 'male' && styles.genderButtonActive,
                ]}
                onPress={() => setLocalGender('male')}
              >
                <Ionicons
                  name="male"
                  size={24}
                  color={localGender === 'male' ? '#FFF' : '#666'}
                />
                <Text
                  style={[
                    styles.genderButtonText,
                    localGender === 'male' && styles.genderButtonTextActive,
                  ]}
                >
                  男性
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  localGender === 'female' && styles.genderButtonActive,
                ]}
                onPress={() => setLocalGender('female')}
              >
                <Ionicons
                  name="female"
                  size={24}
                  color={localGender === 'female' ? '#FFF' : '#666'}
                />
                <Text
                  style={[
                    styles.genderButtonText,
                    localGender === 'female' && styles.genderButtonTextActive,
                  ]}
                >
                  女性
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Height */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>身高</Text>
            <View style={styles.pickerContainer}>
              <NumberPicker
                value={localHeight}
                onValueChange={setLocalHeight}
                min={100}
                max={250}
                step={1}
              />
              <Text style={styles.unit}>公分</Text>
            </View>
          </View>

          {/* Weight */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>體重</Text>
            <View style={styles.pickerContainer}>
              <NumberPicker
                value={localWeight}
                onValueChange={setLocalWeight}
                min={30}
                max={200}
                step={1}
              />
              <Text style={styles.unit}>公斤</Text>
            </View>
          </View>
        </Card>

        {/* Health Indicators */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>健康指標</Text>

          {/* BMI */}
          <View style={styles.indicatorRow}>
            <View style={styles.indicatorLeft}>
              <Text style={styles.indicatorLabel}>BMI (體重指數)</Text>
              <Text style={styles.indicatorDescription}>
                用於判斷體重是否正常
              </Text>
            </View>
            <View style={styles.indicatorRight}>
              <Text style={[styles.indicatorValue, { color: bmiCategory.color }]}>
                {bmi ? bmi.toFixed(1) : '--'}
              </Text>
              <Text style={[styles.indicatorCategory, { color: bmiCategory.color }]}>
                {bmiCategory.label}
              </Text>
            </View>
          </View>

          {/* BMR */}
          <View style={styles.indicatorRow}>
            <View style={styles.indicatorLeft}>
              <Text style={styles.indicatorLabel}>基礎代謝率 (BMR)</Text>
              <Text style={styles.indicatorDescription}>
                靜態狀態下維持生命所需的最少卡路里
              </Text>
            </View>
            <View style={styles.indicatorRight}>
              <Text style={[styles.indicatorValue, { color: '#2196F3' }]}>
                {bmr ? Math.round(bmr) : '--'}
              </Text>
              <Text style={styles.indicatorUnit}>千卡/天</Text>
            </View>
          </View>
        </Card>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>儲存</Text>
        </TouchableOpacity>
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
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unit: {
    fontSize: 18,
    color: '#000',
    marginLeft: 12,
    fontWeight: '500',
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    gap: 8,
  },
  genderButtonActive: {
    backgroundColor: '#2196F3',
  },
  genderButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  genderButtonTextActive: {
    color: '#FFF',
  },
  indicatorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  indicatorLeft: {
    flex: 1,
  },
  indicatorLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  indicatorDescription: {
    fontSize: 12,
    color: '#999',
  },
  indicatorRight: {
    alignItems: 'flex-end',
  },
  indicatorValue: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  indicatorCategory: {
    fontSize: 14,
    fontWeight: '500',
  },
  indicatorUnit: {
    fontSize: 12,
    color: '#999',
  },
  saveButton: {
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 32,
    backgroundColor: '#2196F3',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
  },
});

