import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useWater } from '@/contexts/water-context';
import GlobalCss from '../assets/css/style';

const ITEM_HEIGHT = 70;

export default function SubRecord() {

  const {
    recordDate,
  } = useWater();

  return (
    <View style={GlobalCss.background}>
      <ScrollView
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={true}
      >
        {recordDate.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No record now</Text>
          </View>
        ) : (
          recordDate.map((item: any) => (
            <View key={item.id} style={styles.row}>
              <Text style={styles.record}>
                {item.time.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })}
              </Text>
              <Text style={styles.record}>+{item.quan}ml</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    marginLeft: 20,
    marginTop: 20,
    fontWeight: 'bold',
    fontSize: 15,
  },
  count: {
    marginLeft: 20,
    marginBottom: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  recordCount: {
    position: 'absolute',
    right: 10,
    margin: 20,
  },
  listContainer: {
    maxHeight: ITEM_HEIGHT * 5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  record: {
    fontSize: 18,
    margin: 10,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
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
