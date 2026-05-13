/**
 * server.js
 * Express server for Railway deployment.
 * Serves the static site and handles API routes.
 *
 * ── SETUP ────────────────────────────────────────────────────────
 * Set the following environment variables in Railway → Variables:
 *   HOMEBASE_API_KEY      = your_api_key_here
 *   HOMEBASE_LOCATION_ID  = your_location_id_here
 *
 * Optional — email fallback via Resend (resend.com):
 *   RESEND_API_KEY        = re_xxxxxxxxxxxx
 *   NOTIFY_EMAIL          = hello@dirtybanana.ca
 * ─────────────────────────────────────────────────────────────────
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app  = express();
const PORT = process.env.PORT || 3000;
const STATIC_DIR = path.join(__dirname, 'banana-main', 'banana-main');

// ── Security + cache headers ──────────────────────────────────
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  const url = req.path;
  if (url.startsWith('/images/') || url.endsWith('.css') || url.endsWith('.js')) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  }

  next();
});

app.use(express.json());

// ── API: receive quote / lead form submissions ────────────────
app.post('/api/homebase-lead', async (req, res) => {
  const {
    name        = '',
    phone       = '',
    email       = '',
    address     = '',
    features    = '',
    contactPref = '',
    notes       = '',
    source      = 'Website quote form',
  } = req.body || {};

  const timestamp = new Date().toLocaleString('en-CA', {
    timeZone:  'America/Vancouver',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const lines = [
    '🍌 NEW QUOTE REQUEST',
    '─'.repeat(32),
    `Name:        ${name}`,
    `Phone:       ${phone}`,
    `Email:       ${email || '(not provided)'}`,
    `Address:     ${address}`,
    features    ? `Services:    ${features}`    : null,
    contactPref ? `Prefers:     ${contactPref}` : null,
    notes       ? `Notes:       ${notes}`       : null,
    '─'.repeat(32),
    `Source:      ${source}`,
    `Received:    ${timestamp} PT`,
  ].filter(Boolean);

  const messageBody = lines.join('\n');

  if (process.env.HOMEBASE_API_KEY && process.env.HOMEBASE_LOCATION_ID) {
    try {
      const hbRes = await fetch(
        `https://api.joinhomebase.com/v2/locations/${process.env.HOMEBASE_LOCATION_ID}/messages`,
        {
          method:  'POST',
          headers: {
            Authorization:  `Bearer ${process.env.HOMEBASE_API_KEY}`,
            'Content-Type': 'application/json',
            Accept:         'application/json',
          },
          body: JSON.stringify({ message: { body: messageBody } }),
        }
      );
      if (!hbRes.ok) {
        const detail = await hbRes.text();
        console.error(`Homebase API ${hbRes.status}:`, detail);
      }
    } catch (err) {
      console.error('Homebase fetch error:', err.message);
    }
  } else {
    console.warn('Homebase env vars missing (HOMEBASE_API_KEY / HOMEBASE_LOCATION_ID).');
  }

  // Optional email fallback via Resend — uncomment after adding env vars.
  //
  // if (process.env.RESEND_API_KEY) {
  //   await fetch('https://api.resend.com/emails', {
  //     method: 'POST',
  //     headers: {
  //       Authorization:  `Bearer ${process.env.RESEND_API_KEY}`,
  //       'Content-Type': 'application/json',
  //     },
  //     body: JSON.stringify({
  //       from:    'quotes@dirtybanana.ca',
  //       to:      process.env.NOTIFY_EMAIL || 'hello@dirtybanana.ca',
  //       subject: `New quote request — ${name}`,
  //       text:    messageBody,
  //     }),
  //   });
  // }

  // Always 200 — customer already sees the success screen
  res.json({ ok: true });
});

// ── Static files + clean URLs ─────────────────────────────────
app.use(express.static(STATIC_DIR));

app.get('/services', (req, res) => res.sendFile(path.join(STATIC_DIR, 'services.html')));
app.get('/book',     (req, res) => res.sendFile(path.join(STATIC_DIR, 'book.html')));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
