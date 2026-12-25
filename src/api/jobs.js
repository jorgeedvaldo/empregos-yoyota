import axios from 'axios';

const api = axios.create({
    baseURL: 'https://ao.empregosyoyota.net/api',
    timeout: 20000,
    headers: {
        'Accept': 'application/json',
    },
});

/**
 * Uma página de vagas. "filters" pode ter search, location e
 * category (lista de nomes; basta a vaga pertencer a um).
 * "filtered" diz se o servidor aplicou os filtros: versões antigas do site
 * ignoram-nos e devolvem a lista normal.
 */
export const fetchJobs = async (page = 1, filters = {}) => {
    const response = await api.get('/jobs', { params: { page, ...filters } });
    const result = response.data?.data;
    if (!Array.isArray(result?.data)) {
        throw new Error('Resposta inesperada do servidor');
    }
    return {
        jobs: result.data,
        hasMore: Boolean(result.next_page_url),
        total: result.total ?? null,
        filtered: Boolean(result.filters),
    };
};
