// Vercel uchun kirish nuqtasi: butun Express ilovasi bitta serverless funksiya sifatida ishlaydi.
// Barcha so'rovlar vercel.json orqali shu yerga yo'naltiriladi.
import { config } from '../src/config.js';
import { createAmo } from '../src/amo.js';
import { createApp } from '../src/app.js';

export default createApp({ config, amo: createAmo(config.amo) });
