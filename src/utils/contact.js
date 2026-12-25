const EMAIL = /[^\s@,;:<>()\/]+@[^\s@,;:<>()\/]+\.[^\s@,;:<>()\/]+/g;

// Só dígitos, com indicativo do país. Números angolanos têm 9 dígitos.
const toInternational = (value) => {
    const digits = value.replace(/\D/g, '').replace(/^00/, '');
    return digits.length === 9 ? `244${digits}` : digits;
};

const firstNumber = (value) => value.split(/[\/,;|]/).find((part) => part.replace(/\D/g, '').length >= 9);

/**
 * Interpreta o campo email_or_link de uma vaga.
 * Devolve { type, url }, com type: 'email' | 'whatsapp' | 'phone' | 'link',
 * ou null quando não é possível abrir o contacto.
 */
export const parseContact = (raw) => {
    const value = String(raw ?? '').trim();
    if (!value) return null;

    // Primeiro os links: podem conter "@" sem serem emails.
    if (/^https?:\/\/\S+$/i.test(value)) return { type: 'link', url: value };

    const whatsapp = value.match(/^whats\s?app\s*:?\s*(.+)$/i);
    if (whatsapp) {
        const number = firstNumber(whatsapp[1]);
        if (number) return { type: 'whatsapp', url: `https://wa.me/${toInternational(number)}` };
    }

    const emails = value.match(EMAIL);
    if (emails) return { type: 'email', url: `mailto:${emails.join(',')}` };

    const phone = value.replace(/^tel\s*:?\s*/i, '');
    if (/^[+\d\s().\/,;|-]+$/.test(phone)) {
        const number = firstNumber(phone);
        if (number) return { type: 'phone', url: `tel:+${toInternational(number)}` };
    }

    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([\/?#]\S*)?$/i.test(value)) {
        return { type: 'link', url: `https://${value}` };
    }

    return null;
};
