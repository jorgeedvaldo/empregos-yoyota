import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
    jobs: 'yoyota:jobs',
    savedJobs: 'yoyota:saved-jobs',
    preferences: 'yoyota:preferences',
    permissionAsked: 'yoyota:permission-asked',
};

// Lança erro se a leitura falhar; devolve null se não houver nada guardado.
export const readJson = async (key) => {
    const raw = await AsyncStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
};

export const writeJson = (key, value) => AsyncStorage.setItem(key, JSON.stringify(value));
