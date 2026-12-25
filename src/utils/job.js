import { format, formatDistanceToNow } from 'date-fns';
import { pt } from 'date-fns/locale';

const STORAGE_URL = 'https://ao.empregosyoyota.net/storage';

export const getTimeAgo = (value) => {
    const date = new Date(value ?? NaN);
    return Number.isNaN(date.getTime())
        ? ''
        : formatDistanceToNow(date, { addSuffix: true, locale: pt });
};

export const formatDate = (value) => {
    const date = new Date(value ?? NaN);
    return Number.isNaN(date.getTime()) ? '' : format(date, "d 'de' MMMM 'de' yyyy", { locale: pt });
};

export const getPhotoSource = (photo) => {
    if (!photo) return undefined;
    return { uri: photo.startsWith('http') ? photo : `${STORAGE_URL}/${photo}` };
};

// O servidor envia estes nomes com erros. O filtro tem de usar o nome original,
// por isso só corrigimos o texto que se mostra.
const CATEGORY_LABELS = {
    'Admininistração e Gestão': 'Administração e Gestão',
    'Mecánica': 'Mecânica',
};

export const getCategoryLabel = (name) => CATEGORY_LABELS[name] ?? name;
