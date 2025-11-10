import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';

import GlobalCss from '../assets/css/style';

const ITEM_HEIGHT = 70;

export default function SubRecord({ recordDate = [],setRecordDate }: any) {
  return (
    <View style={GlobalCss.background}>
      <Text style={styles.header}>Today's Log</Text>
      <Text style={styles.count}>{recordDate.length} entries</Text>
      <Text style={styles.recordCount}>{recordDate.length} record(s)</Text>

      <ScrollView
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={true}
      >
        {recordDate.map((item: any) => (
          <View key={item.id} style={styles.row}>
            <Text style={styles.record}>
              {item.time.toLocaleTimeString('it-IT', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
            <Text style={styles.record}>+{item.quan}ml</Text>
          </View>
        ))}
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
});
