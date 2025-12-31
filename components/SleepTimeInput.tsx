import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, FlatList, TouchableOpacity, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { useTranslation } from '../utils/i18n';
import { useSleepStore } from '../stores/sleepStore';

interface SleepCycle {
  cycle: number;
  hour: number;
  time1: Date;
  str: string;
}

export default function SleepTimeInput() {
  const { t } = useTranslation();
  const { addRecord } = useSleepStore();
  const [time, setTime] = useState(new Date());
  const [show1, setShow1] = useState(false);
  const [show2, setShow2] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [isAdd, setIsAdd] = useState(false);

  const addMinToTime = (time: Date, minutes: number, add: boolean) => {
    const newTime = new Date(time);
    if (add === true) {
      newTime.setMinutes(newTime.getMinutes() + minutes);
    } else {
      newTime.setMinutes(newTime.getMinutes() - minutes);
    }
    return newTime;
  };

  const createCyclelist = (newTime: Date): SleepCycle[] => {
    const newCyclelist: SleepCycle[] = [];
    for (let i = 6; i > 0; i--) {
      newCyclelist.push({
        cycle: i,
        hour: i * 1.5,
        time1: addMinToTime(newTime, i * 90, isAdd),
        str: isAdd ? 'sleep' : 'wake up',
      });
    }
    return newCyclelist;
  };

  const [cyclelist, setCyclelist] = useState<SleepCycle[]>([]);

  const onClick = (input: boolean, add: boolean) => {
    setIsAdd(add);
    if (input === true) {
      if (add === true) {
        setShow2(true);
      } else {
        setShow1(true);
      }
    } else {
      setTime(new Date());
      setCyclelist(createCyclelist(new Date()));
      setModalOpen(true);
    }
  };

  const onChange = (event: any, selectedDate?: Date | undefined) => {
    setTime(new Date());
    const currentDate = selectedDate || time;
    setShow1(false);
    setShow2(false);

    if (event.type !== 'dismissed' && selectedDate) {
      setTime(currentDate);
      setCyclelist(createCyclelist(currentDate));
      setModalOpen(true);
    }
  };

  const handleRecordTime = (item: SleepCycle) => {
    // Calculate sleep start and end times
    const sleepStart = isAdd ? time : item.time1;
    const sleepEnd = isAdd ? item.time1 : time;
    
    // Format times
    const startTimeStr = sleepStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const endTimeStr = sleepEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    
    // Calculate duration in minutes
    const startMinutes = sleepStart.getHours() * 60 + sleepStart.getMinutes();
    let endMinutes = sleepEnd.getHours() * 60 + sleepEnd.getMinutes();
    
    // Handle next day: if end time is earlier than start time, assume next day
    if (endMinutes < startMinutes) {
      endMinutes += 24 * 60;
    }
    
    const duration = endMinutes - startMinutes;
    
    // Validate duration (should be between 1 minute and 24 hours)
    if (duration <= 0 || duration > 24 * 60) {
      Alert.alert(
        t('error'),
        t('invalidSleepDuration') || 'Invalid sleep duration. Please check your sleep and wake times.',
        [{ text: t('ok') }]
      );
      return;
    }
    
    // Use today's date for the record (since this is a calculator for planning)
    const today = new Date().toISOString().split('T')[0];
    
    // Add record
    addRecord({
      date: today,
      start: startTimeStr,
      end: endTimeStr,
      duration: duration,
    });
    
    Alert.alert(
      t('recordSuccess'),
      t('recordSuccessMessage'),
      [{ text: t('ok'), onPress: () => setModalOpen(false) }]
    );
  };

  return (
    <View>
      <Modal visible={modalOpen} animationType="slide">
        <View style={styles.modalContent}>
          <MaterialIcons
            name="close"
            size={24}
            style={styles.modalToggle}
            onPress={() => setModalOpen(false)}
          />
          <Text style={styles.modalTitle}>
            {`${isAdd ? t('ifYouSleepAt') : t('ifYouNeedToWakeUpAt')} ${time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })} ${isAdd ? t('sleep') : t('awake')}：`}
          </Text>
          <View style={styles.tableContainer}>
            <View style={styles.tableHeader}>
              <Text style={styles.headerText}>{t('sleep')}</Text>
              <Text style={styles.headerText}>{isAdd ? t('wakeUpAt') : t('sleepAt')}</Text>
            </View>
            <FlatList
              data={cyclelist}
              renderItem={({ item }) => {
                const sleepStart = isAdd ? time : item.time1;
                const sleepEnd = isAdd ? item.time1 : time;
                const startTimeStr = sleepStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
                const endTimeStr = sleepEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
                const hours = Math.floor(item.hour);
                const minutes = Math.round((item.hour - hours) * 60);
                
                return (
                  <Card style={styles.cycleCard}>
                    <View style={styles.cycleRowContainer}>
                      <View style={styles.cycleLeft}>
                        <View style={styles.iconContainer}>
                          <Ionicons name="bed" size={24} color="#666" />
                        </View>
                        <View style={styles.timeInfo}>
                          <Text style={styles.cycleHours}>
                            {`${hours} ${t('hours')}${minutes > 0 ? ` ${minutes} ${t('minutes')}` : ''}`}
                          </Text>
                          <TouchableOpacity
                            style={styles.recordButton}
                            onPress={() => handleRecordTime(item)}
                          >
                            <Text style={styles.recordButtonText}>{t('recordThisTime')}</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                      <View style={styles.cycleRight}>
                        <View style={styles.timeRangeBubble}>
                          <Text style={styles.timeRangeText}>
                            {`${startTimeStr} - ${endTimeStr}`}
                          </Text>
                        </View>
                        <View style={styles.progressBarContainer}>
                          <View style={[styles.progressBar, { width: `${(item.hour / 10) * 100}%` }]} />
                        </View>
                      </View>
                    </View>
                  </Card>
                );
              }}
            />
          </View>
        </View>
      </Modal>
      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={() => onClick(false, true)}>
          <Card>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>{t('sleepNow')}</Text>
              <Text style={styles.buttonSubtitle}>{t('sleepNowSubtitle')}</Text>
            </View>
          </Card>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onClick(true, true)}>
          <Card>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>{t('whenToWakeUp')}</Text>
              <Text style={styles.buttonSubtitle}>{t('whenToWakeUpSubtitle')}</Text>
            </View>
          </Card>
        </TouchableOpacity>
        {show1 && (
          <DateTimePicker
            title={t('whenToWakeUp')}
            value={new Date()}
            mode="time"
            is24Hour={true}
            display="default"
            onChange={onChange}
          />
        )}
        <TouchableOpacity onPress={() => onClick(true, false)}>
          <Card>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>{t('whenToSleep')}</Text>
              <Text style={styles.buttonSubtitle}>{t('whenToSleepSubtitle')}</Text>
            </View>
          </Card>
        </TouchableOpacity>
        {show2 && (
          <DateTimePicker
            title={t('whenToSleep')}
            value={new Date()}
            mode="time"
            is24Hour={true}
            display="default"
            onChange={onChange}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  modalContent: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FFF',
  },
  modalToggle: {
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#f2f2f2',
    padding: 10,
    borderRadius: 10,
    alignSelf: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  tableContainer: {
    flex: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#00c7eaff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  headerText: {
    flex: 1,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 18,
  },
  cycleCard: {
    marginVertical: 8,
    padding: 16,
  },
  cycleRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cycleLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  timeInfo: {
    flex: 1,
  },
  cycleHours: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  recordButton: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
  recordButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  cycleRight: {
    alignItems: 'flex-end',
    marginLeft: 16,
  },
  timeRangeBubble: {
    backgroundColor: '#E8D5FF',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  timeRangeText: {
    fontSize: 14,
    color: '#8B5CF6',
    fontWeight: '600',
  },
  progressBarContainer: {
    width: 80,
    height: 6,
    backgroundColor: '#F0F0F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#E8D5FF',
    borderRadius: 3,
  },
  buttonContainer: {
    padding: 10,
  },
  buttonContent: {
    alignItems: 'center',
  },
  buttonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  buttonSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

