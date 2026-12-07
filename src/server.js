import { config } from './config.js';
import { createAmo } from './amo.js';
import { createApp } from './app.js';

const app = createApp({ config, amo: createAmo(config.amo) });
app.listen(config.port, () => {
  console.log(`Server ishga tushdi: http://localhost:${config.port}`);
  if (!config.amo.domain || !config.amo.token) console.warn('Diqqat: AMO_DOMAIN / AMO_TOKEN sozlanmagan — arizalar amoCRM ga ketmaydi');
  if (!config.allowedOrigins.length) console.warn('Diqqat: ALLOWED_ORIGINS bo\'sh — brauzerdan so\'rovlar bloklanadi');
});
