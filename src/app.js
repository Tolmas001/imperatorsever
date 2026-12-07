import express from 'express';
import cors from 'cors';
import { validate, buildLead } from './leads.js';

export function createApp({ config, amo }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // nginx / hosting proksisi ortida haqiqiy IP ni olish uchun

  app.use(cors({
    origin: config.allowedOrigins.length ? config.allowedOrigins : false,
    methods: ['POST', 'GET'],
  }));
  app.use(express.json({ limit: '20kb' }));

  const hits = new Map();
  const limited = ip => {
    const now = Date.now(), { max, windowMs } = config.rateLimit;
    const list = (hits.get(ip) || []).filter(t => now - t < windowMs);
    list.push(now);
    hits.set(ip, list);
    return list.length > max;
  };
  setInterval(() => {
    const now = Date.now();
    for (const [ip, list] of hits) if (list.every(t => now - t >= config.rateLimit.windowMs)) hits.delete(ip);
  }, 60_000).unref();

  app.get('/api/health', (req, res) => res.json({ ok: true, crm: Boolean(config.amo.domain && config.amo.token) }));

  app.post('/api/leads', async (req, res) => {
    const b = req.body || {};
    if (b.company) return res.json({ ok: true }); // honeypot: bot — jim qabul qilamiz
    if (limited(req.ip)) return res.status(429).json({ error: 'rate' });

    const v = validate(b);
    if (v.fields) return res.status(422).json({ error: 'invalid', fields: v.fields });

    if (!config.amo.domain || !config.amo.token) {
      console.error('AMO_DOMAIN yoki AMO_TOKEN sozlanmagan');
      return res.status(500).json({ error: 'config' });
    }

    const { lead, note } = buildLead(b, v, config.amo);
    try {
      const id = await amo.createLead(lead, note);
      console.log(`Yangi lid #${id}: ${v.name}`);
      res.json({ ok: true });
    } catch (e) {
      console.error(e.message);
      res.status(502).json({ error: 'crm' });
    }
  });

  app.use((req, res) => res.status(404).json({ error: 'not_found' }));
  app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.type === 'entity.parse.failed' ? 'bad_json' : 'server' }));
  return app;
}
