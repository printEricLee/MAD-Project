import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card } from './Card';
import { useTranslation } from '../utils/i18n';

export default function SleepClock() {
  const { t } = useTranslation();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [is24HourFormat, setIs24HourFormat] = useState(false);

  const toggleFormat = () => {
    setIs24HourFormat(!is24HourFormat);
  };

  const formatTime = (date: Date) => {
    const hours = is24HourFormat ? date.getHours() : date.getHours() % 12 || 12;
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    const period = !is24HourFormat && date.getHours() >= 12 ? ' PM' : ' AM';

    return `${hours}:${minutes}:${seconds}${!is24HourFormat ? period : ''}`;
  };

  useEffect(() => {
    const timerId = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timerId);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.timeCard}>
        <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
      </View>
      <TouchableOpacity onPress={toggleFormat}>
        <Card style={styles.formatCard}>
          <Text style={styles.formatText}>
            {is24HourFormat ? t('hourFormat24') : t('hourFormat12')}
          </Text>
        </Card>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 10,
    borderRadius: 6,
    marginVertical: 10,
  },
  timeText: {
    fontSize: 60,
    color: '#6be1ffff',
    fontWeight: 'bold',
  },
  timeCard: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 6,
    elevation: 3,
    backgroundColor: '#999',
    shadowOffset: { width: 1, height: 1 },
    shadowColor: '#333',
    shadowOpacity: 0.3,
    shadowRadius: 2,
    marginHorizontal: 4,
    marginVertical: 6,
  },
  formatCard: {
    marginVertical: 5,
  },
  formatText: {
    fontSize: 16,
    textAlign: 'center',
  },
});

