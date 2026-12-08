import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { parseOrigins, parseDomain, parseToken } from '../src/config.js';

function setup(amoOverride) {
  const calls = [];
  const amo = amoOverride || { async createLead(lead, note) { calls.push({ lead, note }); return 42; } };
  const config = {
    allowedOrigins: ['https://imperator.uz'],
    amo: { domain: 'test.amocrm.ru', token: 't', pipelineId: 7 },
    rateLimit: { max: 3, windowMs: 60_000 },
  };
  const server = createApp({ config, amo }).listen(0);
  const url = `http://127.0.0.1:${server.address().port}`;
  const post = (body, headers = {}) => fetch(url + '/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  return { calls, server, url, post };
}

const good = { name: 'Ali', phone: '+998 90 123 45 67', consent: true, service: 'SMM', time: '2026-12-08 10:00', message: 'Salom', lang: 'uz', source: 'form', page: 'https://imperator.uz/?utm_source=ig&utm_campaign=dek' };

test('to\'g\'ri ariza amoCRM ga lid bo\'lib ketadi', async () => {
  const { calls, server, post } = setup();
  const r = await post(good);
  assert.equal(r.status, 200);
  assert.equal(calls.length, 1);
  const { lead, note } = calls[0];
  assert.equal(lead.name, 'Sayt: SMM — Ali');
  assert.equal(lead.pipeline_id, 7);
  assert.equal(lead._embedded.contacts[0].custom_fields_values[0].values[0].value, '+998 90 123 45 67');
  assert.deepEqual(lead._embedded.tags.map(t => t.name), ['sayt', 'form', 'ig']);
  assert.match(note, /Qulay vaqt: 2026-12-08 10:00/);
  assert.match(note, /UTM: utm_source=ig, utm_campaign=dek/);
  server.close();
});

test('noto\'g\'ri ariza 422 qaytaradi', async () => {
  const { calls, server, post } = setup();
  const r = await post({ name: 'A', phone: '12' });
  assert.equal(r.status, 422);
  assert.deepEqual((await r.json()).fields, { name: true, phone: true, consent: true });
  assert.equal(calls.length, 0);
  server.close();
});

test('honeypot to\'ldirilsa CRM ga yuborilmaydi', async () => {
  const { calls, server, post } = setup();
  assert.equal((await post({ ...good, company: 'bot' })).status, 200);
  assert.equal(calls.length, 0);
  server.close();
});

test('ko\'p so\'rov 429 qaytaradi', async () => {
  const { server, post } = setup();
  for (let i = 0; i < 3; i++) await post({ name: 'A' });
  assert.equal((await post({ name: 'A' })).status, 429);
  server.close();
});

test('amoCRM xato bersa 502 qaytaradi', async () => {
  const { server, post } = setup({ async createLead() { throw new Error('amoCRM 401'); } });
  assert.equal((await post(good)).status, 502);
  server.close();
});

test('CORS faqat sayt domeniga ruxsat beradi', async () => {
  const { server, post } = setup();
  assert.equal((await post(good, { Origin: 'https://imperator.uz' })).headers.get('access-control-allow-origin'), 'https://imperator.uz');
  assert.equal((await post({ name: 'A' }, { Origin: 'https://evil.com' })).headers.get('access-control-allow-origin'), null);
  server.close();
});

test('health', async () => {
  const { server, url } = setup();
  assert.deepEqual(await (await fetch(url + '/api/health')).json(), { ok: true, crm: true });
  server.close();
});

test('ALLOWED_ORIGINS https siz, / bilan yoki qo\'shtirnoqda yozilsa ham to\'g\'rilanadi', () => {
  assert.deepEqual(
    parseOrigins(' imperatorbiznes.uz, https://www.imperatorbiznes.uz/ ,"http://localhost:5173",,'),
    ['https://imperatorbiznes.uz', 'https://www.imperatorbiznes.uz', 'http://localhost:5173'],
  );
  assert.deepEqual(parseOrigins(undefined), []);
});

test('AMO_DOMAIN va AMO_TOKEN panelga qanday ko\'chirilsa ham to\'g\'rilanadi', () => {
  assert.equal(parseDomain(' https://tolmasmarketing.amocrm.ru/ '), 'tolmasmarketing.amocrm.ru');
  assert.equal(parseDomain('tolmasmarketing.amocrm.ru'), 'tolmasmarketing.amocrm.ru');
  assert.equal(parseToken(' "Bearer abc.def\n" '), 'abc.def');
  assert.equal(parseDomain(''), undefined);
});
