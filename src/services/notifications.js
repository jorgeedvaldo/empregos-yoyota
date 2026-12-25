import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { getCategoryLabel } from '../utils/job';
import { getReminderDates, getReminderText } from '../utils/reminders';
import { STORAGE_KEYS, readJson, writeJson } from '../utils/storage';

const REMINDERS_CHANNEL = 'lembretes';
// Canal das mensagens enviadas pelo Firebase; igual a "defaultChannel" em app.json.
const NEWS_CHANNEL = 'novidades';

// Um mês de lembretes; a série é renovada sempre que o app abre.
const SCHEDULED_COUNT = 15;

export const FOR_YOU_SCREEN = 'ForYou';

// A web não suporta notificações.
export const notificationsSupported = Platform.OS !== 'web';

if (notificationsSupported) {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: false,
            shouldSetBadge: false,
        }),
    });
}

const prepareChannels = async () => {
    if (Platform.OS !== 'android') return;
    const importance = Notifications.AndroidImportance.DEFAULT;
    await Notifications.setNotificationChannelAsync(REMINDERS_CHANNEL, { name: 'Lembretes de vagas', importance });
    await Notifications.setNotificationChannelAsync(NEWS_CHANNEL, { name: 'Novidades', importance });
};

export const requestNotificationPermission = async () => {
    if (!notificationsSupported) return false;
    // No Android 13+, o pedido só aparece depois de existir um canal.
    await prepareChannels();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    return (await Notifications.requestPermissionsAsync()).granted;
};

const replaceReminders = async ({ categories, remindersStart }) => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!remindersStart || categories.length === 0) return;
    if (!(await Notifications.getPermissionsAsync()).granted) return;

    await prepareChannels();
    const content = {
        title: 'Vagas que lhe podem interessar',
        body: getReminderText(categories.map(getCategoryLabel)),
        data: { screen: FOR_YOU_SCREEN },
    };
    for (const date of getReminderDates(remindersStart, new Date(), SCHEDULED_COUNT)) {
        await Notifications.scheduleNotificationAsync({
            content,
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: REMINDERS_CHANNEL },
        });
    }
};

// Uma atualização de cada vez, para nunca ficarem lembretes repetidos.
let queue = Promise.resolve();

export const syncReminders = (preferences) => {
    if (!notificationsSupported) return queue;
    queue = queue
        .then(() => replaceReminders(preferences))
        .catch((error) => console.warn('Não foi possível agendar os lembretes', error));
    return queue;
};

/**
 * Prepara o app para receber mensagens do Firebase. Corre em cada abertura, mas
 * só pede autorização uma vez; depois, só ao ligar os lembretes.
 */
export const setUpPushNotifications = async () => {
    if (!notificationsSupported) return;
    try {
        await prepareChannels();
        if (!(await readJson(STORAGE_KEYS.permissionAsked))) {
            await writeJson(STORAGE_KEYS.permissionAsked, true);
            await requestNotificationPermission();
        }
        // Regista este telemóvel no Firebase; o código não é guardado nem enviado para mais lado nenhum.
        await Notifications.getDevicePushTokenAsync();
    } catch (error) {
        console.warn('Não foi possível preparar as notificações', error);
    }
};
