import test from 'node:test';
import assert from 'node:assert/strict';
import { parseContact } from '../src/utils/contact.js';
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
