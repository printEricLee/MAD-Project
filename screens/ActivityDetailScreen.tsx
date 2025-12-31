import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useActivityStore } from '../stores/activityStore';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '../utils/i18n';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

const { width } = Dimensions.get('window');

export const ActivityDetailScreen: React.FC<{ navigation: any; route: any }> = ({ 
  navigation, 
  route 
}) => {
  const { t } = useTranslation();
  const { activities } = useActivityStore();
  const activityId = route.params?.activityId;
  const [shareViewRef, setShareViewRef] = useState<View | null>(null);

  const activity = activities.find(a => a.id === activityId);

  useEffect(() => {
    if (!activity) {
      navigation.goBack();
    }
  }, [activity, navigation]);

  if (!activity) {
    return null;
  }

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
    const weekdays = [t('sunday'), t('monday'), t('tuesday'), t('wednesday'), t('thursday'), t('friday'), t('saturday')];
    const weekday = weekdays[date.getDay()];
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return `${month}${t('month')}${day}${t('day')}${weekday} ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const distanceKm = (activity.distance / 1000).toFixed(2);
  const averageSpeed = activity.averageSpeed ? activity.averageSpeed.toFixed(1) : '0.0';
  const maxSpeedFormatted = activity.maxSpeed ? activity.maxSpeed.toFixed(1) : '0.0';
  const totalDuration = formatTime(activity.duration);
  const startDateTime = formatDateTime(activity.startTime);
  const endDateTime = formatDateTime(activity.endTime);

  // Estimate steps from distance (average step length ~0.7m)
  const estimatedSteps = Math.round(activity.distance / 0.7);

  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'running':
        return 'walk';
      case 'walking':
        return 'footsteps';
      default:
        return 'fitness';
    }
  };

  const getActivityName = (activityType: string) => {
    switch (activityType) {
      case 'running':
        return t('running');
      case 'walking':
        return t('walking');
      default:
        return t('activity');
    }
  };

  const handleShare = async () => {
    try {
      if (!shareViewRef) return;
      
      const uri = await captureRef(shareViewRef, {
        format: 'png',
        quality: 1,
      });

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: t('shareActivityRecord'),
        });
      } else {
        console.log('Sharing is not available on this platform');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const metrics = [
    { label: t('workoutDuration'), value: totalDuration, color: '#2196F3' },
    { label: t('averageSpeed'), value: `${averageSpeed} ${t('kmPerHour')}`, color: '#2196F3' },
    { label: t('maxSpeed'), value: `${maxSpeedFormatted} ${t('kmPerHour')}`, color: '#2196F3' },
    { label: t('workoutCalories'), value: `${Math.round(activity.calories)} ${t('kcal')}`, color: '#F44336' },
    { label: t('steps'), value: estimatedSteps.toLocaleString(), color: '#4CAF50' },
    { label: t('totalDuration'), value: totalDuration, color: '#2196F3' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{getActivityName(activity.activityType)}</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={handleShare}>
              <Ionicons name="share-outline" size={24} color="#000" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Shareable Content */}
        <View ref={(ref) => setShareViewRef(ref)} collapsable={false}>
          {/* Summary Card */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Ionicons name={getActivityIcon(activity.activityType)} size={64} color="#FFF" />
            </View>
            <Text style={styles.summaryDistance}>{distanceKm} {t('km')}</Text>
            {activity.startTime && (
              <Text style={styles.summaryTime}>
                {startDateTime} - {endDateTime}
              </Text>
            )}
          </View>

          {/* Details Section */}
          <View style={styles.detailsSection}>
            <View style={styles.detailsHeader}>
              <Text style={styles.detailsTitle}>{t('workoutDetails')}</Text>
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
});

