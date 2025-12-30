import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Modal, TouchableOpacity } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { Card } from './Card';
import { useSleepStore } from '../stores/sleepStore';
import SleepTable, { Thr, Th, Tr, Td } from './SleepTable';
import { useTranslation } from '../utils/i18n';

export default function SleepTracker() {
  const { t } = useTranslation();
  const [show0, setShow0] = useState(false);
  const [show1, setShow1] = useState(false);
  const [show2, setShow2] = useState(false);
  const [StartDate, setStartDate] = useState(new Date());
  const [StartTime, setStartTime] = useState(new Date());
  const [EndTime, setEndTime] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);

  const { records, addRecord, removeRecord, loadRecords, getAverageDuration, getAverageDurationWeek, generateComment } = useSleepStore();

  useEffect(() => {
    loadRecords();
  }, []);

  const onChange = (event: any, selectedDate?: Date | undefined) => {
    const currentDate = selectedDate || StartTime;

    if (event.type !== 'dismissed' && selectedDate) {
      if (show1) {
        setStartTime(currentDate);
      } else if (show2) {
        setEndTime(currentDate);
      } else if (show0) {
        setStartDate(currentDate);
      }
    }
    setShow0(false);
    setShow1(false);
    setShow2(false);
  };

  function importRecord() {
    let start = StartTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    let end = EndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

    let start2 = start.split(':').map(Number);
    let end2 = end.split(':').map(Number);

    let startMinutes = start2[0] * 60 + start2[1];
    let endMinutes = end2[0] * 60 + end2[1];
    
    // Handle cross-day sleep: if end time is earlier than start time, assume next day
    if (endMinutes < startMinutes) {
      endMinutes += 24 * 60;
    }
    
    let duration = endMinutes - startMinutes;
    
    // Validate duration (should be between 1 minute and 24 hours)
    if (duration <= 0 || duration > 24 * 60) {
      alert('Invalid sleep duration. Please check your sleep and wake times.');
      return;
    }

    addRecord({
      date: StartDate.toISOString().split('T')[0],
      start: start,
      end: end,
      duration: duration,
    });

    setModalOpen(false);
  }

  const { averageHours, averageMinutes } = getAverageDuration();
  const averageDurationWeek = getAverageDurationWeek();
  const qualityComment = generateComment(averageDurationWeek);
  
  // Get translated quality comments
  const level = t(qualityComment.levelKey as any);
  const comment = t(qualityComment.commentKey as any);

  const renderTableHeader = () => (
    <View style={styles.tableContainer}>
      <SleepTable>
        <Thr>
          <Th>{t('date')}</Th>
          <Th>{t('sleepLabel')}</Th>
          <Th>{t('awake')}</Th>
          <Th>{t('action')}</Th>
        </Thr>
      </SleepTable>
    </View>
  );

  return (
    <View style={styles.container}>
      <Modal visible={modalOpen} animationType="slide">
        <View style={styles.modalContent}>
          <MaterialIcons
            name="close"
            size={24}
            style={styles.modalToggle}
            onPress={() => setModalOpen(false)}
          />

          <TouchableOpacity onPress={() => setShow0(true)}>
            <Card>
              <Text style={styles.labelText}>{t('sleepDate')}</Text>
              <Text style={styles.valueText}>{StartDate.toLocaleDateString()}</Text>
            </Card>
          </TouchableOpacity>
          {show0 && (
            <DateTimePicker
              value={StartDate}
              mode="date"
              is24Hour={true}
              onChange={onChange}
            />
          )}
          <TouchableOpacity onPress={() => setShow1(true)}>
            <Card>
              <Text style={styles.labelText}>{t('sleepTime')}</Text>
              <Text style={styles.valueText}>
                {StartTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
              </Text>
            </Card>
          </TouchableOpacity>
          {show1 && (
            <DateTimePicker
              title={t('sleepTime')}
              value={StartTime}
              mode="time"
              is24Hour={true}
              display="default"
              onChange={onChange}
            />
          )}
          <TouchableOpacity onPress={() => setShow2(true)}>
            <Card>
              <Text style={styles.labelText}>{t('awakeTime')}</Text>
              <Text style={styles.valueText}>
                {EndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
              </Text>
            </Card>
          </TouchableOpacity>
          {show2 && (
            <DateTimePicker
              title={t('awakeTime')}
              value={EndTime}
              mode="time"
              is24Hour={true}
              display="default"
              onChange={onChange}
            />
          )}
          <TouchableOpacity onPress={importRecord}>
            <Card style={styles.importButton}>
              <Text style={styles.importButtonText}>{t('addSleepRecord')}</Text>
            </Card>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Average Sleep Card - Displayed at the top */}
      <Card style={styles.averageCard}>
        <Text style={styles.cardTitle}>{t('averageSleep')}</Text>
        <View style={styles.divider} />
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>{t('allRecords')}</Text>
            <Text style={styles.statValue}>
              {`${(averageHours + averageMinutes / 60).toFixed(1)} ${t('hours')}`}
            </Text>
          </View>
          <Text style={styles.separator}>|</Text>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>{t('last7Days')}</Text>
            <Text style={styles.statValue}>{`${averageDurationWeek.toFixed(1)} ${t('hours')}`}</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <Text style={styles.qualityLabel}>{t('sleepQuality')}</Text>
        <Text style={styles.qualityLevel}>{level}</Text>
        <Text style={styles.qualityComment}>{comment}</Text>
      </Card>

      {/* Add Sleep Record Button - Displayed below Average Sleep */}
      <TouchableOpacity
        onPress={() => setModalOpen(true)}
        style={styles.addButtonContainer}
      >
        <Card style={styles.addButton}>
          <Text style={styles.addButtonText}>{t('addSleepRecord')}</Text>
        </Card>
      </TouchableOpacity>

      {/* Records List - Displayed below Add Button */}
      <FlatList
        data={records}
        renderItem={({ item }) => (
          <View style={styles.tableRowContainer}>
            <Tr>
              <Td>{item.date}</Td>
              <Td>{item.start}</Td>
              <Td>{item.end}</Td>
              <Td>
                <TouchableOpacity onPress={() => removeRecord(item.key)}>
                  <MaterialIcons name="close" size={20} color="#FF3B30" />
                </TouchableOpacity>
              </Td>
            </Tr>
          </View>
        )}
        keyExtractor={(item) => item.key.toString()}
        ListHeaderComponent={renderTableHeader}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{t('noSleepRecords')}</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  listContent: {
    padding: 10,
  },
  averageCard: {
    margin: 16,
    marginBottom: 0,
  },
  tableRowContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderTopWidth: 0,
  },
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
  labelText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  valueText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  importButton: {
    backgroundColor: '#2196F3',
    marginTop: 20,
  },
  importButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  tableContainer: {
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    overflow: 'hidden',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  cardTitle: {
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 15,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  separator: {
    fontSize: 30,
    color: '#ddd',
    marginHorizontal: 20,
  },
  qualityLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
  },
  qualityLevel: {
    fontSize: 24,
    textAlign: 'center',
    marginVertical: 10,
    color: '#2196F3',
    fontWeight: 'bold',
  },
  qualityComment: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  addButtonContainer: {
    marginVertical: 20,
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: '#2196F3',
    minWidth: 200,
  },
  addButtonText: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
});

