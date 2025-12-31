import { Pedometer } from 'expo-sensors';
import { Platform, Alert, Linking } from 'react-native';
import { useStepStore } from '../stores/stepStore';
import { getTranslation } from '../utils/i18n';

/**
 * PedometerService - 步數追蹤服務
 * 
 * 使用 Expo Pedometer 模組進行步數追蹤：
 * 1. 優先使用系統的 Pedometer API（最準確）
 * 2. 如果 Pedometer 不可用，使用加速度計作為備用方案
 * 3. 最後使用模擬數據（僅用於測試）
 * 
 * 注意事項：
 * - iOS: 需要 NSMotionUsageDescription 權限
 * - Android: 需要 ACTIVITY_RECOGNITION 權限
 * - 在 Expo Go 中，某些功能可能有限制
 */
class PedometerService {
  private subscription: any = null;
  private accelerometerSubscription: any = null; // 加速度計訂閱（備用方案）
  private lastStepCount: number = 0;
  private isActive: boolean = false;
  private mockInterval: NodeJS.Timeout | null = null;
  private useMockData: boolean = false;
  private useAccelerometer: boolean = false; // 是否使用加速度計直接檢測
  private checkInterval: NodeJS.Timeout | null = null; // 定期檢查步數變化
  private lastKnownSteps: number = 0; // 最後已知的步數
  
  // 加速度計步數檢測相關變量
  private accelerometerData: Array<{ x: number; y: number; z: number; timestamp: number }> = [];
  private stepCountFromAccelerometer: number = 0;
  private lastAccelerometerMagnitude: number = 0;
  private stepThreshold: number = 0.8; // 步數檢測閾值（降低以提高靈敏度）
  private stepCooldown: number = 0; // 步數冷卻時間（避免重複計算）
  private lastPeakTime: number = 0; // 上次峰值時間
  private peakValues: number[] = []; // 峰值數組

  /**
   * 檢查並請求 Pedometer 權限
   */
  private async checkAndRequestPermissions(): Promise<boolean> {
    try {
      // 檢查 Pedometer 是否可用
      const isAvailable = await Pedometer.isAvailableAsync();
      
      if (!isAvailable) {
        console.warn('⚠️ Pedometer is not available on this device');
        return false;
      }

      // 請求權限（iOS 需要，Android 10+ 也需要）
      try {
        const permission = await Pedometer.requestPermissionsAsync();
        if (!permission.granted) {
          console.warn('⚠️ Pedometer permission not granted');
          
          if (Platform.OS === 'android') {
            Alert.alert(
              getTranslation('permissionRequired'),
              getTranslation('pedometerPermissionAndroid'),
              [
                { text: getTranslation('cancel'), style: 'cancel' },
                { 
                  text: getTranslation('openSettings'), 
                  onPress: () => {
                    Linking.openSettings();
                  }
                }
              ]
            );
          } else {
            Alert.alert(
              getTranslation('permissionRequired'),
              getTranslation('pedometerPermissionIOS'),
              [
                { text: getTranslation('cancel'), style: 'cancel' },
                { 
                  text: getTranslation('openSettings'), 
                  onPress: () => {
                    Linking.openSettings();
                  }
                }
              ]
            );
          }
          
          return false;
        }
        
        console.log('✅ Pedometer permission granted');
        return true;
      } catch (error) {
        // 某些版本可能沒有 requestPermissionsAsync，直接返回 true
        console.log('⚠️ requestPermissionsAsync not available, continuing...');
        return true;
      }
    } catch (error) {
      console.error('Error checking Pedometer permissions:', error);
      return false;
    }
  }

  /**
   * 獲取今日初始步數（從今天 00:00 開始到現在的步數）
   */
  private async getTodayStepCount(): Promise<number> {
    try {
      const isAvailable = await Pedometer.isAvailableAsync();
      if (!isAvailable) {
        return 0;
      }

      const end = new Date();
      const start = new Date();
      start.setHours(0, 0, 0, 0); // 今天 00:00

      try {
        const result = await Pedometer.getStepCountAsync(start, end);
        if (result && result.steps !== undefined) {
          console.log(`📊 Today's steps (from system): ${result.steps}`);
          return result.steps;
        }
        return 0;
      } catch (error) {
        // Android 上某些設備可能不支援 getStepCountAsync
        console.warn('⚠️ getStepCountAsync not supported, will use watchStepCount only');
        return 0;
      }
    } catch (error) {
      console.error('Error getting today step count:', error);
      return 0;
    }
  }

  /**
   * 啟動步數追蹤
   * 優先使用系統的 Pedometer API
   */
  async start() {
    if (this.isActive) {
      console.log('⚠️ PedometerService is already active');
      return;
    }

    console.log('🚀 Starting PedometerService...');

    // 1. 優先嘗試使用系統 Pedometer API
    const isAvailable = await Pedometer.isAvailableAsync();
    if (isAvailable) {
      console.log('✅ Pedometer API is available');
      
      // 檢查並請求權限
      const hasPermission = await this.checkAndRequestPermissions();
      if (hasPermission) {
        // 獲取今日初始步數
        const todaySteps = await this.getTodayStepCount();
        if (todaySteps > 0) {
          this.lastStepCount = todaySteps;
          this.lastKnownSteps = todaySteps;
          const { updateSteps, updateHourlyStep } = useStepStore.getState();
          updateSteps(todaySteps);
          
          // 分配步數到當前小時（簡單分配）
          const currentHour = new Date().getHours();
          updateHourlyStep(currentHour, todaySteps);
        }

        // 開始監聽即時步數更新
        console.log('📱 Starting Pedometer.watchStepCount()...');
        console.log('   This will track your actual steps in real-time!');
        
        this.subscription = Pedometer.watchStepCount((result) => {
          const currentSteps = result.steps;
          this.lastKnownSteps = currentSteps;
          
          // 更新步數（如果發生變化）
          if (currentSteps !== this.lastStepCount) {
            console.log(`📊 Step update: ${this.lastStepCount} → ${currentSteps} (+${currentSteps - this.lastStepCount})`);
            this.updateStepsIfChanged(currentSteps);
          }
        });

        this.isActive = true;
        this.useMockData = false;
        this.useAccelerometer = false;
        
        // 添加定期檢查機制（每1秒檢查一次，確保 UI 及時更新）
        this.checkInterval = setInterval(() => {
          if (this.lastKnownSteps > 0) {
            const { steps } = useStepStore.getState();
            if (steps !== this.lastKnownSteps) {
              this.updateStepsIfChanged(this.lastKnownSteps);
            }
          }
        }, 1000);

        return;
      } else {
        console.warn('⚠️ Pedometer permission denied, trying fallback...');
      }
    } else {
      console.warn('⚠️ Pedometer API is not available');
    }

    // 2. 如果 Pedometer 不可用，嘗試使用加速度計（備用方案）
    console.log('🔄 Trying accelerometer fallback...');
    const { Accelerometer } = require('expo-sensors');
    const accelerometerAvailable = await Accelerometer.isAvailableAsync();
    if (accelerometerAvailable) {
      console.log('✅ Accelerometer is available - using as fallback');
      this.useAccelerometer = true;
      this.startAccelerometerStepDetection();
      return;
    }

    // 3. 最後使用模擬數據（僅用於測試）
    console.warn('⚠️ No sensors available, using mock data');
    this.useMockData = true;
    this.startMockData();
  }

  /**
   * 更新步數（如果發生變化）
   */
  private updateStepsIfChanged(currentSteps: number) {
    const stepDiff = currentSteps - this.lastStepCount;

    if (stepDiff > 0) {
      const { updateSteps, updateHourlyStep } = useStepStore.getState();
      const currentHour = new Date().getHours();
      
      // 更新總步數（距離會根據身高自動計算）
      updateSteps(currentSteps);
      
      // 更新每小時步數
      const { hourlySteps } = useStepStore.getState();
      const currentHourSteps = hourlySteps[currentHour] || 0;
      updateHourlyStep(currentHour, currentHourSteps + stepDiff);
      
      this.lastStepCount = currentSteps;
    }
  }

  private startMockData() {
    if (this.mockInterval) return;
    
    this.isActive = true;
    // Initialize with some mock steps
    const initialSteps = 421;
    this.lastStepCount = initialSteps;
    const { updateSteps, updateHourlyStep } = useStepStore.getState();
    const currentHour = new Date().getHours();
    updateSteps(initialSteps);
    
    // Update hourly steps with some distribution
    const hourlyDistribution = [50, 30, 20, 15, 25, 40, 60, 80, 100, 120, 90, 70];
    hourlyDistribution.forEach((steps, hour) => {
      if (hour <= currentHour) {
        updateHourlyStep(hour, steps);
      }
    });

    // 模擬步數增量 - 更頻繁地更新以模擬實時效果
    // 每1秒更新一次，模擬真實的步行速度（約每分鐘60-120步）
    console.log('🔄 Starting mock data interval...');
    this.mockInterval = setInterval(() => {
      const { steps } = useStepStore.getState();
      
      // 模擬真實的步行速度：每1秒增加1-2步（相當於每分鐘60-120步）
      // 這是一個合理的步行速度範圍
      const stepsToAdd = Math.floor(Math.random() * 2) + 1; // 1-2步
      const newSteps = steps + stepsToAdd;
      const stepDiff = newSteps - this.lastStepCount;
      
      if (stepDiff > 0) {
        const { updateSteps, updateHourlyStep } = useStepStore.getState();
        const currentHour = new Date().getHours();
        updateSteps(newSteps);
        
        const { hourlySteps } = useStepStore.getState();
        const currentHourSteps = hourlySteps[currentHour] || 0;
        updateHourlyStep(currentHour, currentHourSteps + stepDiff);
        
        console.log(`📈 Mock data: ${steps} → ${newSteps} (+${stepDiff} steps)`);
      } else {
        console.warn(`⚠️ Mock data: No step increase (current: ${steps}, last: ${this.lastStepCount})`);
      }
      
      this.lastStepCount = newSteps;
      this.lastKnownSteps = newSteps;
    }, 1000); // 每1秒更新一次
  }

  /**
   * 使用加速度計直接檢測步數（備用方案）
   */
  private startAccelerometerStepDetection() {
    if (this.accelerometerSubscription) {
      console.warn('⚠️ Accelerometer detection already started');
      return;
    }
    
    const { Accelerometer } = require('expo-sensors');
    
    this.isActive = true;
    this.useAccelerometer = true;
    const { steps } = useStepStore.getState();
    this.stepCountFromAccelerometer = steps || 0;
    this.lastStepCount = steps || 0;
    
    // 設置加速度計更新頻率
    Accelerometer.setUpdateInterval(50); // 50ms = 20Hz
    
    this.accelerometerSubscription = Accelerometer.addListener((data: { x: number; y: number; z: number }) => {
      this.processAccelerometerData(data);
    });
    
    console.log('✅ Accelerometer step detection started (fallback mode)');
    console.log(`   Initial steps: ${this.stepCountFromAccelerometer}`);
  }

  /**
   * 處理加速度計數據並檢測步數
   * 使用改進的峰值檢測算法，針對 Expo Go 優化
   */
  private processAccelerometerData(data: { x: number; y: number; z: number }) {
    const timestamp = Date.now();
    
    // 計算加速度的總量（magnitude）
    const magnitude = Math.sqrt(data.x * data.x + data.y * data.y + data.z * data.z);
    
    // 保存峰值（用於模式識別）
    this.peakValues.push(magnitude);
    if (this.peakValues.length > 15) {
      this.peakValues.shift(); // 只保留最近15個值
    }
    
    // 檢測峰值：當加速度從低到高再到低，形成一個峰值（代表一步）
    if (this.peakValues.length >= 8 && this.lastAccelerometerMagnitude > 0) {
      // 計算當前窗口的平均值和變化
      const recentValues = this.peakValues.slice(-8);
      const currentValue = magnitude;
      const avgValue = recentValues.reduce((a, b) => a + b, 0) / recentValues.length;
      const maxValue = Math.max(...recentValues);
      const minValue = Math.min(...recentValues);
      
      // 檢測峰值：當前值明顯高於平均值，且有明顯的變化範圍
      const isSignificantChange = (maxValue - minValue) > 0.3; // 有明顯的變化
      const isAboveAverage = currentValue > avgValue + 0.2; // 高於平均值
      const isPeak = isSignificantChange && isAboveAverage && currentValue > 9.5; // 超過重力加速度
      
      // 確保兩次步數檢測之間至少間隔400ms（避免重複計算）
      const timeSinceLastStep = timestamp - this.lastPeakTime;
      
      if (isPeak && timeSinceLastStep > 400 && this.stepCooldown <= 0) {
        this.stepCountFromAccelerometer++;
        this.lastPeakTime = timestamp;
        this.stepCooldown = 12; // 設置冷卻時間（12個數據點 ≈ 600ms）
        
        // 更新步數
        const { updateSteps, updateHourlyStep } = useStepStore.getState();
        const currentHour = new Date().getHours();
        updateSteps(this.stepCountFromAccelerometer);
        
        const { hourlySteps } = useStepStore.getState();
        const currentHourSteps = hourlySteps[currentHour] || 0;
        updateHourlyStep(currentHour, currentHourSteps + 1);
        
        console.log(`🚶 Step #${this.stepCountFromAccelerometer} detected (accelerometer)`);
      }
    }
    
    // 更新冷卻時間
    if (this.stepCooldown > 0) {
      this.stepCooldown--;
    }
    
    this.lastAccelerometerMagnitude = magnitude;
  }

  stop() {
    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }
    if (this.accelerometerSubscription) {
      this.accelerometerSubscription.remove();
      this.accelerometerSubscription = null;
    }
    if (this.mockInterval) {
      clearInterval(this.mockInterval);
      this.mockInterval = null;
    }
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isActive = false;
    this.useAccelerometer = false;
    this.useMockData = false;
    console.log('🛑 PedometerService stopped');
  }

  /**
   * 獲取初始步數
   * 優先從系統獲取今日步數，如果不可用則從 store 獲取
   */
  async getInitialStepCount(): Promise<number> {
    try {
      // 嘗試從系統獲取今日步數
      const todaySteps = await this.getTodayStepCount();
      if (todaySteps > 0) {
        this.lastStepCount = todaySteps;
        return todaySteps;
      }

      // 如果系統不可用，從 store 獲取
      const { steps } = useStepStore.getState();
      if (steps > 0) {
        this.lastStepCount = steps;
        return steps;
      }
      
      // 最後返回 0
      return 0;
    } catch (error) {
      console.error('Error getting initial step count:', error);
      return 0;
    }
  }
}

export const pedometerService = new PedometerService();

