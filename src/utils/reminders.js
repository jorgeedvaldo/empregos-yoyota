export const REMINDER_INTERVAL_DAYS = 2;
export const REMINDER_HOUR = 9;

/**
 * Próximas datas do lembrete: às 9h, de 2 em 2 dias a contar de "start".
 * Manter o mesmo "start" mantém o ritmo, por mais vezes que se abra o app.
 */
export const getReminderDates = (start, now, count) => {
    const first = new Date(start);
    if (Number.isNaN(first.getTime())) return [];

    const dates = [];
    const date = new Date(first.getFullYear(), first.getMonth(), first.getDate(), REMINDER_HOUR);
    const elapsedDays = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 86400000));
    date.setDate(date.getDate() + Math.floor(elapsedDays / REMINDER_INTERVAL_DAYS) * REMINDER_INTERVAL_DAYS);

    while (dates.length < count) {
        if (date > now && date > first) dates.push(new Date(date));
        date.setDate(date.getDate() + REMINDER_INTERVAL_DAYS);
        // O primeiro lembrete nunca chega no próprio dia em que é ativado.
        if (dates.length === 1 && dates[0].toDateString() === first.toDateString()) dates.pop();
    }
    return dates;
};

export const getReminderText = (categories) => {
    if (categories.length === 1) return `Veja as vagas mais recentes de ${categories[0]}.`;
    if (categories.length === 2) return `Veja as vagas mais recentes de ${categories[0]} e ${categories[1]}.`;
    const others = categories.length - 2;
    return `Veja as vagas mais recentes de ${categories[0]}, ${categories[1]} e mais ${others} ${others === 1 ? 'categoria' : 'categorias'}.`;
};
