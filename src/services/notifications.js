import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { getCategoryLabel } from '../utils/job';
import { getReminderDates, getReminderText } from '../utils/reminders';

const CHANNEL_ID = 'lembretes';

// Um mês de lembretes; a série é renovada sempre que o app abre.
const SCHEDULED_COUNT = 15;

export const FOR_YOU_SCREEN = 'ForYou';

// Os lembretes são agendados no telemóvel, sem servidor. A web não os suporta.
export const remindersSupported = Platform.OS !== 'web';

if (remindersSupported) {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: false,
            shouldSetBadge: false,
        }),
    });
}

const prepareChannel = async () => {
    if (Platform.OS !== 'android') return;
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Lembretes de vagas',
        importance: Notifications.AndroidImportance.DEFAULT,
    });
};

export const requestReminderPermission = async () => {
    if (!remindersSupported) return false;
    // No Android 13+, o pedido só aparece depois de existir um canal.
    await prepareChannel();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    return (await Notifications.requestPermissionsAsync()).granted;
};

const replaceReminders = async ({ categories, remindersStart }) => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!remindersStart || categories.length === 0) return;
    if (!(await Notifications.getPermissionsAsync()).granted) return;

    await prepareChannel();
    const content = {
        title: 'Vagas que lhe podem interessar',
        body: getReminderText(categories.map(getCategoryLabel)),
        data: { screen: FOR_YOU_SCREEN },
    };
    for (const date of getReminderDates(remindersStart, new Date(), SCHEDULED_COUNT)) {
        await Notifications.scheduleNotificationAsync({
            content,
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL_ID },
        });
    }
};

// Uma atualização de cada vez, para nunca ficarem lembretes repetidos.
let queue = Promise.resolve();

export const syncReminders = (preferences) => {
    if (!remindersSupported) return queue;
    queue = queue
        .then(() => replaceReminders(preferences))
        .catch((error) => console.warn('Não foi possível agendar os lembretes', error));
    return queue;
};
