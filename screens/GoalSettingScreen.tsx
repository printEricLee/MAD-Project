import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import { useGoalStore } from '../stores/goalStore';

export const GoalSettingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { stepsGoal, activityMinutesGoal, caloriesGoal } = useGoalStore();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={24}
          color="#000"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>設定目標</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.instructionText}>
          您可以根據運動、時間和卡路里為自己設定每日目標。
        </Text>

        <Card style={styles.goalsCard}>
          {/* Steps Goal */}
          <TouchableOpacity
            style={styles.goalOption}
            onPress={() => navigation.navigate('StepsGoal')}
          >
            <View style={[styles.goalIcon, { backgroundColor: '#00C166' }]}>
              <Ionicons name="footsteps" size={24} color="#FFF" />
            </View>
            <View style={styles.goalContent}>
              <Text style={styles.goalLabel}>運動</Text>
              <Text style={styles.goalValue}>步數、{stepsGoal.toLocaleString()}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Activity Time Goal */}
          <TouchableOpacity
            style={styles.goalOption}
            onPress={() => navigation.navigate('ActivityTimeGoal')}
          >
            <View style={[styles.goalIcon, { backgroundColor: '#4A90E2' }]}>
              <Ionicons name="time-outline" size={24} color="#FFF" />
            </View>
            <View style={styles.goalContent}>
              <Text style={styles.goalLabel}>時間</Text>
              <Text style={styles.goalValue}>活動時間、{activityMinutesGoal}分鐘</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Calories Goal */}
          <TouchableOpacity
            style={styles.goalOption}
            onPress={() => navigation.navigate('CaloriesGoal')}
          >
            <View style={[styles.goalIcon, { backgroundColor: '#FF6B9D' }]}>
              <Ionicons name="flame" size={24} color="#FFF" />
            </View>
            <View style={styles.goalContent}>
              <Text style={styles.goalLabel}>卡路里</Text>
              <Text style={styles.goalValue}>運動卡路里、{caloriesGoal}千卡</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  headerPlaceholder: {
    width: 24,
  },
  scrollView: {
    flex: 1,
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    paddingHorizontal: 16,
    paddingVertical: 16,
    lineHeight: 20,
  },
  goalsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  goalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  goalIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  goalContent: {
    flex: 1,
  },
  goalLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 4,
  },
  goalValue: {
    fontSize: 14,
    color: '#666',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginLeft: 56,
  },
});

