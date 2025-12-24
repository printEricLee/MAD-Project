# Android 構建說明

## 構建命令

在 PowerShell 中執行以下命令：

```powershell
# 1. 設置環境變數（跳過 Git 檢查）
$env:EAS_NO_VCS=1

# 2. 開始構建生產版本
eas build --platform android --profile production
```

## 構建過程中的提示

當系統詢問時，請回答：

1. **"Generate a new Android Keystore?"** 
   - 輸入：`yes`（首次構建時）
   - 這會為您的應用生成一個新的簽名密鑰

2. 其他提示
   - 按 `Enter` 使用默認值即可

## 構建時間

- **首次構建**：約 15-30 分鐘
- **後續構建**：約 10-20 分鐘

## 構建完成後

構建完成後，您會收到：
- ✅ APK 下載連結
- ✅ 構建狀態通知
- ✅ 可在 https://expo.dev/accounts/ken0313/projects/Health 查看

## 替代：構建預覽版本（更快）

如果想更快測試，可以使用 preview 配置：

```powershell
$env:EAS_NO_VCS=1
eas build --platform android --profile preview
```

## 注意事項

- 構建在雲端進行，您可以關閉終端
- 構建完成後會收到通知
- APK 可以直接安裝到 Android 設備上
















<<<<<<< Current (Your changes)


=======
>>>>>>> Incoming (Background Agent changes)
