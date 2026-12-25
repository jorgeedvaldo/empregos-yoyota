import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchJobs } from '../api/jobs';
import { matchesSearch } from '../utils/text';
import { STORAGE_KEYS, readJson, writeJson } from '../utils/storage';

// Pesquisa por páginas, usada enquanto o servidor não filtra: cada procura para
// ao chegar a este número de resultados ou de páginas (o servidor aceita 60
// pedidos por minuto).
const SCAN_TARGET = 10;
const SCAN_PAGES = 10;

const EMPTY_FEED = { jobs: [], page: 0, hasMore: true };

const appendPage = (list, page, result) => {
    const previous = page === 1 ? [] : list.jobs;
    const ids = new Set(previous.map((job) => job.id));
    return {
        jobs: [...previous, ...result.jobs.filter((job) => !ids.has(job.id))],
        page,
        hasMore: result.hasMore,
        total: result.total,
    };
};

const filterJobs = (jobs, { search = '', location = '', category = [] }) => jobs.filter((job) =>
    matchesSearch(`${job.title} ${job.company}`, search) &&
    matchesSearch(job.province, location) &&
    (category.length === 0 || job.categories?.some((item) => category.includes(item.name)))
);

const getErrorMessage = (error) => error.response?.status === 429
    ? 'Foram feitos muitos pedidos seguidos. Aguarde um minuto e tente de novo.'
    : 'Não foi possível conectar ao servidor. Verifique a sua internet.';

// "categories" tem de manter a mesma referência entre renders.
const useJobs = ({ search, location, categories }) => {
    // Lista geral, das mais recentes para as mais antigas.
    const [feed, setFeed] = useState(EMPTY_FEED);
    // Resultados filtrados pelo servidor; null quando se filtra a lista geral.
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const feedRef = useRef(EMPTY_FEED);
    const resultsRef = useRef(null);
    const busy = useRef(false);
    // Só a tarefa mais recente pode alterar o estado.
    const taskId = useRef(0);
    // false depois de o servidor mostrar que ignora os filtros.
    const serverFilters = useRef(true);

    const filters = useMemo(() => ({
        ...(search && { search }),
        ...(location && { location }),
        ...(categories.length > 0 && { category: categories }),
    }), [search, location, categories]);
    const isFiltering = Object.keys(filters).length > 0;

    const updateFeed = useCallback((next) => {
        feedRef.current = next;
        setFeed(next);
    }, []);

    const updateResults = useCallback((next) => {
        resultsRef.current = next;
        setResults(next);
    }, []);

    const runTask = useCallback(async (task) => {
        const id = ++taskId.current;
        const isCurrent = () => id === taskId.current;
        busy.current = true;
        setLoading(true);
        setError(null);
        try {
            await task(isCurrent);
        } catch (err) {
            if (isCurrent()) setError(getErrorMessage(err));
        } finally {
            if (isCurrent()) {
                busy.current = false;
                setLoading(false);
                setRefreshing(false);
            }
        }
    }, []);

    const loadFeedPage = useCallback(async (page, isCurrent) => {
        const result = await fetchJobs(page);
        if (!isCurrent()) return;
        updateFeed(appendPage(feedRef.current, page, result));
        if (page === 1) {
            writeJson(STORAGE_KEYS.jobs, result.jobs)
                .catch((err) => console.warn('Não foi possível guardar as vagas', err));
        }
    }, [updateFeed]);

    // Percorre páginas cada vez mais antigas até juntar resultados suficientes.
    const scanFeed = useCallback(async (isCurrent, minimum) => {
        for (let count = 0; count < SCAN_PAGES && feedRef.current.hasMore; count++) {
            if (feedRef.current.page > 0 && filterJobs(feedRef.current.jobs, filters).length >= minimum) return;
            await loadFeedPage(feedRef.current.page + 1, isCurrent);
            if (!isCurrent()) return;
        }
    }, [filters, loadFeedPage]);

    const searchFrom = useCallback(async (page, isCurrent) => {
        if (serverFilters.current) {
            const result = await fetchJobs(page, filters);
            if (!isCurrent()) return;
            if (result.filtered) {
                updateResults(appendPage(resultsRef.current ?? EMPTY_FEED, page, result));
                return;
            }
            serverFilters.current = false;
        }
        await scanFeed(isCurrent, SCAN_TARGET);
    }, [filters, scanFeed, updateResults]);

    useEffect(() => {
        readJson(STORAGE_KEYS.jobs)
            .then((stored) => {
                // Mostra as últimas vagas guardadas enquanto o servidor não responde.
                if (feedRef.current.page === 0 && Array.isArray(stored)) {
                    updateFeed({ ...EMPTY_FEED, jobs: stored });
                }
            })
            .catch((err) => console.warn('Não foi possível ler as vagas guardadas', err));
    }, [updateFeed]);

    useEffect(() => {
        updateResults(null);
        if (isFiltering) {
            runTask((isCurrent) => searchFrom(1, isCurrent));
        } else if (feedRef.current.page === 0) {
            runTask((isCurrent) => loadFeedPage(1, isCurrent));
        } else {
            // Volta à lista já carregada e ignora uma pesquisa que esteja a meio.
            taskId.current++;
            busy.current = false;
            setLoading(false);
            setRefreshing(false);
            setError(null);
        }
    }, [isFiltering, loadFeedPage, runTask, searchFrom, updateResults]);

    const loadMore = useCallback(() => {
        if (busy.current) return;
        if (!isFiltering) {
            runTask((isCurrent) => loadFeedPage(feedRef.current.page + 1, isCurrent));
        } else if (resultsRef.current) {
            runTask((isCurrent) => searchFrom(resultsRef.current.page + 1, isCurrent));
        } else if (serverFilters.current) {
            runTask((isCurrent) => searchFrom(1, isCurrent));
        } else {
            const found = filterJobs(feedRef.current.jobs, filters).length;
            runTask((isCurrent) => scanFeed(isCurrent, found + SCAN_TARGET));
        }
    }, [filters, isFiltering, loadFeedPage, runTask, scanFeed, searchFrom]);

    const refresh = useCallback(() => {
        setRefreshing(true);
        runTask(async (isCurrent) => {
            if (isFiltering && resultsRef.current) {
                await searchFrom(1, isCurrent);
                return;
            }
            await loadFeedPage(1, isCurrent);
            if (isFiltering && isCurrent()) await scanFeed(isCurrent, SCAN_TARGET);
        });
    }, [isFiltering, loadFeedPage, runTask, scanFeed, searchFrom]);

    const jobs = useMemo(
        () => results?.jobs ?? (isFiltering ? filterJobs(feed.jobs, filters) : feed.jobs),
        [feed.jobs, filters, isFiltering, results]
    );

    return {
        jobs,
        loading,
        refreshing,
        error,
        hasMore: (results ?? feed).hasMore,
        // Total encontrado pelo servidor; null quando a procura é por páginas.
        total: results?.total ?? null,
        // Vagas já analisadas na procura por páginas; null quando é o servidor que pesquisa.
        scanned: results ? null : feed.jobs,
        // Sem pesquisa no servidor, cada procura em vagas antigas é pedida pela pessoa.
        isScanning: isFiltering && !results,
        isOffline: Boolean(error) && !results && feed.page === 0 && feed.jobs.length > 0,
        loadMore,
        refresh,
    };
};

export default useJobs;
