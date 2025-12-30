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
import { useLanguageStore } from '../stores/languageStore';
import { useTranslation } from '../utils/i18n';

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
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguageStore();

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
    if (!bmi) return { label: t('notCalculated'), color: '#999' };
    if (bmi < 18.5) return { label: t('underweight'), color: '#4A90E2' };
    if (bmi < 24) return { label: t('normal'), color: '#4CAF50' };
    if (bmi < 27) return { label: t('overweight'), color: '#FF9800' };
    return { label: t('obese'), color: '#F44336' };
  };

  const bmiCategory = getBMICategory(bmi);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft} />
        <Text style={styles.headerTitle}>{t('profile')}</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Basic Information */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('basicInfo')}</Text>

          {/* Age */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('age')}</Text>
            <View style={styles.pickerContainer}>
              <NumberPicker
                value={localAge}
                onValueChange={setLocalAge}
                min={1}
                max={120}
                step={1}
              />
              <Text style={styles.unit}>{t('years')}</Text>
            </View>
          </View>

          {/* Gender */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('gender')}</Text>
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
                  {t('male')}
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
                  {t('female')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Height */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('height')}</Text>
            <View style={styles.pickerContainer}>
              <NumberPicker
                value={localHeight}
                onValueChange={setLocalHeight}
                min={100}
                max={250}
                step={1}
              />
              <Text style={styles.unit}>{t('cm')}</Text>
            </View>
          </View>

          {/* Weight */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('weight')}</Text>
            <View style={styles.pickerContainer}>
              <NumberPicker
                value={localWeight}
                onValueChange={setLocalWeight}
                min={30}
                max={200}
                step={1}
              />
              <Text style={styles.unit}>{t('kg')}</Text>
            </View>
          </View>
        </Card>

        {/* Health Indicators */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('healthIndicators')}</Text>

          {/* BMI */}
          <View style={styles.indicatorRow}>
            <View style={styles.indicatorLeft}>
              <Text style={styles.indicatorLabel}>{t('bmi')}</Text>
              <Text style={styles.indicatorDescription}>
                {t('bmiDescription')}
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
              <Text style={styles.indicatorLabel}>{t('bmr')}</Text>
              <Text style={styles.indicatorDescription}>
                {t('bmrDescription')}
              </Text>
            </View>
            <View style={styles.indicatorRight}>
              <Text style={[styles.indicatorValue, { color: '#2196F3' }]}>
                {bmr ? Math.round(bmr) : '--'}
              </Text>
              <Text style={styles.indicatorUnit}>{t('kcalPerDay')}</Text>
            </View>
          </View>
        </Card>

        {/* Language Settings */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('language')}</Text>
          <View style={styles.languageContainer}>
            <TouchableOpacity
              style={[
                styles.languageButton,
                language === 'en' && styles.languageButtonActive,
              ]}
              onPress={() => setLanguage('en')}
            >
              <Text
                style={[
                  styles.languageButtonText,
                  language === 'en' && styles.languageButtonTextActive,
                ]}
              >
                {t('english')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.languageButton,
                language === 'zh-TW' && styles.languageButtonActive,
              ]}
              onPress={() => setLanguage('zh-TW')}
            >
              <Text
                style={[
                  styles.languageButtonText,
                  language === 'zh-TW' && styles.languageButtonTextActive,
                ]}
              >
                {t('traditionalChinese')}
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Health Report */}
        <Card style={styles.sectionCard}>
          <TouchableOpacity
            style={styles.reportButton}
            onPress={() => navigation.navigate('HealthReport')}
          >
            <Ionicons name="document-text" size={24} color="#2196F3" />
            <Text style={styles.reportButtonText}>{t('healthReport')}</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </Card>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>{t('save')}</Text>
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
  headerLeft: {
    width: 24,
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
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 4,
  },
  reportButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginLeft: 12,
  },
  languageContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  languageButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  languageButtonActive: {
    backgroundColor: '#2196F3',
  },
  languageButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  languageButtonTextActive: {
    color: '#FFF',
  },
});

