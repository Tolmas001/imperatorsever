// .env faylini o'qiydi (bo'lmasa — tizim o'zgaruvchilari ishlatiladi)
try { process.loadEnvFile(); } catch {}

const num = v => (v ? Number(v) : undefined);

export const config = {
  port: Number(process.env.PORT) || 3000,
  // Saytning manzillari, vergul bilan: https://imperator.uz,https://www.imperator.uz
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean),
  amo: {
    domain: process.env.AMO_DOMAIN,          // imperator.amocrm.ru yoki imperator.kommo.com
    token: process.env.AMO_TOKEN,            // uzoq muddatli token
    pipelineId: num(process.env.AMO_PIPELINE_ID),
    statusId: num(process.env.AMO_STATUS_ID),
    userId: num(process.env.AMO_USER_ID),
  },
  rateLimit: { max: 5, windowMs: 10 * 60 * 1000 }, // bitta IP dan 10 daqiqada 5 ta ariza
};
