# Expo Go 中使用 Pedometer 檢查報告

## ✅ 檢查結果

### 1. 套件安裝狀態

**✅ 正確：已安裝 `expo-sensors`**
- `package.json` 中已包含 `"expo-sensors": "~15.0.8"`
- **重要**：`expo-pedometer` **不是一個獨立的套件**，不需要單獨安裝
- Pedometer 功能是 `expo-sensors` 的一部分

**❌ 不需要執行：**
```bash
npm install expo-pedometer  # ❌ 這個套件不存在！
```

**✅ 正確的安裝方式（已完成）：**
```bash
npx expo install expo-sensors  # ✅ 已經安裝
```

---

### 2. 代碼導入方式

**✅ 正確：`services/PedometerService.ts`**
```typescript
import { Pedometer } from 'expo-sensors';  // ✅ 正確
```

**❌ 錯誤的方式：**
```typescript
import { Pedometer } from 'expo-pedometer';  // ❌ 這個套件不存在
```

---

### 3. 權限配置

**✅ Android 權限（`app.json`）：**
```json
"permissions": [
  "ACTIVITY_RECOGNITION"  // ✅ 已設置
]
```

**✅ iOS 權限（`app.json`）：**
```json
"infoPlist": {
  "NSMotionUsageDescription": "此應用需要動作感應器權限以追蹤您的步數。"  // ✅ 已設置
}
```

---

### 4. PedometerService.ts 實現

**✅ 已正確實現：**

1. **優先使用系統 Pedometer API**
   - ✅ 使用 `Pedometer.isAvailableAsync()` 檢查可用性
   - ✅ 使用 `Pedometer.requestPermissionsAsync()` 請求權限
   - ✅ 使用 `Pedometer.watchStepCount()` 監聽即時步數
   - ✅ 使用 `Pedometer.getStepCountAsync()` 獲取歷史步數

2. **備用方案**
   - ✅ 如果 Pedometer 不可用，自動降級到加速度計檢測
   - ✅ 最後使用模擬數據（僅用於測試）

---

### 5. 使用位置

**✅ 已在以下位置使用：**
- `screens/HomeScreen.tsx` - 啟動時初始化並開始追蹤步數

---

## 📱 在 Expo Go 中使用

### 步驟 1：確保套件已安裝
```bash
# 檢查是否已安裝 expo-sensors
npm list expo-sensors

# 如果沒有，執行：
npx expo install expo-sensors
```

### 步驟 2：啟動 Expo Go
```bash
npm start
# 或
npx expo start
```

### 步驟 3：在手機上測試
1. 使用 Expo Go 掃描 QR 碼
2. 打開應用後，查看控制台日誌
3. 應該看到以下日誌：
   ```
   🚀 Starting PedometerService...
   ✅ Pedometer API is available
   ✅ Pedometer permission granted
   📱 Starting Pedometer.watchStepCount()...
   ```

### 步驟 4：授予權限
- **Android**: 首次使用時會提示授予「身體感測器」或「活動識別」權限
- **iOS**: 首次使用時會提示授予「動作與健身」權限

---

## 🔍 故障排除

### 問題 1：步數不更新
**檢查：**
1. 查看控制台日誌，確認使用的檢測方式
2. 確認權限已授予
3. 在真實設備上測試（模擬器可能不支援）

**日誌應該顯示：**
```
✅ Pedometer API is available
✅ Pedometer permission granted
📊 Step update: 0 → 10 (+10)
```

### 問題 2：權限被拒絕
**解決方案：**
1. 前往手機設置
2. 找到應用權限設置
3. 授予「身體感測器」（Android）或「動作與健身」（iOS）權限

### 問題 3：Pedometer 不可用
**自動處理：**
- 如果 Pedometer 不可用，會自動使用加速度計作為備用
- 日誌會顯示：`🔄 Trying accelerometer fallback...`

---

## 📊 API 使用說明

### `Pedometer.isAvailableAsync()`
檢查設備是否支援 Pedometer。

```typescript
const isAvailable = await Pedometer.isAvailableAsync();
if (isAvailable) {
  console.log('Pedometer is available');
}
```

### `Pedometer.requestPermissionsAsync()`
請求 Pedometer 權限。

```typescript
const permission = await Pedometer.requestPermissionsAsync();
if (permission.granted) {
  console.log('Permission granted');
}
```

### `Pedometer.watchStepCount(callback)`
監聽即時步數更新。

```typescript
const subscription = Pedometer.watchStepCount((result) => {
  console.log(`Steps: ${result.steps}`);
});

// 停止監聽
subscription.remove();
```

### `Pedometer.getStepCountAsync(start, end)`
獲取指定時間範圍內的步數。

```typescript
const start = new Date();
start.setHours(0, 0, 0, 0); // 今天 00:00
const end = new Date();

const result = await Pedometer.getStepCountAsync(start, end);
console.log(`Today's steps: ${result.steps}`);
```

**注意：** Android 上某些設備可能不支援 `getStepCountAsync`，但 `watchStepCount` 通常可用。

---

## ✅ 總結

1. **✅ 不需要安裝 `expo-pedometer`**（它不存在）
2. **✅ 已安裝 `expo-sensors`**（包含 Pedometer 功能）
3. **✅ 代碼已正確配置**（使用 `import { Pedometer } from 'expo-sensors'`）
4. **✅ 權限已設置**（Android 和 iOS）
5. **✅ PedometerService.ts 已實現**（優先使用 Pedometer API）

**您可以直接在 Expo Go 中使用，無需額外配置！**

---

## 📚 參考資料

- [Expo Sensors 文檔](https://docs.expo.dev/versions/latest/sdk/sensors/)
- [Expo Pedometer API](https://docs.expo.dev/versions/latest/sdk/pedometer/)

