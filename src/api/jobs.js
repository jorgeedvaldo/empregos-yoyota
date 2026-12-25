import axios from 'axios';

const api = axios.create({
    baseURL: 'https://ao.empregosyoyota.net/api',
    timeout: 20000,
    headers: {
        'Accept': 'application/json',
    },
});

export const fetchJobs = async (page = 1) => {
    const response = await api.get('/jobs', { params: { page } });
    const result = response.data?.data;
    if (!Array.isArray(result?.data)) {
        throw new Error('Resposta inesperada do servidor');
    }
    return { jobs: result.data, hasMore: Boolean(result.next_page_url) };
};
