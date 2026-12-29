# Harsh — Azure Data Engineer & AI Architect Portfolio

A bold, modern personal website for **Harsh**, an Azure Data Engineer and AI Architect building end-to-end data and AI architectures with Azure, Databricks, Microsoft Fabric, Copilot Studio, Microsoft Foundry and Power BI. Built with pure HTML5, CSS3 and vanilla JavaScript — no build step or dependencies required.

## Preview

Open `index.html` in any modern browser, or serve the folder locally:

```powershell
cd C:\Users\Administrator\Documents\SampleProject
python -m http.server 8000
# then open http://127.0.0.1:8000
```

## Structure

| Path | Purpose |
|------|---------|
| `index.html` | Semantic markup: hero, tech marquee, about, work, skills, technology stack, contact, footer |
| `css/base.css` | Design tokens (dark + light themes), reset, background effects, navbar, buttons, animations |
| `css/sections.css` | Hero, marquee, about, project mockups, skills, tech logo wall, contact and footer styles |
| `css/responsive.css` | Tablet and mobile breakpoints (including slide-in mobile menu) |
| `js/main.js` | Theme toggle, mobile menu, scroll progress, reveal-on-scroll, active nav, skill bars, 3D tilt, custom cursor, contact form handler (POSTs enquiries to Google Sheets) |
| `google-apps-script/Code.gs` | Apps Script Web App that appends each enquiry as a row in the Google Sheet |
| `assets/logos/` | Local official SVG logos for Azure, Data Factory, Synapse, Databricks, Delta Lake, Spark, Fabric, Power BI, Copilot Studio, Foundry, Genie and Azure AI Search |

## Highlights

- **Data & AI positioning** — hero, about, project cards, skills, tech stack and contact copy all written for an Azure Data Engineer / AI Architect
- **Aurora background** with animated gradient blobs, grid overlay and subtle noise
- **Dark / light theme** toggle saved to `localStorage`
- **Glassmorphism cards** and gradient accents
- **Hero profile card** with a live code snippet, floating capability chips and a subtle 3D tilt
- **Scrolling tech marquee** with SVG logos (pauses on hover)
- **Project showcase** with four CSS-crafted architecture visuals and hover sheen effects:
  - Azure Lakehouse Platform — ADF → Databricks → Power BI pipeline
  - Fabric Analytics Suite — Bronze / Silver / Gold medallion flow with Direct Lake report
  - Databricks Genie Assistant — natural-language analytics on Unity Catalog
  - Copilot Studio Agent — Foundry + Azure AI Search grounded agent flow
- **Expertise cards** — Data Engineering, AI & Analytics, and "What I deliver", with animated capability bars
- **Technology logo wall** — twelve Microsoft data & AI technologies with custom local SVG marks
- **Scroll progress bar**, active section highlighting and back-to-top button
- **Custom cursor** on desktop (fine pointers only)
- **Contact form** with client-side validation that appends each enquiry (name, email, subject, message, timestamp) to a Google Sheet via an Apps Script Web App, with sending, success and error states
- Responsive from small phones up to large desktops; respects `prefers-reduced-motion`

## Customisation

1. **Personal details** — search `index.html` for `Harsh`, `harsh.ghatge@outlook.com` and `India · Remote worldwide` to update the email, location and social links. The email used in form fallback messages lives in `CONTACT_EMAIL` inside `js/main.js`.
2. **Accent colours** — edit `--accent`, `--accent-2`, `--accent-3` and `--gradient` in `css/base.css`.
3. **Projects** — duplicate an `<article class="project-card">` block; reuse or swap the visual class (`visual-azure`, `visual-fabric`, `visual-genie`, `visual-copilot`) or add your own mockup styles in `css/sections.css`.
4. **Skill levels** — change `data-level="95"` on each `.skill-bar i` and the matching label percentage.
5. **Logos** — replace any file in `assets/logos/` (64×64 `viewBox` SVGs) and the change applies to the hero chips, marquee, project mockups, skills and tech wall at once.
6. **Social links** — replace the `href="#"` values in the `.socials` block.
7. **Contact form endpoint** — see [Enquiry form → Google Sheet](#enquiry-form--google-sheet) below.
8. **Resume / CV** — add a PDF in `assets/` and link to it from the About section.

## Enquiry form → Google Sheet

A published Google Sheet link (`…/pubhtml`) is **read-only**, so the browser cannot append rows to it directly. Instead the form POSTs each enquiry to a small Apps Script Web App that is bound to the sheet and appends the row for you. One-time setup (~2 minutes):

1. Open the enquiry spreadsheet → **Extensions → Apps Script**.
2. Delete the placeholder code, paste the contents of `google-apps-script/Code.gs`, and save.
3. **Deploy → New deployment → gear icon → Web app**:
   - Description: `Portfolio enquiry form`
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy → Authorize access**, pick your Google account, then **Advanced → Go to project (unsafe) → Allow**.
5. Copy the **Web app URL** (ends with `/exec`).
6. Paste it into `SHEET_ENDPOINT` at the top of the contact-form block in `js/main.js`:

   ```js
   const SHEET_ENDPOINT = 'https://script.google.com/macros/s/…/exec';
   ```

Each valid submission appends `Your name | Email address | What can I help with? | Your message | Timestamp` to the first sheet (the script adds a `Timestamp` header in column E the first time). Until `SHEET_ENDPOINT` is set, the form shows a message asking visitors to email you directly. If you edit `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same. Open the `/exec` URL in a browser to check the deployment — it returns `{"result":"ok",…}`.

## Notes

- Fonts are loaded from Google Fonts (`Sora` for display, `Inter` for body). Remove the two `<link>` tags if you prefer system fonts or offline use.
- All logos are local SVGs in `assets/logos/`, so the site works offline (apart from the optional web fonts) and has no external image dependencies.
- Project visuals are built from HTML/CSS mockups, so no screenshots are required. Replace them with real dashboard images by swapping the `.project-visual` content with an `<img>` if you prefer.
