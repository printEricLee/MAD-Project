import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useWaterStore } from '../stores/waterStore';
import { useTranslation } from '../utils/i18n';
import { Card } from './Card';

export const WaterRecordList: React.FC = () => {
  const { t } = useTranslation();
  const { getTodayRecords } = useWaterStore();
  const todayRecords = getTodayRecords();

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (todayRecords.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{t('noWaterRecords')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={todayRecords}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.recordItem}>
            <Text style={styles.recordTime}>{formatTime(item.time)}</Text>
            <Text style={styles.recordAmount}>{`+${item.amount} ${t('ml')}`}</Text>
          </View>
        )}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  recordItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  recordTime: {
    fontSize: 16,
    color: '#1f2937',
  },
  recordAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3b82f6',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
});

