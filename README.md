# Parva Group — Brand Book

The official brand portal for **Parva Group, Parva Realty, Diago Finance, Gray Tigers Security, Parva IT and Parva Events**. Employees download logos, copy colour codes, make ID cards and other branded files, and browse event records, all without asking HR.

## What's inside

| Section | What employees can do |
|---|---|
| Overview | Vision, mission, values, foundation, strategic priorities |
| Companies | Brand architecture and a profile for each company |
| Logos | Download on white, on black, transparent and 1-colour versions, plus a ZIP pack per company or for everything |
| Logo rules | Clear space, minimum size, the right version for each background, things to avoid |
| Colours | HEX / RGB / CMYK with tap-to-copy, contrast checker, palette download (CSS + JSON) |
| Typography | Fonts, type scale, links to download fonts |
| Voice | Taglines (tap to copy), tone of voice, how to write the names |
| **Toolkit** | **ID card** (front and back, QR code, print to PDF) · **Visiting card** · **Email signature** (Outlook / Gmail) · **Letterhead** (A4) · **Social posts** (post / story / LinkedIn / WhatsApp, 5 templates) · **Meeting background** (Zoom / Teams) · **Event badges** (single or bulk print) |
| Presentations | Slide viewer for the master deck, PDF download, single-slide download, document library |
| Events | Event records with photos, guests, highlights, files and videos. Search, filter by company or year, grid or timeline view, shareable links |
| Downloads | Every file in one searchable list |
| Request | Request form that sends an email to the brand team |

Also included: site-wide search (press `/`), a light/dark switch, a mobile layout, and an admin page at `/admin`.

---

## Deploy on Vercel

1. Push this folder to a new GitHub repo, for example `parva-brand-book`.
2. In Vercel, go to **Add New → Project**, import the repo, and click **Deploy**. No build settings are needed.
3. Optional: add a domain such as `brand.parvarealty.ae` under **Settings → Domains**.

At this point the brand book works fully, with events read from `data/events.json`.

## Add events from the website (admin page)

These steps let HR or the admin add events and upload photos from the browser without touching any code.

1. In the Vercel project, open **Storage → Create → Blob** and connect it to the project. This adds `BLOB_READ_WRITE_TOKEN` automatically.
2. Open **Settings → Environment Variables** and add `ADMIN_PASSWORD` with a strong password.
3. **Redeploy**.
4. Open `https://<your-site>/admin`, log in, and click **New event**.

The admin page can do the following:
- Title, company, category, date, venue, city, summary and description
- Guests and speakers, highlights, video links, tags
- Upload photos by dragging them in (auto-resized), add captions, choose the cover, reorder
- Upload files such as a deck PDF (max 4 MB) or add a Google Drive link
- Save as a draft (hidden) or publish (live immediately)
- Edit and delete events

Events and photos are stored in **Vercel Blob** and served by the small functions in `/api`. These run inside the same Vercel project, so there's no separate server and no Supabase.

## Add events from code (GitHub)

1. Put the photos in `assets/events/<event-folder>/`.
2. Add an entry to `data/events.json`. Copy the existing Mahesh Bhupathi event as a template, or use **admin → Show JSON**, which generates the entry for you.
3. Commit and push. Vercel redeploys automatically.

Events from both sources appear together on the site.

## Change brand content

- **Company details, colours, taglines, fonts:** `js/data.js`
- **Logos:** replace the files in `assets/logos/`. Keep the same names: `<company>-transparent.png`, `-on-white.png`, `-on-black.png`, `-mono-black.png`, `-mono-white.png`, `-thumb.png`, and the `-logo-pack.zip`.
- **Parva IT / Parva Events logos:** add the files, then set `logo: true` for that company in `js/data.js`.
- **Contact email for requests:** `group.contact.email` in `js/data.js`

> **Interim logos:** The Parva Group and Gray Tigers logos were taken from the presentation. Replace them with the original design files when they arrive.

## Keep it internal

The site sets `noindex`, so search engines won't list it. To limit access to employees only, use one of these:
- Vercel **Settings → Deployment Protection → Password Protection** (Pro plan), or
- Link to it from inside the HR portal only.

## Project structure

```
index.html          brand book
admin.html          events admin
css/style.css
js/data.js          ← brand content (edit here)
js/app.js           site logic
js/toolkit.js       ID card, visiting card, signature, letterhead, social, background, badge
js/admin.js
data/events.json    ← events added through code
api/                Vercel functions: events, upload, health
assets/logos/       logo files and ZIP packs
assets/events/      event photos
assets/presentations/
assets/downloads/   all-logos ZIP
assets/vendor/      QR code library
```

## Logo Studio (any background)
In the Logos section, pick a company, a version, and any background (black, white, transparent, brand colours or any HEX). Then choose the shape, size, padding and format, and download as PNG or JPG. "Download black + white set" saves both versions at once.

## Claude preview vs Vercel
The Claude artifact preview stores events in its built-in database. On Vercel, events go to Vercel Blob through /api. ZIP and PDF downloads only exist in the Vercel build.
