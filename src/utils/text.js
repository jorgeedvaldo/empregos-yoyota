// Minúsculas e sem acentos, para que "huila" encontre "Huíla".
export const normalizeText = (value) =>
    String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();

// Verdadeiro se todas as palavras pesquisadas existirem no texto, em qualquer ordem:
// "gestor oficina" encontra "Gestor de Oficina". Uma pesquisa vazia aceita tudo.
export const matchesSearch = (text, query) => {
    const target = normalizeText(text);
    return normalizeText(query).split(' ').every((word) => target.includes(word));
};

const ENTITIES = {
    amp: '&', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', lt: '<', gt: '>',
};

const htmlToText = (html) =>
    html
        .replace(/<[^>]*>/g, ' ')
        .replace(/&#(\d{1,6});/g, (_, code) => String.fromCharCode(Number(code)))
        .replace(/&([a-z]+);/gi, (match, name) => ENTITIES[name.toLowerCase()] ?? match);

// Muitas descrições começam por repetir o título da vaga, que o ecrã já mostra.
export const stripDuplicateTitle = (html, title) => {
    const source = html ?? '';
    const match = source.match(/^\s*<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/i);
    if (match && normalizeText(htmlToText(match[2])) === normalizeText(title)) {
        return source.slice(match[0].length);
    }
    return source;
};
