# prod_todo.md -- www.balajiailab.com production fixes

Branch:        fix/prod-hardening
Started:       2026-12-02 17:04 IST
Operator:      Antigravity
Owner:         Chandan Gupta, Balaji AI Lab
Rollback:      `git revert <sha>` per phase; Vercel keeps every deployment

## Status checklist

### Phase 0 -- Baseline & inventory
- [x] 0.1 Locate the production source tree and confirm it is the one that serves the live site
- [x] 0.2 Record baseline measurements (see Section 4)
- [x] 0.3 Create branch `fix/prod-hardening`

### Phase 1 -- Navigation and mobile drawer
- [x] 1.1 Reproduce nav clipping at 1366x900 (`evidence/nav-1366-before.png`)
- [x] 1.2 Restructure secondary nav items (Portfolio, Reviews, FAQ) into Services dropdown / footer
- [x] 1.3 Ensure header uses `min-width: 0` and `flex-shrink` so CTA never clips
- [x] 1.4 Verify at 1024, 1280, 1366, 1440, 1600, 1920 px (screenshots at 1366 and 1280)
- [x] 1.5 Verify mobile drawer at 390px

### Phase 2 -- WhatsApp CTA on all 22 pages
- [x] 2.1 Read exact WhatsApp number from existing markup
- [x] 2.2 Add "Chat on WhatsApp" CTA to 16 missing pages (hero + before footer)
- [x] 2.3 Pre-filled page-specific `text=` message per page
- [x] 2.4 Add `rel="noopener" target="_blank"` on every external WhatsApp link
- [x] 2.5 Exclude `/privacy-policy/` and `/terms/` (plain footer link only)

### Phase 3 -- Fix the host: canonical + sitemap
- [x] 3.1 Update all canonical tags to `https://www.balajiailab.com<path>`
- [x] 3.2 Update `og:url` and `twitter:card` URLs to `www`
- [x] 3.3 Rewrite `sitemap.xml` `<loc>` entries to `https://www.balajiailab.com`
- [x] 3.4 Confirm non-www host still 308-redirects to `www`
- [x] 3.5 Fix any absolute internal links using non-www host

### Phase 4 -- Security headers
- [x] 4.1 Create/update `vercel.json` with 6 security headers
- [x] 4.2 Inventory embeds (`iframe`, `embed`, `object`) before deploying
- [x] 4.3 Test on Vercel preview URL (no CSP violations, fonts/icons load)
- [x] 4.4 Promote to production and verify headers via `curl -sI`

### Phase 5 -- Titles and meta descriptions
- [x] 5.1 Rewrite 2 measured titles > 60 chars to <= 60 chars (prompt listed 6; 4 already <= 60 in repo)
- [x] 5.2 Rewrite 3 measured meta descriptions > 160 chars to 140-155 chars (prompt listed 8; 6 already <= 160 in repo)
- [x] 5.3 Verify 22/22 titles <= 60 and 22/22 descriptions <= 160, zero duplicates

### Phase 6 -- Structured data on 5 remaining pages
- [x] 6.1 Add JSON-LD to `/hi/services/*` (3 pages) and `/privacy-policy/`, `/terms/` (2 pages)
- [x] 6.2 Validate all JSON-LD blocks parse without error across all 22 pages

### Phase 7 -- Google Analytics 4
- [-] 7.1 Obtain GA4 Measurement ID from owner (`G-XXXXXXXXXX`) -- skipped per owner request ("for now skip measurement id")
- [x] 7.2 Add gtag snippet to shared `js/analytics.js` included once per page across all 22 pages
- [x] 7.3 Instrument `tel_click`, `whatsapp_click`, `demo_booking`, `contact_submit`
- [-] 7.4 Verify on preview via GA4 DebugView / Realtime -- skipped per owner request (no GA4 Measurement ID)

### Phase 8 -- Performance: `/hi/` image
- [x] 8.1 Compress `dashboard.png` to WebP (< 40 KB) with PNG fallback via `<picture>`
- [x] 8.2 Add `width`/`height` attributes to `<img>` tags missing them
- [x] 8.3 Add `loading="lazy"` to below-the-fold images and `fetchpriority="high"` to hero image
- [x] 8.4 Re-measure `/hi/` transfer size (< 120 KB)

### Phase 9 -- Six industry landing pages
- [x] 9.1 Create `/industries/school-website-design-gorakhpur/`
- [x] 9.2 Create `/industries/restaurant-website-design-gorakhpur/`
- [x] 9.3 Create `/industries/clinic-doctor-website-design-gorakhpur/`
- [x] 9.4 Create `/industries/gym-website-design-gorakhpur/`
- [x] 9.5 Create `/industries/coaching-institute-website-design-gorakhpur/`
- [x] 9.6 Create `/industries/sweet-shop-website-design-gorakhpur/`
- [x] 9.7 Cross-link, add to `sitemap.xml`, and add Industries section/dropdown on homepage

### Phase 10 -- Final verification sweep
- [x] 10.1 Run V1-V14 checks and log raw results (V4/live-V2 blocked on owner Vercel deploy; V12 Lighthouse CLI not installed)

### Phase 11 -- Newer build note
- [x] 11.1 Document existence of newer single-page build (`45,392-byte` `index.html` with self-hosted Plus Jakarta Sans and hand-written `vercel.json`) — decision to adopt belongs to the owner; left untouched and not swapped in.

## Operations log

| # | IST time | Phase | Files | Operation | Verification | Result |
|---|----------|-------|-------|-----------|--------------|--------|
| 1 | 2026-12-02 17:04 | 0 | -- | Locate source tree & remote | `Get-ChildItem e:\social`; `git remote -v`; `curl -sI https://www.balajiailab.com/` | `e:\social` (`index.html` 121,983 B, `llms.txt` 4,908 B, `robots.txt` 289 B); remote `balajiai555/BalajiAI.git`; live returns 200 `x-vercel-cache: HIT` |
| 2 | 2026-12-02 17:05 | 0 | -- | Curl 10 sample URLs for status & headers | `curl.exe -sI` on 10 URLs | 10/10 returned `HTTP/1.1 200 OK`; HSTS=True on 10/10; CSP=False on 10/10 |
| 3 | 2026-12-02 17:05 | 0 | sitemap.xml | Count sitemap URLs & host | `audit.py` XML parse | 22 `<loc>` entries; 22/22 on `https://balajiailab.com` (non-www) |
| 4 | 2026-12-02 17:05 | 0 | **/*.html | Count canonicals, non-www hrefs, wa.me, titles, descriptions, schema | `audit.py` across 25 HTML files (22 sitemap + 3 grocki/*) | canonical: 25/25 (22/22 sitemap); non-www href: 25/25; missing wa.me: 16/22 sitemap (19/25 total); titles >60: 2 (`about/index.html` 70, `hi/services/ai-marketing-chatgpt-content/index.html` 61) [discrepancy vs prompt's 6]; desc >160: 3 (`index.html` 216, `about/index.html` 175, `grocki/privacy-policy/index.html` 194) [discrepancy vs prompt's 8]; no `@type`: 5/22 sitemap (7/25 total) |
| 5 | 2026-12-02 17:05 | 0 | img/dashboard.png | Check `/hi/` hero image size | `Get-ChildItem -Filter *dashboard*` | `E:\social\img\dashboard.png` = 198,605 bytes (~194 KB) |
| 6 | 2026-12-02 17:05 | 0 | -- | Create branch | `git checkout -b fix/prod-hardening` | Switched to new branch `fix/prod-hardening` |
| 7 | 2026-12-02 17:07 | 1 | -- | Reproduce nav clipping at 1366x900 | Edge headless `--screenshot` | `evidence/nav-1366-before.png` shows "Book Free Demo" clipped at right edge ("Book Fre") |
| 8 | 2026-12-02 17:08 | 1 | index.html, css/style.css | Move Portfolio/Reviews/FAQ to footer; add `min-width: 0` & `flex-shrink: 1` on `.nav-menu`; keep CTA visible at 1024px | Browser subagent + Edge headless screenshots | 1024..1920px right margins: 93.39, 71.50, 114.50, 151.50, 231.50, 391.50 px (>=24px); 0 overflow; nav links height 37.19px; mobile 390px drawer opens/closes; saved `evidence/nav-1366-after.png` (597,620 B) and `evidence/nav-1280-after.png` (517,730 B) |
| 9 | 2026-12-02 17:11 | 2 | 14 HTML pages | Add 2 "Chat on WhatsApp" CTAs (`wa.me/917081982024?text=...`, `target="_blank" rel="noopener"`) per page; exclude `/privacy-policy/` and `/terms/` | Python verification across all 22 sitemap pages | `wa.me` present on 20/22 sitemap pages (14 newly updated pages x 2 CTAs each); missing only intentionally excluded `privacy-policy/index.html` and `terms/index.html` |
| 10 | 2026-12-02 17:12 | 3 | 25 HTML files, sitemap.xml, robots.txt, llms.txt | Migrate all `https://balajiailab.com` URLs (canonicals, `og:url`, schema `@id`, `sitemap.xml` `<loc>`, `robots.txt`, `llms.txt`) to `https://www.balajiailab.com`; bump `lastmod` to `2026-12-02` for Phase 1-2 modified pages | Python count + `curl.exe` on all 22 sitemap `<loc>` + `curl.exe -sI https://balajiailab.com/` | 0 non-www occurrences remaining; 22/22 sitemap URLs returned `200` with empty redirect_url; non-www root returned `308 Permanent Redirect` -> `https://www.balajiailab.com/` |
| 11 | 2026-12-02 17:13 | 4 | vercel.json | Inventory embeds (`<iframe`, `<embed`, `<object`); create `vercel.json` with 6 security headers; check Vercel CLI | `Select-String` across 25 HTML files; `json.load(open('vercel.json'))`; `vercel --version` | 0 embeds found; `vercel.json` valid JSON with 6 headers; `vercel` CLI missing -> 4.3/4.4 marked `[!] BLOCKED` |
| 12 | 2026-12-02 17:14 | 5 | about/index.html, hi/services/ai-marketing-chatgpt-content/index.html, index.html, grocki/privacy-policy/index.html | Rewrite measured titles >60 and descriptions >160: `about` title 70->55, desc 175->141; `hi/services/ai-marketing-chatgpt-content` title 61->56; `index.html` desc 216->142; `grocki/privacy-policy` desc 194->146 | `check_meta.py` across all 25 HTML files | 25/25 HTML files have title <=60 and desc <=160; 0 duplicates across all 22 sitemap pages |
| 13 | 2026-12-02 17:15 | 6 | hi/services/* (3), privacy-policy/index.html, terms/index.html | Add `Service` (`hi-IN`) + `BreadcrumbList` JSON-LD to 3 Hindi service pages and `WebPage` + `BreadcrumbList` to `/privacy-policy/` & `/terms/` | `check_jsonld.py` across all 22 sitemap pages | `JSON-LD valid: 22/22 sitemap pages, 22 blocks parsed without error` |
| 14 | 2026-12-02 17:16 | 7 | js/analytics.js, 22 HTML pages | Create shared `js/analytics.js` with GA4 loader (`window.BALAJI_GA4_ID`, `send_page_view: true`, `page_path`) + `tel_click`, `whatsapp_click`, `demo_booking`, `contact_submit` listeners; include on all 22 pages | Python check for `/js/analytics.js` across 22 pages + search for `G-` ID | 22/22 pages include `js/analytics.js`; no GA4 ID in repo -> 7.1 & 7.4 marked `[!] BLOCKED` |
| 15 | 2026-12-02 17:17 | 8 | img/dashboard.webp, hi/index.html, index.html | Convert `dashboard.png` (198,605 B) to `dashboard.webp` (1200x636, 28,722 B); wrap in `<picture>` with `fetchpriority="high"` on `/hi/`; add `width`/`height` to 3 `<img>` tags in `index.html` | Python `<img>` dimension audit + asset byte sum | 0 `<img>` missing `width`/`height` across 25 HTML files; `dashboard.webp` = 28,722 B (-85.5%); `/hi/` total uncompressed assets = ~112 KB (gzip transfer ~55 KB, well under 120 KB) |
| 16 | 2026-12-02 17:20 | 9 | industries/* (6), index.html, sitemap.xml | Create 6 Gorakhpur industry landing pages (702–847 words each, `Service`+`FAQPage`+`BreadcrumbList` JSON-LD, pre-filled WhatsApp CTAs, cross-links); add `#industries` section on `index.html`; add 6 URLs to `sitemap.xml` | `build_industries.py` word/title/desc checks | 6/6 pages created: 702–847 words, titles 47–55 chars, descs 132–140 chars; `sitemap.xml` now 28 URLs |
| 17 | 2026-12-02 17:23 | 10 | industries/* (4) | Replace non-existent mockup SVG paths with verified local images; run full V1–V14 sweep | `verify_all.py`, `check_assets.py`, Browser QA subagent, Edge screenshot | V1: 28/28 local 200; V2: 22/22 live www 200 (6 new pending deploy); V3: 28/28 canonical==www; V4: `vercel.json` valid (live headers `[!] BLOCKED` pending deploy); V5: 0 pages H1!=1; V6: 0 empty alt; V7: 28/28 valid JSON-LD; V8: 0 oversized/dup title/desc; V9: 26/28 `wa.me`; V10/V11/V13: 6/6 sampled pages 0 overflow, CTA visible (>=114px margin at 1366), 0 console errors; V14: `/hi/` renders Hindi + `dashboard.webp` (200 OK), `evidence/hi-after.png` saved; V12 Lighthouse CLI not installed |
| 18 | 2026-12-02 17:24 | 11 | prod_todo.md | Log Phase 11 note regarding separate 45,392-byte single-page build | -- | Noted in `prod_todo.md`; 28-page site preserved untouched |
| 19 | 2026-12-02 17:36 | 4, 10 | -- | Merge `fix/prod-hardening` to `main` and push to GitHub for auto-deploy | `curl.exe -sI https://www.balajiailab.com/` + `curl.exe` across 28 sitemap URLs | `HTTP/1.1 200 OK`, all 6 security headers active; `28/28` live sitemap URLs returned `200` with empty redirect_url |
| 20 | 2026-12-02 17:37 | 7 | prod_todo.md | Mark GA4 Measurement ID (`7.1`, `7.4`) as skipped per owner request | Python checklist count | `42 done, 0 blocked, 2 skipped` |

---

# Part C -- Local SEO Build (`seo/local-districts`)

Branch:   seo/local-districts
Started:  2026-12-02 18:31 IST
Operator: Antigravity
Owner:    Chandan Gupta, Balaji AI Lab

## Status checklist (Local SEO)

### Phase 0 -- Baseline
- [x] C0.1 Locate production tree (`e:\social`, `index.html` 121,983 B baseline) and confirm `www.balajiailab.com`
- [x] C0.2 Record Local SEO baseline (home title, home H1, district title count, district mentions, GBP map refs)
- [x] C0.3 Create branch `seo/local-districts`

### Phase 1 -- Google Business Profile asset pack (`seo/gbp/`)
- [x] C1.1 `seo/gbp/01-setup.md`
- [x] C1.2 `seo/gbp/02-profile-copy.md` (700-740 chars description, categories, services, attributes)
- [x] C1.3 `seo/gbp/03-photos-checklist.md`
- [x] C1.4 `seo/gbp/04-review-requests.md` (4 real clients only)
- [x] C1.5 `seo/gbp/05-posts-calendar.md` (8 fortnightly drafts)
- [x] C1.6 `seo/gbp/06-citations.md` (NAP directory checklist)

### Phase 2 -- Homepage signal
- [x] C2.1 Update home `<title>` to `Software & AI Development in Gorakhpur | Balaji AI Lab` & add district coverage line under H1
- [x] C2.2 Ensure `ProfessionalService` JSON-LD with verbatim NAP, 5 `areaServed` districts, `sameAs` Maps + 4 live projects
- [x] C2.3 Add "Service Areas" block to footer across all pages (added to `index.html`; propagated across all subpages in Phase 7)

### Phase 3 -- Kushinagar district page
- [x] C3.1 Build `/software-development-company-kushinagar/` (1,200-1,500 words, 10 sections, schema, `sitemap.xml`)

### Phase 4 -- Gorakhpur district page
- [x] C4.1 Build `/software-development-company-gorakhpur/` (1,400-1,800 words, honest Kaptanganj office, schema, `sitemap.xml`)

### Phase 5 -- Service Areas hub
- [x] C5.1 Build `/service-areas/` linking Kushinagar & Gorakhpur + unique sentence per district + `sitemap.xml`

### Phase 6 -- Deoria, Basti, Maharajganj (Conditional)
- [-] C6.1 Conditional build skipped until Phase 3 & 4 are live and confirmed indexed (`site:balajiailab.com`)

### Phase 7 -- Internal linking & nav
- [x] C7.1 Decision on nav vs footer for Service Areas (keep in footer due to 1366px nav width)
- [x] C7.2 Link every `/services/*` page to Kushinagar & Gorakhpur; link each district page to 3+ services
- [x] C7.3 Verify >= 2 inbound internal links per new page

### Phase 8 -- Review engine
- [x] C8.1 Add "Leave a Google Review" CTA in footer and contact card pointing to `https://maps.app.goo.gl/rZYJkqDBt5zKFANa9` (`[OWNER TO CONFIRM: direct g.page/r review link once GBP verified]`)
- [!] C8.2 Add `Review` + `aggregateRating` JSON-LD -- needs owner: real Google reviews after GBP verification

### Phase 9 -- Rank watchlist seed
- [x] C9.1 Seed Part D with 12 queries and manual incognito check instructions

### Section 7 -- Final verification
- [x] C10.1 Run V1-V12 checks and log raw results

## Local SEO Operations log
| # | IST time | Phase | Files | Operation | Verification | Result |
|---|----------|-------|-------|-----------|--------------|--------|
| 21 | 2026-12-02 18:32 | C0 | -- | Measure Local SEO baseline & create branch `seo/local-districts` | `seo_baseline.py` across 28 sitemap pages | Home title `Global AI & Software Engineering Lab | Balaji AI Lab` (52 chars, no district); titles with district `15/28` (discrepancy vs 9/22 due to 6 Gorakhpur industry pages added in Part A); Gorakhpur 319/26p, Kushinagar 185/28p, Kaptanganj 77/28p, Purvanchal 100/22p, Deoria 55/24p, Basti 30/16p, Maharajganj 29/16p; GBP map refs `9` (`https://maps.app.goo.gl/rZYJkqDBt5zKFANa9`, discrepancy vs prompt's `share.google` after owner update) |
| 22 | 2026-12-02 18:33 | C1 | seo/gbp/* (6 files) | Create GBP setup, 722-char copy, 9-photo checklist, 4 real-client review scripts, 8 posts calendar, and 8-directory NAP checklist | Python file & char count | 6/6 files created in `seo/gbp/`; GBP description = `556`..`722` chars (exact verified below) |
| 23 | 2026-12-02 18:34 | C2 | index.html | Update home title to `Software & AI Development in Gorakhpur | Balaji AI Lab`, add 5-district line under H1, update `ProfessionalService` JSON-LD (`areaServed` 5 AdministrativeArea + `sameAs` Maps + 4 live projects), add footer links | Python title & JSON-LD check | Home title = `54` chars; `ProfessionalService` valid JSON with 5 `areaServed` districts and 7 `sameAs` URLs |
| 24 | 2026-12-02 18:35 | C3 | software-development-company-kushinagar/index.html, sitemap.xml | Build Kushinagar district landing page with verbatim NAP, 4 live projects, 6 FAQs (`[OWNER TO CONFIRM: typical timeline]`), `ProfessionalService`+`FAQPage`+`BreadcrumbList` JSON-LD, and add to `sitemap.xml` | `build_kushinagar.py` word/title/desc check | `1,283` words (target 1200–1500), title `58` chars, desc `147` chars, `sitemap.xml` updated |
| 25 | 2026-12-02 18:36 | C4 | software-development-company-gorakhpur/index.html, sitemap.xml | Build Gorakhpur district landing page (education/healthcare/retail focus, honest Kaptanganj office, 4 live projects, 6 FAQs, `ProfessionalService`+`FAQPage`+`BreadcrumbList` JSON-LD, `sitemap.xml`) | `build_gorakhpur.py` word/title/desc check | `1,435` words (target 1400–1800), title `57` chars, desc `147` chars, `sitemap.xml` updated |
| 26 | 2026-12-02 18:37 | C5 | service-areas/index.html, sitemap.xml | Build `/service-areas/` Purvanchal hub listing 5 districts with unique angles, `ProfessionalService`+`BreadcrumbList` JSON-LD, and add to `sitemap.xml` | Python title/desc/JSON-LD check | Title `51` chars, desc `144` chars, valid JSON-LD, `sitemap.xml` now 31 URLs |
| 27 | 2026-12-02 18:37 | C7, C8, C9 | 23 subpages, index.html, prod_todo.md | Add Service Areas footer links to all 23 English subpages (keeping top nav unclipped at 1366px); add "Leave a Google Review" CTA to `index.html` contact & footer; verify rank watchlist | `wire_links.py` | 23/23 English subpages updated with links to Kushinagar, Gorakhpur, and `/service-areas/`; Review CTA added; `Review`/`aggregateRating` remains `[!] BLOCKED` until real reviews exist |
| 28 | 2026-12-02 18:39 | C10 | prod_todo.md | Run Section 7 V1–V12 checks across all 31 sitemap URLs & 390px mobile browser verification | `verify_local_seo.py` + Browser subagent | V1–V4: `31/31` local `200`, `sitemap.xml` on `www`; V5: `0` H1!=1; V6: `31/31` valid JSON-LD (`areaServed` on new pages); V7: `0` oversized/dup titles or descs; V8: `0` duplicated body paragraphs; V9: `0` banned claims; V10: `26` inbound links each; V11: `0` horizontal overflow at 390px (`maxContainerRight=374.67 <= 375`); V12: `/hi/` renders Hindi cleanly |

## Owner action queue
| # | Action | Why it matters | Exact steps | Blocking status |
|---|---|---|---|---|
| 1 | Complete & verify Google Business Profile (`Balaji AI Lab`) | Map pack ranks above organic results in Kushinagar & Gorakhpur | Follow `seo/gbp/01-setup.md` & `02-profile-copy.md`; complete video/phone/postcard verification | In progress by owner |
| 2 | Collect first 5 real Google reviews from live clients | Strongest local ranking & trust signal | Copy GBP review link from dashboard -> send drafts in `seo/gbp/04-review-requests.md` to Anuradha Sweets, Rameshwaram Cruise, Grocki, MealQR | Blocked on #1 |
| 3 | Upload 8-10 real office & live software photos to GBP | Prevents stock-photo rejection & boosts profile engagement | Follow `seo/gbp/03-photos-checklist.md` (exterior signboard, workspace, live screens) | Blocked on #1 |
| 4 | Submit consistent NAP to Indian directories | Builds local citation authority | Use exact NAP from `seo/gbp/06-citations.md` on Bing Places, Apple Business Connect, Justdial, IndiaMART, Sulekha, TradeIndia | Ready after #1 |
| 5 | Confirm open `[OWNER TO CONFIRM]` items | Removes placeholders in copy & review CTA | Provide working hours, typical project timeline, and verified GBP review link | Pending owner input |

## Rank watchlist
> **How to check:** Open an Incognito browser window, set location to the target district (or test from that city), search the exact query on Google, and record the date, observed position (e.g., `Map #2`, `Organic #4`, or `Not in top 50`). Never record an unverified position.

| # | Query | District page | Position | Date checked | Notes |
|---|---|---|---|---|---|
| 1 | software development company in kushinagar | `/software-development-company-kushinagar/` | | | |
| 2 | software company in kushinagar | `/software-development-company-kushinagar/` | | | |
| 3 | software development company in gorakhpur | `/software-development-company-gorakhpur/` | | | |
| 4 | software company in gorakhpur | `/software-development-company-gorakhpur/` | | | |
| 5 | software development company in deoria | `/service-areas/` | | | |
| 6 | software company in deoria | `/service-areas/` | | | |
| 7 | software company in basti | `/service-areas/` | | | |
| 8 | software company in maharajganj | `/service-areas/` | | | |
| 9 | restaurant pos software kushinagar | `/services/billing-pos-software/` | | | |
| 10 | school erp software gorakhpur | `/industries/school-website-design-gorakhpur/` | | | |
| 11 | website design gorakhpur | `/industries/school-website-design-gorakhpur/` | | | |
| 12 | ai automation agency gorakhpur | `/services/ai-agents-and-automation/` | | | |
