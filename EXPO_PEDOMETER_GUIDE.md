# Expo Go 中使用 Pedometer 步數追蹤指南

## 📦 重要說明

**`expo-pedometer` 不是一個獨立的套件！**

Pedometer 功能是 `expo-sensors` 套件的一部分。您不需要安裝 `expo-pedometer`，只需要確保已安裝 `expo-sensors`。

## ✅ 檢查已安裝的套件

請檢查您的 `package.json`：

```json
{
  "dependencies": {
    "expo-sensors": "~15.0.8"
  }
}
```

如果沒有安裝，請執行：

```bash
npx expo install expo-sensors
```

## 📝 正確的導入方式

在您的代碼中，應該這樣導入 Pedometer：

```typescript
import { Pedometer } from 'expo-sensors';
```

**不要使用：**
```typescript
// ❌ 錯誤：expo-pedometer 不存在
import { Pedometer } from 'expo-pedometer';
```

## 🔧 當前項目狀態

### ✅ 已正確配置的文件：

1. **`package.json`** - 已包含 `expo-sensors`
2. **`app.json`** - 已包含必要的權限：
   - Android: `ACTIVITY_RECOGNITION`
   - iOS: `NSMotionUsageDescription`
3. **`services/PedometerService.ts`** - 已更新為優先使用 Pedometer API

### 📋 PedometerService.ts 的主要功能：

1. **優先使用系統 Pedometer API**
   - 使用 `Pedometer.isAvailableAsync()` 檢查可用性
   - 使用 `Pedometer.requestPermissionsAsync()` 請求權限
   - 使用 `Pedometer.watchStepCount()` 監聽即時步數
   - 使用 `Pedometer.getStepCountAsync()` 獲取歷史步數

2. **備用方案**
   - 如果 Pedometer 不可用，自動降級到加速度計檢測
   - 最後使用模擬數據（僅用於測試）

## 🚀 在 Expo Go 中使用

### 1. 啟動應用

```bash
npx expo start
```

然後在手機上打開 Expo Go 應用，掃描 QR 碼。

### 2. 權限處理

當應用首次啟動時：
- **iOS**: 會自動彈出權限請求對話框
- **Android**: 可能需要手動在設置中授予「身體感測器」或「活動識別」權限

### 3. 檢查控制台日誌

應用啟動後，查看控制台輸出：

```
🚀 Starting PedometerService...
✅ Pedometer API is available
✅ Pedometer permission granted
📱 Starting Pedometer.watchStepCount()...
   This will track your actual steps in real-time!
📊 Step update: 0 → 5 (+5)
```

## ⚠️ 已知限制

### Expo Go 中的限制：

1. **歷史步數 (`getStepCountAsync`)**
   - iOS: 通常可用
   - Android: 某些設備可能不支援，會回傳 0 或失敗

2. **即時步數 (`watchStepCount`)**
   - iOS: 非常準確，直接讀取 CoreMotion
   - Android: 通常運作良好，但取決於設備硬體

3. **背景執行**
   - 在 Expo Go 中，如果應用被關閉（Kill App），計步器會停止
   - 每次打開應用時，會嘗試獲取從上次關閉到現在的步數

## 🔍 故障排除

### 問題：步數不更新

1. **檢查權限**
   - Android: 設置 → 應用 → Health → 權限 → 身體感測器
   - iOS: 設置 → 隱私 → 動作與健身

2. **檢查控制台日誌**
   - 查看是否顯示 "Pedometer API is available"
   - 查看是否顯示 "Pedometer permission granted"

3. **檢查設備支援**
   - 某些舊設備可能不支援 Pedometer
   - 應用會自動降級到加速度計或模擬數據

### 問題：權限被拒絕

應用會自動顯示提示對話框，引導用戶到設置頁面。如果用戶拒絕權限，應用會嘗試使用備用方案。

## 📚 API 參考

### Pedometer.isAvailableAsync()

檢查設備是否支援 Pedometer。

```typescript
const isAvailable = await Pedometer.isAvailableAsync();
```

### Pedometer.requestPermissionsAsync()

請求 Pedometer 權限。

```typescript
const permission = await Pedometer.requestPermissionsAsync();
if (permission.granted) {
  // 權限已授予
}
```

### Pedometer.watchStepCount(callback)

監聽即時步數更新。

```typescript
const subscription = Pedometer.watchStepCount((result) => {
  console.log(`步數: ${result.steps}`);
});

// 停止監聽
subscription.remove();
```

### Pedometer.getStepCountAsync(start, end)

獲取指定時間範圍內的步數。

```typescript
const start = new Date();
start.setHours(0, 0, 0, 0); // 今天 00:00
const end = new Date();

const result = await Pedometer.getStepCountAsync(start, end);
console.log(`今日步數: ${result.steps}`);
```

## 📱 測試建議

1. **在真實設備上測試**
   - 模擬器可能不支援 Pedometer
   - 使用 Expo Go 在真實手機上測試

2. **測試步行**
   - 拿著手機走幾步
   - 觀察步數是否即時更新

3. **檢查日誌**
   - 查看控制台輸出
   - 確認使用的檢測方式（Pedometer / Accelerometer / Mock）

## 🎯 總結

- ✅ 使用 `expo-sensors` 套件（已安裝）
- ✅ 導入方式：`import { Pedometer } from 'expo-sensors'`
- ✅ 權限已配置在 `app.json`
- ✅ `PedometerService.ts` 已更新為優先使用 Pedometer API
- ✅ 自動降級機制確保在任何情況下都能運作

現在您可以在 Expo Go 中測試步數追蹤功能了！

