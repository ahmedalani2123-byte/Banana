/* =====================================================
   BANANA PROPERTY SERVICES — SHARED INTERACTIVITY
   ===================================================== */

// ---------- SCROLL PROGRESS BAR ----------
const progressBar = document.getElementById('scrollProgress');
if (progressBar) {
  window.addEventListener('scroll', () => {
    const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
    progressBar.style.width = pct + '%';
  }, { passive: true });
}

// ---------- BACK TO TOP ----------
const backToTop = document.getElementById('backToTop');
if (backToTop) {
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ---------- HERO ENTRANCE ANIMATIONS ----------
document.querySelectorAll('.hero-anim').forEach(el => {
  const delay = parseInt(el.dataset.delay || 0);
  setTimeout(() => el.classList.add('in'), delay);
});

// ---------- HEADER scroll effect ----------
const header = document.querySelector('.site-header');
if (header) {
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ---------- MOBILE menu ----------
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => navLinks.classList.remove('open'))
  );
}

// ---------- TOP CTA BAR — Notion lead capture ----------
/*
  HOW TO WIRE THIS TO NOTION:
  --------------------------------------------------------------
  1) In Notion, create a new database (e.g. "Website Leads") with
     properties: Name (title), Email (email), Source (text),
     Created (created time).
  2) Create a Notion integration at https://www.notion.so/my-integrations
     and copy the "Internal Integration Token".
  3) Share your database with that integration (• • • → Add connections).
  4) Copy the database ID from the database URL (32-char string).
  5) Notion's API does NOT allow direct browser calls (CORS). You need
     a tiny server endpoint. Two easy options:

     a) Vercel/Netlify serverless function (recommended):
        Create /api/lead.js with this content:

        export default async function handler(req, res) {
          const { name, email, source } = req.body;
          const r = await fetch('https://api.notion.com/v1/pages', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${process.env.NOTION_TOKEN}`,
              'Notion-Version': '2022-06-28',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              parent: { database_id: process.env.NOTION_DB_ID },
              properties: {
                Name:   { title: [{ text: { content: name  || 'No name'  } }] },
                Email:  { email: email || '' },
                Source: { rich_text: [{ text: { content: source || 'CTA bar' } }] }
              }
            })
          });
          res.status(r.ok ? 200 : 500).json({ ok: r.ok });
        }

     b) Or use a no-code tool like Make.com / Zapier webhook.

  6) Replace LEAD_ENDPOINT below with your endpoint URL.
*/
const LEAD_ENDPOINT = '/api/homebase-lead'; // Homebase CRM — see /api/homebase-lead.js

document.querySelectorAll('.cta-bar-form, .lead-form').forEach(form => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    data.source = data.source || form.dataset.source || 'CTA bar';

    // Optimistic UI: show success state immediately
    form.classList.add('success');

    try {
      await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (err) {
      console.error('Lead submission failed:', err);
      // Production tip: queue locally and retry, or show fallback contact info
    }
  });
});

// ---------- FAQ accordion ----------
document.querySelectorAll('.faq-item').forEach(item => {
  const q = item.querySelector('.faq-q');
  const a = item.querySelector('.faq-a');
  q.addEventListener('click', () => {
    const open = item.classList.toggle('open');
    a.style.maxHeight = open ? a.scrollHeight + 'px' : '0';
  });
});

// ---------- Fade-in on scroll ----------
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.fade-in').forEach(el => io.observe(el));

  // Section heads
  const sectionHeadIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        sectionHeadIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.section-head').forEach(el => sectionHeadIO.observe(el));

  // Counter animation
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const isDecimal = target % 1 !== 0;
    const duration = 1400;
    const start = performance.now();
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const value = easeOut(progress) * target;
      el.textContent = isDecimal ? value.toFixed(1) : Math.round(value);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = isDecimal ? target.toFixed(1) : target;
    }
    requestAnimationFrame(tick);
  }
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCount(e.target);
        countIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(el => countIO.observe(el));
}

// ---------- BOOKING PAGE logic ----------
/*
  HOW TO WIRE THIS TO GOOGLE CALENDAR:
  --------------------------------------------------------------
  Two integration paths:

  A) GOOGLE CALENDAR APPOINTMENT SCHEDULES (simplest, no code).
     - In Google Calendar, click "Create" → "Appointment schedule".
     - Set your service hours, durations, buffer, location.
     - Get the public booking page URL.
     - Replace the booking form on this page with an <iframe> of that URL,
       OR keep this custom UI and use the "Book an Appointment" button to
       open the URL in a new tab.

  B) GOOGLE CALENDAR API (full custom — what this UI is built for).
     1. Create a Google Cloud project at console.cloud.google.com.
     2. Enable the Google Calendar API.
     3. Create OAuth 2.0 credentials (Web application). Add your domain
        to Authorized JavaScript origins.
     4. Create a service account if you want server-side event creation
        without user OAuth (recommended for booking flows).
     5. Share your business calendar with the service account email
        with "Make changes to events" permission.
     6. Build a server endpoint (/api/book) that:
        - Receives { service, date, time, name, email, phone, address, notes }
        - Uses google-auth-library + googleapis on the server
        - Calls calendar.events.insert() to create the booking
        - Calls calendar.freebusy.query() to check availability
     7. Replace BOOKING_ENDPOINT below with your endpoint.

     Server-side example (Node/Vercel):
     const { google } = require('googleapis');
     const auth = new google.auth.JWT(
       process.env.GOOGLE_CLIENT_EMAIL, null,
       process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
       ['https://www.googleapis.com/auth/calendar']
     );
     const cal = google.calendar({ version: 'v3', auth });
     await cal.events.insert({
       calendarId: process.env.GOOGLE_CALENDAR_ID,
       requestBody: {
         summary: `${service} — ${name}`,
         description: `Phone: ${phone}\nAddress: ${address}\nNotes: ${notes}`,
         start: { dateTime: startISO, timeZone: 'America/Vancouver' },
         end:   { dateTime: endISO,   timeZone: 'America/Vancouver' },
         attendees: [{ email }]
       }
     });
*/
const BOOKING_ENDPOINT = '/api/book'; // <-- change to your Google-Calendar-wired endpoint

(function bookingLogic () {
  const card = document.querySelector('.booking-card');
  // Quote form page uses its own multi-select logic — skip calendar/booking logic
  if (!card || card.classList.contains('quote-card')) return;

  const state = {
    service: null,
    serviceLabel: null,
    date: null,
    time: null
  };

  // ---- Service picker
  card.querySelectorAll('.service-pick').forEach(btn => {
    btn.addEventListener('click', () => {
      card.querySelectorAll('.service-pick').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.service = btn.dataset.service;
      state.serviceLabel = btn.dataset.label;
      updateSummary();
    });
  });

  // ---- Calendar
  const calMonth = card.querySelector('.cal-month-label');
  const calGrid  = card.querySelector('.cal-days');
  const today    = new Date();
  let viewYear   = today.getFullYear();
  let viewMonth  = today.getMonth(); // 0-indexed

  const monthNames = ['January','February','March','April','May','June',
                      'July','August','September','October','November','December'];

  function renderCalendar () {
    if (!calGrid) return;
    calMonth.textContent = `${monthNames[viewMonth]} ${viewYear}`;
    calGrid.innerHTML = '';

    const firstDay = new Date(viewYear, viewMonth, 1).getDay(); // Sun=0
    const daysInMo = new Date(viewYear, viewMonth + 1, 0).getDate();
    const todayY = today.getFullYear();
    const todayM = today.getMonth();
    const todayD = today.getDate();

    for (let i = 0; i < firstDay; i++) {
      const e = document.createElement('div');
      e.className = 'cal-day empty';
      calGrid.appendChild(e);
    }

    for (let d = 1; d <= daysInMo; d++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cal-day';
      cell.textContent = d;

      const isPast = (viewYear < todayY) ||
                     (viewYear === todayY && viewMonth < todayM) ||
                     (viewYear === todayY && viewMonth === todayM && d < todayD);
      // Disable Sundays (example — edit to your real schedule)
      const dayOfWeek = new Date(viewYear, viewMonth, d).getDay();
      const isSunday = dayOfWeek === 0;

      if (isPast || isSunday) {
        cell.classList.add('disabled');
        cell.disabled = true;
      } else {
        cell.addEventListener('click', () => {
          calGrid.querySelectorAll('.cal-day.selected').forEach(c => c.classList.remove('selected'));
          cell.classList.add('selected');
          state.date = `${viewYear}-${String(viewMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
          state.time = null;
          renderTimeSlots();
          updateSummary();
        });
      }
      if (viewYear === todayY && viewMonth === todayM && d === todayD) {
        cell.classList.add('today');
      }
      calGrid.appendChild(cell);
    }
  }

  card.querySelector('.cal-prev')?.addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCalendar();
  });
  card.querySelector('.cal-next')?.addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCalendar();
  });

  // ---- Time slots
  const slotsEl = card.querySelector('.time-slots');
  function renderTimeSlots () {
    if (!slotsEl) return;
    slotsEl.innerHTML = '';
    // Default schedule — replace with real availability from Google Calendar API
    const slots = ['8:00 AM','9:30 AM','11:00 AM','12:30 PM','2:00 PM','3:30 PM'];
    // Fake "unavailable" example — your endpoint should return real busy times
    const unavailable = state.date && state.date.endsWith('05') ? ['11:00 AM','2:00 PM'] : [];

    slots.forEach(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'time-slot' + (unavailable.includes(s) ? ' unavailable' : '');
      b.textContent = s;
      if (unavailable.includes(s)) { b.disabled = true; }
      else b.addEventListener('click', () => {
        slotsEl.querySelectorAll('.time-slot.selected').forEach(x => x.classList.remove('selected'));
        b.classList.add('selected');
        state.time = s;
        updateSummary();
      });
      slotsEl.appendChild(b);
    });
  }

  // ---- Live summary
  function updateSummary () {
    const sumService = document.querySelector('.sum-service');
    const sumDate    = document.querySelector('.sum-date');
    const sumTime    = document.querySelector('.sum-time');
    if (sumService) sumService.textContent = state.serviceLabel || '—';
    if (sumDate)    sumDate.textContent    = state.date ? new Date(state.date + 'T00:00').toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' }) : '—';
    if (sumTime)    sumTime.textContent    = state.time || '—';
  }

  // ---- Submit
  const form = card.querySelector('form.booking-form');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!state.service) { alert('Please choose a service.'); return; }
    if (!state.date)    { alert('Please choose a date.');    return; }
    if (!state.time)    { alert('Please choose a time.');    return; }

    const data = Object.fromEntries(new FormData(form).entries());
    const payload = { ...state, ...data };

    // Optimistic UI
    card.classList.add('submitted');

    try {
      await fetch(BOOKING_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      // Also drop a lead row for tracking
      fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          source: 'Booking page — ' + state.serviceLabel
        })
      });
    } catch (err) {
      console.error('Booking submission failed:', err);
    }
  });

  renderCalendar();
})();

// ---------- BEFORE / AFTER SLIDER ----------
(function initBASlider() {
  document.querySelectorAll('.ba-slider').forEach(slider => {
    const beforeImg  = slider.querySelector('.ba-before-img');
    const divider    = slider.querySelector('.ba-divider');
    if (!beforeImg || !divider) return;

    let dragging = false;

    function setPosition(pct) {
      // Clamp between 2% and 98%
      pct = Math.max(2, Math.min(98, pct));
      beforeImg.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      divider.style.left = `${pct}%`;
    }

    function getPercent(clientX) {
      const rect = slider.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * 100;
    }

    // Mouse
    slider.addEventListener('mousedown', (e) => {
      dragging = true;
      setPosition(getPercent(e.clientX));
      e.preventDefault();
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      setPosition(getPercent(e.clientX));
    });
    window.addEventListener('mouseup', () => { dragging = false; });

    // Touch
    slider.addEventListener('touchstart', (e) => {
      dragging = true;
      setPosition(getPercent(e.touches[0].clientX));
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (!dragging) return;
      setPosition(getPercent(e.touches[0].clientX));
    }, { passive: true });
    window.addEventListener('touchend', () => { dragging = false; });

    // Set initial position to 50%
    setPosition(50);
  });
})();

// ---------- QUOTE FORM (book.html) ----------
(function quoteForm() {
  const form = document.querySelector('.quote-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    data.source = 'Quote request form';

    const wrap = form.closest('.quote-card');
    if (wrap) wrap.classList.add('submitted');

    try {
      await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (err) {
      console.error('Quote form submission failed:', err);
    }
  });
})();
