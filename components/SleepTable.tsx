import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SleepTable(props: any) {
  return <View style={styles.container}>{props.children}</View>;
}

export function Thr(props: any) {
  return <View style={styles.header}>{props.children}</View>;
}

export function Th(props: any) {
  return <Text style={styles.headerCell}>{props.children}</Text>;
}

export function Tr(props: any) {
  return <View style={styles.row}>{props.children}</View>;
}

export function Td(props: any) {
  return <Text style={styles.cell}>{props.children}</Text>;
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f0f0f0',
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    backgroundColor: '#00c7eaff',
    padding: 10,
  },
  headerCell: {
    flex: 1,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 18,
  },
  row: {
    flexDirection: 'row',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  cell: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
  },
});

