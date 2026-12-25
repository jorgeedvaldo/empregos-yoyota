import test from 'node:test';
import assert from 'node:assert/strict';
import { parseContact } from '../src/utils/contact.js';
import { getReminderDates, getReminderText } from '../src/utils/reminders.js';
import { matchesSearch, normalizeText, stripDuplicateTitle } from '../src/utils/text.js';

test('parseContact reconhece os formatos que a API envia', () => {
    const cases = [
        ['rh@empresa.co.ao', 'email', 'mailto:rh@empresa.co.ao'],
        ['a@b.com / c@d.com', 'email', 'mailto:a@b.com,c@d.com'],
        ['whatsapp:+244953459110', 'whatsapp', 'https://wa.me/244953459110'],
        ['whatsapp:244941927124', 'whatsapp', 'https://wa.me/244941927124'],
        ['WhatsApp: 923 000 111', 'whatsapp', 'https://wa.me/244923000111'],
        ['922656739', 'phone', 'tel:+244922656739'],
        ['00244 922 656 739', 'phone', 'tel:+244922656739'],
        ['922656739 / 933000111', 'phone', 'tel:+244922656739'],
        ['https://medium.com/@empresa/vaga', 'link', 'https://medium.com/@empresa/vaga'],
        ['www.empresa.co.ao/vagas', 'link', 'https://www.empresa.co.ao/vagas'],
    ];
    for (const [raw, type, url] of cases) assert.deepEqual(parseContact(raw), { type, url }, raw);
});

test('parseContact devolve null quando não há nada para abrir', () => {
    for (const raw of [null, undefined, '', '  ', 'Entregar na recepção', '123', 'whatsapp:']) {
        assert.equal(parseContact(raw), null, String(raw));
    }
});

test('normalizeText ignora acentos, maiúsculas e espaços a mais', () => {
    assert.equal(normalizeText('  Huíla '), 'huila');
    assert.equal(normalizeText('Logística  e Gestão'), 'logistica e gestao');
    assert.equal(normalizeText(null), '');
});

test('matchesSearch encontra todas as palavras em qualquer ordem', () => {
    assert.equal(matchesSearch('Vaga para Gestor de Oficina', 'oficina gestor'), true);
    assert.equal(matchesSearch('Luena, Moxico', 'moxico luena'), true);
    assert.equal(matchesSearch('Vaga para Gestor de Oficina', 'gestor banco'), false);
    assert.equal(matchesSearch('Qualquer vaga', ''), true);
    assert.equal(matchesSearch(null, 'luanda'), false);
});

test('stripDuplicateTitle só remove o título quando é repetido', () => {
    assert.equal(stripDuplicateTitle('<h2>Vaga &amp; Gestão</h2><p>Texto</p>', 'Vaga & Gestão'), '<p>Texto</p>');
    assert.equal(stripDuplicateTitle('<h2><strong>Vaga</strong></h2><p>x</p>', 'Vaga'), '<p>x</p>');
    assert.equal(stripDuplicateTitle('<h2>Requisitos</h2><p>x</p>', 'Vaga'), '<h2>Requisitos</h2><p>x</p>');
    assert.equal(stripDuplicateTitle(null, 'Vaga'), '');
});

test('getReminderDates agenda de 2 em 2 dias às 9h', () => {
    const start = new Date(2026, 11, 25, 15, 30);
    const days = (now, count = 3) => getReminderDates(start.toISOString(), now, count)
        .map((date) => [date.getMonth() + 1, date.getDate(), date.getHours()].join('/'));

    assert.deepEqual(days(start), ['12/27/9', '12/29/9', '12/31/9']);
    // Abrir o app noutro dia mantém o ritmo e só agenda datas futuras.
    assert.deepEqual(days(new Date(2026, 11, 26, 20)), ['12/27/9', '12/29/9', '12/31/9']);
    assert.deepEqual(days(new Date(2026, 11, 27, 9, 0, 1)), ['12/29/9', '12/31/9', '1/2/9']);
    assert.deepEqual(days(new Date(2027, 1, 10, 12), 1), ['2/11/9']);
});

test('getReminderDates nunca avisa no dia em que é ativado', () => {
    const start = new Date(2026, 11, 25, 7);
    assert.equal(getReminderDates(start.toISOString(), start, 1)[0].getDate(), 27);
    assert.deepEqual(getReminderDates('inválida', start, 3), []);
});

test('getReminderText resume as categorias', () => {
    assert.equal(getReminderText(['Aviação']), 'Veja as vagas mais recentes de Aviação.');
    assert.equal(getReminderText(['A', 'B']), 'Veja as vagas mais recentes de A e B.');
    assert.equal(getReminderText(['A', 'B', 'C']), 'Veja as vagas mais recentes de A, B e mais 1 categoria.');
    assert.equal(getReminderText(['A', 'B', 'C', 'D']), 'Veja as vagas mais recentes de A, B e mais 2 categorias.');
});
