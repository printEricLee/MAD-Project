import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '../utils/i18n';

export const AboutStepsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t } = useTranslation();
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('aboutSteps')}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Card style={styles.contentCard}>
          {/* Illustration placeholder */}
          <View style={styles.illustrationContainer}>
            <View style={styles.shoeIllustration}>
              <Ionicons name="footsteps" size={60} color="#4A90E2" />
            </View>
          </View>

          <Text style={styles.introText}>
            {t('aboutStepsIntro')}
          </Text>

          <Text style={styles.sectionTitle}>{t('understandYourSteps')}</Text>

          <Text style={styles.paragraph}>
            {t('stepsExplanation1')}
          </Text>

          <Text style={styles.paragraph}>
            {t('stepsExplanation2')}
          </Text>

          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>{t('vehicleVibration')}</Text>
            <Text style={styles.bulletPoint}>{t('bikeMovement')}</Text>
            <Text style={styles.bulletPoint}>{t('handMovement')}</Text>
          </View>

          <Text style={styles.paragraph}>
            {t('stepsAccuracy')}
          </Text>

          <Text style={styles.paragraph}>
            {t('stepsInitialization')}
          </Text>

          <Text style={styles.sectionTitle}>{t('distanceCalculation')}</Text>

          <Text style={styles.paragraph}>
            {t('distanceExplanation1')}
          </Text>

          <Text style={styles.paragraph}>
            {t('distanceExplanation2')}
          </Text>

          <Text style={styles.paragraph}>
            {t('distanceExplanation3')}
          </Text>

          <Text style={styles.sectionTitle}>{t('calorieCalculation')}</Text>

          <Text style={styles.paragraph}>
            {t('calorieExplanation')}
          </Text>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {t('stepsTrackingTip')}
            </Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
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
  placeholder: {
    width: 24,
  },
  scrollView: {
    flex: 1,
  },
  contentCard: {
    margin: 16,
    padding: 24,
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  shoeIllustration: {
    width: 120,
    height: 80,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  introText: {
    fontSize: 16,
    color: '#000',
    marginBottom: 24,
    lineHeight: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 24,
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
    marginBottom: 16,
  },
  bulletList: {
    marginLeft: 16,
    marginBottom: 16,
  },
  bulletPoint: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
    marginBottom: 8,
  },
  footer: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    fontStyle: 'italic',
  },
});

