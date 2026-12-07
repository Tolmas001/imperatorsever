# imperatorsever

Imperator Biznes sayti ([impiratorsite](https://github.com/Tolmas001/impiratorsite)) uchun server.
Saytdagi aloqa formasidan kelgan arizani qabul qiladi va **amoCRM / Kommo** ga yangi lid sifatida yuboradi.

```
Sayt formasi  →  POST /api/leads (shu server)  →  amoCRM
```

amoCRM da lid: nomi `Sayt: <xizmat> — <ism>`, kontakt (ism + telefon), teglar (`sayt`, manba, `utm_source`),
izohda — xizmat, qulay vaqt, xabar, til, UTM va sahifa.

Himoya: honeypot (bot), bitta IP dan 10 daqiqada 5 ta ariza, faqat sayt domenidan so'rov (CORS), token faqat serverda.

## API

| Yo'l | Vazifa |
|---|---|
| `POST /api/leads` | Ariza: `{ name, phone, consent, service, message, time, lang, source, page }`. Javob: `200`, `422` (xato maydonlar), `429` (ko'p so'rov), `502` (amoCRM xatosi) |
| `GET /api/health` | `{ ok: true, crm: true }` — server va CRM sozlanganini tekshirish |

## Ishga tushirish

Node.js 20.12+ kerak.

```bash
npm install
cp .env.example .env   # va qiymatlarni to'ldiring
npm start              # yoki ishlab chiqishda: npm run dev
npm test
```

### Sozlamalar (`.env`)

| O'zgaruvchi | Misol | |
|---|---|---|
| `PORT` | `3000` | |
| `ALLOWED_ORIGINS` | `https://imperator.uz,https://www.imperator.uz` | sayt manzillari; lokal sinovda `http://localhost:5173` |
| `AMO_DOMAIN` | `imperator.amocrm.ru` | yoki `imperator.kommo.com` |
| `AMO_TOKEN` | | amoCRM → Sozlamalar → Integratsiyalar → «+ Integratsiya yaratish» → Kalitlar va dostuplar → **uzoq muddatli token** |
| `AMO_PIPELINE_ID` | | ixtiyoriy: voronka |
| `AMO_STATUS_ID` | | ixtiyoriy: voronka bosqichi |
| `AMO_USER_ID` | | ixtiyoriy: mas'ul menejer |

`.env` faylini hech qachon GitHub ga qo'ymang (`.gitignore` da bor).

## Serverga joylash

**Vercel (bepul, tavsiya etiladi)**

1. [vercel.com](https://vercel.com) → **Add New → Project** → `imperatorsever` reposini import qiling (Framework: **Other**, boshqa sozlama kerak emas).
2. **Settings → Environment Variables**: `ALLOWED_ORIGINS`, `AMO_DOMAIN`, `AMO_TOKEN` (va ixtiyoriylarini) kiriting → **Redeploy**.
3. Tekshirish: `https://<loyiha>.vercel.app/api/health` → `{"ok":true,"crm":true}`.
4. Saytda `VITE_API_URL=https://<loyiha>.vercel.app/api` qiling.

Vercel da `api/index.js` butun Express ilovasini bitta funksiya sifatida ishga tushiradi; `PORT` kerak emas.

**VPS (Ubuntu) + pm2 + nginx**

```bash
git clone https://github.com/Tolmas001/imperatorsever.git && cd imperatorsever
npm ci --omit=dev
cp .env.example .env && nano .env
npm i -g pm2 && pm2 start src/server.js --name imperator && pm2 save && pm2 startup
```

nginx (`api.imperator.uz`), keyin `certbot --nginx` bilan HTTPS:

```nginx
server {
  server_name api.imperator.uz;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

**Yoki Render / Railway:** repo ni ulang, start buyrug'i `npm start`, o'zgaruvchilarni panelda kiriting.

## Saytni ulash

Saytda (Vercel → Environment Variables, yoki `.env`) server manzilini bering va qayta deploy qiling:

```
VITE_API_URL=https://api.imperator.uz/api
```
