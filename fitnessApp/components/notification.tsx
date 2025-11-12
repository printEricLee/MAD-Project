import notifee, { AndroidImportance } from '@notifee/react-native';

async function onDisplayNotification() {
  // 建立通知頻道 (Android 必須)
  const channelId = await notifee.createChannel({
    id: 'default',
    name: 'Default Channel',
    importance: AndroidImportance.HIGH,
  });

  // 顯示本地通知
  await notifee.displayNotification({
    title: '本地推播標題',
    body: '這是一則本地推播訊息',
    android: {
      channelId,
      smallIcon: 'ic_launcher', // 你的 Android 小圖示
      pressAction: {
        id: 'default',
      },
    },
  });
}
