import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEYS, readJson, writeJson } from '../utils/storage';

const SavedJobsContext = createContext(null);

// Guarda a vaga completa, para poder ser lida sem internet.
export const SavedJobsProvider = ({ children }) => {
    const [savedJobs, setSavedJobs] = useState([]);
    const [ready, setReady] = useState(false);
    const persisted = useRef(null);

    useEffect(() => {
        readJson(STORAGE_KEYS.savedJobs)
            .then((stored) => {
                const jobs = Array.isArray(stored) ? stored : [];
                persisted.current = jobs;
                setSavedJobs(jobs);
                setReady(true);
            })
            // Sem leitura, "ready" fica falso e nada é escrito por cima do que existe.
            .catch((error) => console.warn('Não foi possível ler as vagas guardadas', error));
    }, []);

    useEffect(() => {
        if (!ready || persisted.current === savedJobs) return;
        persisted.current = savedJobs;
        writeJson(STORAGE_KEYS.savedJobs, savedJobs)
            .catch((error) => console.warn('Não foi possível guardar as vagas', error));
    }, [ready, savedJobs]);

    const toggleSaved = useCallback((job) => {
        if (!ready) return;
        setSavedJobs((current) =>
            current.some((item) => item.id === job.id)
                ? current.filter((item) => item.id !== job.id)
                : [job, ...current]
        );
    }, [ready]);

    const value = useMemo(() => {
        const ids = new Set(savedJobs.map((job) => job.id));
        return { savedJobs, isSaved: (id) => ids.has(id), toggleSaved };
    }, [savedJobs, toggleSaved]);

    return <SavedJobsContext.Provider value={value}>{children}</SavedJobsContext.Provider>;
};

export const useSavedJobs = () => useContext(SavedJobsContext);
