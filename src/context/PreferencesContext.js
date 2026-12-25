import React, { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import usePersistedState from '../hooks/usePersistedState';
import { syncReminders } from '../services/notifications';
import { STORAGE_KEYS } from '../utils/storage';

const PreferencesContext = createContext(null);

const DEFAULTS = {
    // Nomes tal como o servidor os envia.
    categories: [],
    // Data em que os lembretes foram ativados; null quando estão desligados.
    remindersStart: null,
    // Última visita a "Para si", para assinalar as vagas novas.
    lastVisit: null,
};

export const PreferencesProvider = ({ children }) => {
    const [preferences, setPreferences, ready] = usePersistedState(STORAGE_KEYS.preferences, DEFAULTS);
    const { categories, remindersStart } = preferences;

    // Corre ao abrir o app (renova a série de lembretes) e a cada alteração.
    useEffect(() => {
        if (ready) syncReminders({ categories, remindersStart });
    }, [ready, categories, remindersStart]);

    const updatePreferences = useCallback((changes) => {
        setPreferences((current) => ({ ...current, ...changes }));
    }, [setPreferences]);

    const value = useMemo(
        () => ({ ...preferences, ready, updatePreferences }),
        [preferences, ready, updatePreferences]
    );

    return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
};

export const usePreferences = () => useContext(PreferencesContext);
