/**
 * netlify/functions/homebase-lead.js
 * Netlify serverless function — receives quote/lead form submissions
 * and posts them to Homebase as a team message.
 *
 * ── SETUP ────────────────────────────────────────────────────────
 * 1. Log in to Homebase → Settings → Integrations → API
 *    Copy your API key.
 *
 * 2. Find your Location ID:
 *    GET https://api.joinhomebase.com/v2/locations
 *    Authorization: Bearer YOUR_API_KEY
 *
 * 3. Add these in Netlify → Site settings → Environment variables:
 *    HOMEBASE_API_KEY      = your_api_key_here
 *    HOMEBASE_LOCATION_ID  = your_location_id_here
 *
 * 4. Optional — email fallback via Resend (resend.com):
 *    RESEND_API_KEY        = re_xxxxxxxxxxxx
 *    NOTIFY_EMAIL          = hello@dirtybanana.ca
 * ─────────────────────────────────────────────────────────────────
 */

export const handler = async (event) => {
  // Only POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  let body = {};
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  const {
    name     = '',
    phone    = '',
    email    = '',
    address  = '',
    features = '',
    contactPref = '',
    notes    = '',
    source   = 'Website quote form',
  } = body;

  // ── Build the Homebase message ───────────────────────────────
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

  // ── 1. Post to Homebase ──────────────────────────────────────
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
    console.warn(
      'Homebase env vars missing (HOMEBASE_API_KEY / HOMEBASE_LOCATION_ID). ' +
      'Add them in Netlify → Site settings → Environment variables.'
    );
  }

  // ── 2. Optional email fallback via Resend ────────────────────
  // Uncomment after adding RESEND_API_KEY + NOTIFY_EMAIL in Netlify env vars.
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

  // Always return 200 — the customer already sees the success screen
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ok: true }),
  };
};
