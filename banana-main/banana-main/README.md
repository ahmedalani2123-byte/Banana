# Banana Property Services — Site Guide

A quick reference for making common edits to the site without touching anything unfamiliar.

---

## File overview

| File | What it is |
|---|---|
| `index.html` | The main homepage |
| `book.html` | The "Get a Quote" form page |
| `styles.css` | All colours, fonts, spacing, and layout |
| `script.js` | Interactive behaviour (slider, FAQ, form) |

---

## Changing the phone number

Search the project for the current number and replace all instances. It appears in 3 places per file:

- **`index.html`** — top bar, nav, hero button, FAQ section, big CTA, footer
- **`book.html`** — nav, sidebar, success message, footer
- **`styles.css`** — nowhere (numbers are only in HTML)

**Find:** `236-863-6134`
**Also find the tel: link:** `tel:+12368636134`

Replace both the display text AND the `href` value. Example:
```html
<!-- Before -->
<a href="tel:+12368636134">236-863-6134</a>

<!-- After (new number 604-111-2222) -->
<a href="tel:+16041112222">604-111-2222</a>
```

---

## Changing the email address

Search for `hello@dirtybanana.ca` in both `index.html` and `book.html`. Update the `href` and the visible text together:
```html
<a href="mailto:hello@dirtybanana.ca">hello@dirtybanana.ca</a>
```

---

## Changing the hero headline and subtext

Open `index.html` and find the `<!-- HERO -->` section (around line 75). The headline is the `<h1>` tag:

```html
<h1 class="display hero-headline">
  Your home,<br />
  <span class="accent-light">spotless.</span>
</h1>
```

The paragraph below is the `<p class="lede hero-lede">`. Edit the text between the tags freely. The `<br />` adds a line break.

---

## Swapping the hero background video

The hero uses an MP4 video that plays silently on loop. To use your own footage:

1. Add your video file to this folder (e.g. `hero.mp4`)
2. In `index.html`, find the `<video>` tag inside the hero section:
```html
<video class="hero-bg-video" autoplay muted loop playsinline
  poster="https://images.unsplash.com/...">
  <source src="https://videos.pexels.com/..." type="video/mp4" />
</video>
```
3. Replace the `src` with your file path:
```html
<source src="hero.mp4" type="video/mp4" />
```
4. Optionally update the `poster` attribute with a still image (shown while the video loads):
```html
poster="your-still-image.jpg"
```

**Tips for the video:**
- Keep it under 10 MB for fast loading
- Landscape orientation works best
- Close-up of water on glass, a clean window reveal, or a pressure washer in action all work well
- Remove audio before exporting (the `muted` attribute handles this in the browser but a silent source file is cleaner)

---

## Changing service card text

Each service is an `<article class="service-card">` block inside the `<!-- SERVICES -->` section of `index.html`. Each card has:

```html
<h3>Exterior window cleaning</h3>
<p class="outcome">"Glass that disappears..."</p>
<p>The main description paragraph.</p>
<ul class="features">
  <li>Feature one</li>
  <li>Feature two</li>
</ul>
```

Edit the `<h3>`, the italic quote in `<p class="outcome">`, the description `<p>`, and the `<li>` bullet points freely.

---

## Adding or removing a service card

**To remove a card:** Delete the entire `<article class="service-card">...</article>` block for that service.

**To add a card:** Copy an existing `<article>` block and paste it inside the `<div class="services-grid services-grid-5">`. Update the text and the SVG icon.

The grid automatically adjusts to 3 columns on desktop, 2 on tablet, 1 on mobile regardless of how many cards you have.

---

## Changing before/after slider images

Find the `<!-- SEE THE DIFFERENCE -->` section in `index.html`. The slider has two image tags:

```html
<!-- The "after" image (right side, shown by default) -->
<div class="ba-after-img">
  <img src="https://images.unsplash.com/photo-..." alt="After: clean windows" />
</div>

<!-- The "before" image (left side, revealed by dragging) -->
<div class="ba-before-img">
  <img src="https://images.unsplash.com/photo-..." alt="Before: dirty windows" />
</div>
```

Replace the `src` URLs with your own image paths or new Unsplash URLs. For best results use images that are the **same scene** shot before and after the job.

The three smaller cards below (`<figure class="ba-card">`) each have one `<img>` tag — swap those the same way.

---

## Changing the three small gallery cards

Each card under the slider looks like:
```html
<figure class="ba-card">
  <span class="ba-tag">Windows</span>
  <img src="..." alt="Description" />
  <div class="ba-overlay">
    <h4>3-storey home, Deep Cove</h4>
    <div class="ba-meta">42 windows · pure-water reach pole</div>
  </div>
</figure>
```

- **Tag** (yellow pill): edit `<span class="ba-tag">`
- **Image**: swap the `src`
- **Title**: edit the `<h4>`
- **Caption line**: edit `<div class="ba-meta">`

---

## Changing FAQ questions and answers

Find the `<!-- FAQ -->` section in `index.html`. Each question/answer pair is a `<li class="faq-item">`:

```html
<li class="faq-item">
  <button class="faq-q">Your question here <span class="faq-toggle">...</span></button>
  <div class="faq-a"><div class="faq-a-inner">Your answer here.</div></div>
</li>
```

Edit the text inside `<button class="faq-q">` (before the `<span>`) and inside `<div class="faq-a-inner">`.

To add a new FAQ: copy an entire `<li class="faq-item">` block and paste it inside the `<ul class="faq-list">`.

To remove one: delete the entire `<li>` block.

---

## Changing colours

All colours are defined as variables at the top of `styles.css` (lines 7–22):

```css
--cream: #FAF6EE;        /* Page background */
--banana: #F4C430;       /* Yellow accent colour */
--banana-deep: #C99A1F;  /* Darker yellow (headings) */
--ink: #0F0F0F;          /* Near-black text and buttons */
--moss: #1F3A2E;         /* Dark green accents */
```

Change any hex value and it updates everywhere that colour is used across the whole site.

---

## Changing the business name

The name "Banana Property Services" appears in:
- `<title>` tags at the top of each HTML file
- `<meta>` description tags
- The JSON-LD schema block in `index.html`
- The footer copyright line

Search for `Banana Property Services` and replace all instances.

The logo mark in the nav is just the 🍌 emoji inside `.brand-mark`. To replace it with a real logo image:
```html
<!-- Replace this -->
<span class="brand-mark">🍌</span>

<!-- With this -->
<img src="logo.png" alt="Banana Property Services" class="brand-mark" style="border-radius:0;" />
```

---

## Changing service areas

The scrolling area list under the hero is in `index.html`:
```html
<ul class="areas">
  <li>North Vancouver</li>
  <li>West Vancouver</li>
  ...
</ul>
```

Add or remove `<li>` items as needed. The footer has a matching list under `<h5>Service areas</h5>` — update both.

---

## Updating testimonials

Each review is an `<article class="testimonial">` in the `<!-- TESTIMONIALS -->` section:

```html
<blockquote>"The quote text goes here."</blockquote>
<div class="author">
  <div class="avatar">SK</div>  <!-- 2-letter initials -->
  <div>
    <div class="meta-name">Sarah K.</div>
    <div class="meta-loc">British Properties, West Vancouver</div>
  </div>
</div>
```

Edit the quote, initials, name, and location freely.

---

## Making the contact form actually send emails

Currently the quote form displays a success message but doesn't send data anywhere — it needs a backend endpoint wired up. Two easy options:

**Option A — Formspree (no code, free tier):**
1. Go to [formspree.io](https://formspree.io) and create a form
2. Get your form endpoint URL (looks like `https://formspree.io/f/xxxxxxxx`)
3. In `book.html`, change the `<form>` tag:
```html
<form class="quote-form booking-form" action="https://formspree.io/f/xxxxxxxx" method="POST">
```
4. Remove the inline `<script>` at the bottom of `book.html` that handles the submit event

**Option B — EmailJS (sends via your own Gmail, free tier):**
Follow the [EmailJS quickstart](https://www.emailjs.com/docs/tutorial/overview/) and call `emailjs.send()` from the form submit handler in `script.js` inside the `quoteForm()` function.
