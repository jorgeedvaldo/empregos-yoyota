import { useCallback, useEffect, useRef, useState } from 'react';
import { readJson, writeJson } from '../utils/storage';

/**
 * Estado guardado no telemóvel. Devolve [valor, alterar, pronto].
 * Até a leitura terminar, "alterar" não faz nada; se a leitura falhar, nada é
 * escrito por cima do que já existe.
 */
const usePersistedState = (key, initialValue) => {
    const [value, setValue] = useState(initialValue);
    const [ready, setReady] = useState(false);
    const persisted = useRef(initialValue);

    useEffect(() => {
        readJson(key)
            .then((stored) => {
                if (stored !== null) {
                    persisted.current = stored;
                    setValue(stored);
                }
                setReady(true);
            })
            .catch((error) => console.warn(`Não foi possível ler ${key}`, error));
    }, [key]);

    useEffect(() => {
        if (!ready || persisted.current === value) return;
        persisted.current = value;
        writeJson(key, value).catch((error) => console.warn(`Não foi possível guardar ${key}`, error));
    }, [key, ready, value]);

    const update = useCallback((next) => {
        if (ready) setValue(next);
    }, [ready]);

    return [value, update, ready];
};

export default usePersistedState;
