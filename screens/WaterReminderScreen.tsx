import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWaterStore } from '../stores/waterStore';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { WaterType } from '../components/WaterType';
import { WaterRecordList } from '../components/WaterRecordList';
import { useTranslation } from '../utils/i18n';
import { requestNotificationPermissions, scheduleWaterReminders } from '../services/notificationService';

export const WaterReminderScreen: React.FC<{ navigation?: any }> = () => {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { 
    settings, 
    getTodayIntake, 
    getTodayRecords,
    loadSettings,
    loadRecords,
  } = useWaterStore();
  
  const todayIntake = getTodayIntake();
  const todayRecords = getTodayRecords();
  const percentage = Math.min(Math.round((todayIntake / settings.dailyGoal) * 100), 100);
  
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  useEffect(() => {
    loadSettings();
    loadRecords();
  }, []);

  useEffect(() => {
    if (settings.notificationsEnabled) {
      requestNotificationPermissions().then((hasPermission) => {
        if (hasPermission) {
          scheduleWaterReminders(settings.reminderInterval);
        }
      });
    }
  }, [settings.reminderInterval, settings.notificationsEnabled]);

  const goToHome = () => {
    navigation.navigate('MainTabs', { screen: 'HomeTab' });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('water')}</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            onPress={() => navigation.navigate('WaterHistory')} 
            style={styles.historyButton}
          >
            <Ionicons name="time-outline" size={24} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => navigation.navigate('WaterSetting')} 
            style={styles.settingsButton}
          >
            <Ionicons name="settings-outline" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Progress Card */}
        <Card style={styles.progressCard}>
          <Text style={styles.dateText}>{formattedDate}</Text>
          
          <View style={styles.waterDisplay}>
            <View style={styles.waterInfo}>
              <Text style={styles.waterValue}>{todayIntake}</Text>
              <Text style={styles.waterUnit}>{t('ml')}</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.goalInfo}>
              <Text style={styles.goalLabel}>{t('goal')}</Text>
              <Text style={styles.goalValue}>{`${settings.dailyGoal} ${t('ml')}`}</Text>
            </View>
          </View>
          
          <View style={styles.percentageContainer}>
            <Text style={styles.percentageText}>{`${percentage}% ${t('complete')}`}</Text>
          </View>
          
          <ProgressBar
            progress={percentage}
            height={8}
            color="#3b82f6"
            showLabels={false}
          />
        </Card>

        {/* Quick Add Section */}
        <View style={styles.quickAddSection}>
          <WaterType />
        </View>

        {/* Today's Log */}
        <View style={styles.logSection}>
          <View style={styles.logHeader}>
            <Text style={styles.sectionTitle}>{t('todayLog')}</Text>
            <Text style={styles.count}>{`${todayRecords.length} ${t('entries')}`}</Text>
          </View>
          <Text style={styles.sectionSubtitle}>{t('drinkingHistory')}</Text>
          <Card style={styles.recordsCard}>
            <WaterRecordList />
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  historyButton: {
    padding: 4,
  },
  settingsButton: {
    padding: 4,
    marginLeft: 12,
  },
  scrollView: {
    flex: 1,
  },
  progressCard: {
    margin: 20,
    marginTop: 20,
    padding: 24,
  },
  dateText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  waterDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 20,
  },
  waterInfo: {
    flex: 1,
    alignItems: 'flex-start',
  },
  waterValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  waterUnit: {
    fontSize: 18,
    color: '#6b7280',
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 60,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 16,
  },
  goalInfo: {
    flex: 1,
    alignItems: 'flex-end',
  },
  goalLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  goalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  percentageContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  percentageText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3b82f6',
  },
  quickAddSection: {
    marginHorizontal: 20,
    marginTop: 8,
  },
  logSection: {
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 40,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  count: {
    fontSize: 14,
    color: '#6b7280',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  recordsCard: {
    marginTop: 8,
    padding: 0,
  },
});

