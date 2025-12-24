import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRunStore } from '../stores/runStore';
import { useActivityStore } from '../stores/activityStore';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export const RunSummaryScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const {
    distance,
    duration,
    speed,
    maxSpeed,
    calories,
    startTime,
    activityType,
    path,
    reset,
  } = useRunStore();
  const { addActivity } = useActivityStore();

  // Save activity record when component mounts
  useEffect(() => {
    if (startTime && duration > 0) {
      const activityRecord = {
        id: `activity_${startTime}_${Date.now()}`,
        activityType,
        distance,
        duration,
        calories: Math.round(calories),
        startTime,
        endTime: startTime + duration * 1000,
        path: path.map((p) => ({ latitude: p.latitude, longitude: p.longitude })),
        averageSpeed: speed,
        maxSpeed,
      };
      addActivity(activityRecord);
    }
  }, []); // Only run once on mount
  
  // Estimate steps from distance (average step length ~0.7m)
  const estimatedSteps = Math.round(distance / 0.7);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDateTime = (timestamp: number | null) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
    const weekday = weekdays[date.getDay()];
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return `${month}月${day}日${weekday} ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const distanceKm = (distance / 1000).toFixed(2);
  const averageSpeed = speed.toFixed(1);
  const maxSpeedFormatted = maxSpeed.toFixed(1);
  const totalDuration = formatTime(duration);
  const startDateTime = formatDateTime(startTime);
  const endDateTime = formatDateTime(startTime ? startTime + duration * 1000 : null);

  const metrics = [
    { label: '健身持續時間', value: totalDuration, color: '#2196F3' },
    { label: '平均速度', value: `${averageSpeed} 公里/小時`, color: '#2196F3' },
    { label: '最大速度', value: `${maxSpeedFormatted} 公里/小時`, color: '#2196F3' },
    { label: '健身卡路里', value: `${Math.round(calories)} 千卡`, color: '#F44336' },
    { label: '步數', value: estimatedSteps.toLocaleString(), color: '#4CAF50' },
    { label: '總持續時間', value: totalDuration, color: '#2196F3' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>跑步</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity>
              <Ionicons name="share-outline" size={24} color="#000" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Ionicons name="walk" size={64} color="#FFF" />
          </View>
          <Text style={styles.summaryDistance}>{distanceKm} 公里</Text>
          {startTime && (
            <Text style={styles.summaryTime}>
              {startDateTime} - {endDateTime}
            </Text>
          )}
        </View>

        {/* Details Section */}
        <View style={styles.detailsSection}>
          <View style={styles.detailsHeader}>
            <Text style={styles.detailsTitle}>健身詳細資料</Text>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </View>

          <View style={styles.metricsGrid}>
            {metrics.map((metric, index) => (
              <View
                key={index}
                style={[
                  styles.metricCardWrapper,
                  index % 2 === 1 && { marginRight: 0 },
                ]}
              >
                <Card style={styles.metricCard}>
                  <Text style={styles.metricLabel}>{metric.label}</Text>
                  <Text style={[styles.metricValue, { color: metric.color }]}>
                    {metric.value}
                  </Text>
                </Card>
              </View>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              reset();
              navigation.navigate('Home');
            }}
          >
            <Text style={styles.actionButtonText}>完成</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  headerRight: {
    width: 24,
  },
  summaryCard: {
    height: 200,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  summaryIcon: {
    marginBottom: 8,
  },
  summaryDistance: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
  },
  summaryTime: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  detailsSection: {
    marginTop: 16,
    marginHorizontal: 16,
    marginBottom: 24,
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  metricCardWrapper: {
    width: (width - 48) / 2,
    marginRight: 16,
    marginBottom: 16,
  },
  metricCard: {
    width: '100%',
    marginHorizontal: 0,
    marginVertical: 0,
    padding: 16,
  },
  metricLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  actionButtons: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  actionButton: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
  },
});

