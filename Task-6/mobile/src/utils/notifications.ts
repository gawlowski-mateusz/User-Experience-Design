import { Platform, Vibration } from 'react-native';
import * as Notifications from 'expo-notifications';

/**
 * Powiadomienie o końcu minutnika także wtedy, gdy aplikacja jest w tle (poprawka R17).
 * W przeglądarce powiadomienia nie są planowane – minutnik działa tylko na ekranie.
 */
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function scheduleTimerNotification(seconds: number, recipeName: string, stepNo: number) {
  if (Platform.OS === 'web' || seconds < 1) return null;
  try {
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) {
      const req = await Notifications.requestPermissionsAsync();
      if (!req.granted) return null;
    }
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('minutnik', {
        name: 'Minutnik',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 400, 200, 400],
        sound: 'default',
      });
    }
    return await Notifications.scheduleNotificationAsync({
      content: { title: 'Minutnik: czas minął', body: `${recipeName} – krok ${stepNo}`, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.round(seconds), channelId: 'minutnik' },
    });
  } catch {
    return null;
  }
}

export async function cancelTimerNotification(id: string | null | undefined) {
  if (!id || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // powiadomienie mogło już zostać pokazane
  }
}

export function vibrateTimerEnd() {
  if (Platform.OS !== 'web') Vibration.vibrate([0, 500, 250, 500, 250, 500]);
}
