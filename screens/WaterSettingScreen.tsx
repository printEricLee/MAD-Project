import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useWaterStore } from '../stores/waterStore';
import { useTranslation } from '../utils/i18n';
import { requestNotificationPermissions, scheduleWaterReminders } from '../services/notificationService';

export const WaterSettingScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { settings, updateSettings, loadSettings } = useWaterStore();
  
  const [dailyGoal, setDailyGoal] = useState(settings.dailyGoal.toString());
  const [cupSize, setCupSize] = useState(settings.cupSize.toString());
  const [reminderInterval, setReminderInterval] = useState(settings.reminderInterval.toString());

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    setDailyGoal(settings.dailyGoal.toString());
    setCupSize(settings.cupSize.toString());
    setReminderInterval(settings.reminderInterval.toString());
  }, [settings]);

  const handleSave = async () => {
    const newSettings = {
      dailyGoal: Number(dailyGoal) || 2000,
      cupSize: Number(cupSize) || 250,
      reminderInterval: Number(reminderInterval) || 60,
      notificationsEnabled: settings.notificationsEnabled, // Keep existing value
    };
    
    await updateSettings(newSettings);
    
    // Update notifications if enabled
    if (settings.notificationsEnabled) {
      const hasPermission = await requestNotificationPermissions();
      if (hasPermission) {
        await scheduleWaterReminders(newSettings.reminderInterval);
      }
    }
    
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.background}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#000" />
          </TouchableOpacity>

          <Text style={styles.title}>{t('waterSettings')}</Text>
          <Text style={styles.note}>{t('customizeHydration')}</Text>

        {/* Daily Goal */}
        <Text style={styles.label}>{`${t('dailyGoal')} (${t('ml')})`}</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={dailyGoal}
          onChangeText={setDailyGoal}
        />
        <Text style={styles.note}>{`${t('recommended')}: 2000-3000 ${t('ml')} (8-12 cups)`}</Text>

        {/* Default Cup Size */}
        <Text style={styles.label}>{`${t('cupSize')} (${t('ml')})`}</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={cupSize}
          onChangeText={setCupSize}
        />
        <Text style={styles.note}>{t('standardCup')}</Text>

        {/* Reminder Interval */}
        <Text style={styles.label}>{`${t('reminderInterval')} (${t('minutes')})`}</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={reminderInterval}
          onChangeText={setReminderInterval}
        />
        <Text style={styles.note}>{t('howOftenRemind')}</Text>

        <View style={styles.buttonContainer}>
          {/* Save Button */}
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>{t('saveChanges')}</Text>
          </TouchableOpacity>

          {/* Cancel Button */}
          <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
          </TouchableOpacity>
        </View>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  background: {
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    width: '100%',
    maxWidth: Dimensions.get('window').width * 0.95,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    alignItems: 'center',
    color: '#1f2937',
  },
  note: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  label: {
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 4,
    fontSize: 16,
    color: '#1f2937',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  buttonContainer: {
    paddingTop: 10,
  },
  saveButton: {
    backgroundColor: '#000014',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
    height: 50,
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelButton: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
    height: 50,
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#000',
    fontSize: 16,
  },
});

