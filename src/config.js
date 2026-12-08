// .env faylini o'qiydi (bo'lmasa — tizim o'zgaruvchilari ishlatiladi)
try { process.loadEnvFile(); } catch {}

// Panelga ko'chirib qo'yilgan qiymatdagi bo'sh joy va qo'shtirnoqlarni olib tashlaydi
const str = v => String(v ?? '').trim().replace(/^["']|["']$/g, '').trim();
const num = v => { const n = Number(str(v)); return str(v) && Number.isInteger(n) && n > 0 ? n : undefined; };
// "https://tolmasmarketing.amocrm.ru/" → "tolmasmarketing.amocrm.ru"
export const parseDomain = v => str(v).replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase() || undefined;
// "Bearer eyJ..." yoki qo'shtirnoqdagi token → "eyJ..."
export const parseToken = v => str(v).replace(/^bearer\s+/i, '').replace(/\s+/g, '') || undefined;

// "imperatorbiznes.uz", "https://imperatorbiznes.uz/", " 'https://X.uz' " → "https://imperatorbiznes.uz"
// Brauzer Origin ni aynan "https://domen" ko'rinishida yuboradi, shuning uchun qiymatni shunga keltiramiz.
export function parseOrigins(value) {
  return String(value || '')
    .split(',')
    .map(s => s.trim().replace(/^["']|["']$/g, '').trim().replace(/\/+$/, '').toLowerCase())
    .filter(Boolean)
    .map(s => (/^https?:\/\//.test(s) ? s : `https://${s}`));
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  // Saytning manzillari, vergul bilan: https://imperator.uz,https://www.imperator.uz
  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS),
  amo: {
    domain: parseDomain(process.env.AMO_DOMAIN),          // imperator.amocrm.ru yoki imperator.kommo.com
    token: parseToken(process.env.AMO_TOKEN),            // uzoq muddatli token
    pipelineId: num(process.env.AMO_PIPELINE_ID),
    statusId: num(process.env.AMO_STATUS_ID),
    userId: num(process.env.AMO_USER_ID),
  },
  rateLimit: { max: 5, windowMs: 10 * 60 * 1000 }, // bitta IP dan 10 daqiqada 5 ta ariza
};
