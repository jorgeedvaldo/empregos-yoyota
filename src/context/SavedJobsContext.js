import React, { createContext, useCallback, useContext, useMemo } from 'react';
import usePersistedState from '../hooks/usePersistedState';
import { STORAGE_KEYS } from '../utils/storage';

const SavedJobsContext = createContext(null);
const NO_JOBS = [];

// Guarda a vaga completa, para poder ser lida sem internet.
export const SavedJobsProvider = ({ children }) => {
    const [savedJobs, setSavedJobs] = usePersistedState(STORAGE_KEYS.savedJobs, NO_JOBS);

    const toggleSaved = useCallback((job) => {
        setSavedJobs((current) =>
            current.some((item) => item.id === job.id)
                ? current.filter((item) => item.id !== job.id)
                : [job, ...current]
        );
    }, [setSavedJobs]);

    const value = useMemo(() => {
        const ids = new Set(savedJobs.map((job) => job.id));
        return { savedJobs, isSaved: (id) => ids.has(id), toggleSaved };
    }, [savedJobs, toggleSaved]);

    return <SavedJobsContext.Provider value={value}>{children}</SavedJobsContext.Provider>;
};

export const useSavedJobs = () => useContext(SavedJobsContext);
