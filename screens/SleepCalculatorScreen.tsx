import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import SleepClock from '../components/SleepClock';
import SleepTimeInput from '../components/SleepTimeInput';
import { Card } from '../components/Card';
import { useTranslation } from '../utils/i18n';

export const SleepCalculatorScreen: React.FC<{ navigation?: any }> = () => {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();

  const goToHome = () => {
    navigation.navigate('MainTabs', { screen: 'HomeTab' });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <TouchableOpacity onPress={goToHome} style={styles.homeButton}>
          <Ionicons name="home" size={24} color="#2196F3" />
          <Text style={styles.homeButtonText}>{t('home')}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.content}>
        <SleepClock />
        <Text style={styles.title}>{t('sleepTimeCalculation')}</Text>
        <SleepTimeInput />
        <TouchableOpacity
          onPress={() => navigation.navigate('SleepTracker')}
          style={styles.trackerButton}
        >
          <Card style={styles.trackerCard}>
            <View style={styles.trackerContent}>
              <Ionicons name="stats-chart" size={24} color="#2196F3" />
              <Text style={styles.trackerText}>{t('viewSleepRecords')}</Text>
            </View>
          </Card>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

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
  backButton: {
    padding: 8,
  },
  homeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F0F8FF',
  },
  homeButtonText: {
    fontSize: 16,
    color: '#2196F3',
    fontWeight: '500',
    marginLeft: 8,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 20,
    textAlign: 'center',
  },
  trackerButton: {
    width: '100%',
    paddingHorizontal: 16,
    marginTop: 20,
  },
  trackerCard: {
    backgroundColor: '#F0F8FF',
  },
  trackerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
    marginLeft: 10,
  },
});

