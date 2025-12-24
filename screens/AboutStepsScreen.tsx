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

export const AboutStepsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>關於步數</Text>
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
            您可以使用手機的感測器來追蹤步數。
          </Text>

          <Text style={styles.sectionTitle}>瞭解您的步數</Text>

          <Text style={styles.paragraph}>
            您的步數是根據設備感測器偵測到的數據進行計算的。應用程式會自動識別規律的運動模式，例如步行時的上下或前後移動，並將其判定為一步。
          </Text>

          <Text style={styles.paragraph}>
            需要注意的是，除了實際步行之外，其他類型的移動也可能會被計算為步數，例如：
          </Text>

          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• 車輛移動時的震動</Text>
            <Text style={styles.bulletPoint}>• 騎單車時的動作</Text>
            <Text style={styles.bulletPoint}>• 手部移動或擺動</Text>
          </View>

          <Text style={styles.paragraph}>
            將手機放在錢包、包袋或口袋中時，可能會影響步數的準確度，因為感測器可能無法準確識別您的步行模式。
          </Text>

          <Text style={styles.paragraph}>
            如果您剛開始使用應用程式，可能還需要走幾步才會顯示步數。這是因為感測器需要一些時間來識別和建立您的運動模式。
          </Text>

          <Text style={styles.sectionTitle}>距離計算</Text>

          <Text style={styles.paragraph}>
            距離是根據您的步數和估計的步幅長度進行計算的。
          </Text>

          <Text style={styles.paragraph}>
            步幅長度會根據您的個人資料（例如身高）和當前的運動節奏（每分鐘步數）進行動態調整，以提供更準確的距離估算。
          </Text>

          <Text style={styles.paragraph}>
            您可以在個人資料頁面中設定您的身高，這將有助於提高距離計算的準確性。
          </Text>

          <Text style={styles.sectionTitle}>卡路里計算</Text>

          <Text style={styles.paragraph}>
            卡路里消耗是根據您的步數、體重和運動強度進行估算的。這些數據僅供參考，實際消耗可能會因個人體質、運動強度和其他因素而有所不同。
          </Text>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              為了獲得最準確的步數追蹤，建議將手機隨身攜帶，並確保應用程式具有必要的權限。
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

