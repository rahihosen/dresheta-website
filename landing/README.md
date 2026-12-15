# Campaign landing pages

Reusable pattern for Facebook, Instagram and Google ad traffic. These pages reuse the site's design system (css/style.css) and only contain text that already exists elsewhere on the website.

| File | Pulls its text from |
|---|---|
| acne-treatment.html | conditions/acne.html |
| laser-procedures.html | procedures/laser.html |
| hair-treatment.html | procedures/prp.html and the "Hair & scalp" tile on the home page |
| skin-consultation.html | the "first visit" steps and call-to-action on the home page |

## Anatomy of a landing page
1. **Slim header** – logo, language switch, one call button (no site navigation, so visitors stay on the page).
2. **Hero** (`.chero.lp-hero`) – full-width background photo, H1, one-line summary, Call + WhatsApp buttons, three trust points, enquiry form.
3. **Details** (`.lp-info`) – up to three existing content blocks (`.blk`) and a link to the full page.
4. **Where to come** (`.lp-where`) – both chambers with times and Get directions.
5. Standard call-to-action, footer and mobile Call/WhatsApp bar.

## Making a new one
Copy any file here, then change: the `<title>`, meta description, `canonical` (point it at the matching full page), `og:*`, the hero image, the H1/summary and the three blocks. Keep the `data-track` attributes — they are the analytics hooks.

## Notes
- They carry `noindex,follow` and a canonical to the full page so they don't compete with it in search. Remove `noindex` only if you deliberately want a page indexed on its own.
- They are not listed in sitemap.xml.
- Tracking: clicks on anything with `data-track` fire a `clinic:track` DOM event (and push to `window.dataLayer` if a tag manager is installed). No analytics tag is installed yet.
- The form opens WhatsApp with the details filled in; there is no server, so nothing is stored.
