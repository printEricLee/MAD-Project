# Samsung Health Clone

一個模仿 Samsung Health UI 的健康追蹤應用程式，使用 React Native 和 Expo 開發。

## 功能特色

### 主要頁面

1. **HomeScreen (首頁)**
   - 今日步數卡片
   - 卡路里、距離統計
   - 三環活動進度顯示
   - 運動快捷按鈕（走路 / 跑步 / 自行車）

2. **StepDetailScreen (步數詳情)**
   - 每日步數長條圖
   - 24 小時步數分布圖
   - 今日統計（距離、卡路里）

3. **DailyActivityScreen (每日運動量)**
   - 三環圓圈（步數 / 分鐘 / 卡路里）
   - 每日統計
   - 日期選擇器

4. **RunStartScreen (跑步開始)**
   - 地圖顯示（react-native-maps）
   - 距離目標設定（數字滾輪 UI）
   - Start 按鈕

5. **RunSessionScreen (跑步進行中)**
   - 即時 GPS 路徑（Polyline）
   - 速度、距離、卡路里顯示
   - 暫停 / 結束按鈕

### 核心功能

- **步數偵測**: 使用 `expo-sensors` 的 Pedometer
  - 每秒更新步數
  - 自動計算距離（0.7m/步）
  - 自動計算卡路里（0.04 kcal/步）
  - 寫入 Zustand store

- **跑步 GPS 與軌跡紀錄**: 使用 `expo-location`
  - 每 1 秒抓取座標
  - 更新 run store
  - 計算距離、速度
  - 記錄 Polyline path

## 安裝與設定

### 1. 安裝依賴

```bash
npm install
```

### 2. 配置權限

應用程式已配置以下權限（在 `app.json` 中）：
- Android: `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACTIVITY_RECOGNITION`
- iOS: 位置權限和動作感應器權限

### 3. 執行應用程式

```bash
# 啟動開發伺服器
npm start

# Android
npm run android

# iOS
npm run ios
```

## 專案結構

```
Health/
├── App.tsx                 # 主應用程式入口，設定導航
├── stores/                 # Zustand 狀態管理
│   ├── stepStore.ts       # 步數相關狀態
│   └── runStore.ts        # 跑步相關狀態
├── services/              # 服務層
│   ├── PedometerService.ts # 步數偵測服務
│   └── LocationService.ts  # GPS 定位服務
├── components/            # 可重用 UI 組件
│   ├── Card.tsx           # 卡片組件
│   ├── ProgressBar.tsx    # 進度條組件
│   ├── ThreeRings.tsx     # 三環進度組件
│   └── NumberPicker.tsx   # 數字選擇器組件
└── screens/              # 畫面組件
    ├── HomeScreen.tsx
    ├── StepDetailScreen.tsx
    ├── DailyActivityScreen.tsx
    ├── RunStartScreen.tsx
    └── RunSessionScreen.tsx
```

## UI 樣式規範

- **背景**: 白色 (#FFF)
- **卡片**: 
  - `borderRadius: 20`
  - `padding: 20`
  - `background: #FFF`
- **進度條**: 
  - `height: 10`
  - `borderRadius: 10`
  - 主色: `#00C166`
- **三環顏色**: 
  - 綠色: `#00C166` (步數)
  - 藍色: `#4A90E2` (分鐘)
  - 粉色: `#FF6B9D` (卡路里)

## 技術棧

- **React Native**: 0.81.5
- **Expo**: ~54.0.29
- **Zustand**: 狀態管理
- **React Navigation**: 導航
- **expo-sensors**: 感應器（步數）
- **expo-location**: GPS 定位
- **react-native-maps**: 地圖顯示
- **react-native-svg**: SVG 圖形

## 注意事項

1. **權限**: 應用程式需要位置和動作感應器權限，請確保在裝置上授予這些權限。

2. **地圖**: `react-native-maps` 需要額外的原生配置。在 Expo 中，可能需要使用 `expo install react-native-maps` 並配置 Google Maps API key。

3. **步數偵測**: Pedometer 功能在某些裝置或模擬器上可能不可用，請在真實裝置上測試。

4. **GPS 定位**: 在模擬器中測試 GPS 功能時，需要手動設定位置。

## 開發

### 狀態管理

使用 Zustand 進行狀態管理：
- `useStepStore`: 管理步數、距離、卡路里等數據
- `useRunStore`: 管理跑步會話的狀態和數據

### 服務層

- `PedometerService`: 處理步數偵測和更新
- `LocationService`: 處理 GPS 定位和路徑記錄

## 授權

此專案僅供學習和參考使用。

