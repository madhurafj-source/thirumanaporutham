# திருமணப் பொருத்தம் – Thirumana Porutham website

A free Tamil marriage-matching (10 porutham) website. It is fully static, so it runs on **GitHub Pages** with a custom domain at no hosting cost.

## What's inside

| Path | What it is |
|---|---|
| `index.html` | Main page: match form, result, WhatsApp share, 10-porutham guide, star table, FAQ |
| `assets/js/porutham.js` | The matching engine (all rules and tables are in this one file) |
| `assets/js/app.js` | Page logic: form, results, sharing, finding the star from birth details |
| `assets/js/site-config.js` | Loads your admin settings and adds Google Analytics, AdSense, Meta Pixel and ads |
| `config/site-config.json` | **Settings file edited by the admin panel** |
| `admin/` | Admin panel at `yourdomain.com/admin/` |
| `ads.txt` | Required by AdSense (the admin panel fills it in) |
| `about.html`, `privacy.html`, `terms.html` | Pages AdSense expects every site to have |
| `assets/vendor/astronomy.browser.min.js` | Astronomy Engine (MIT licence). Loaded only when someone uses "birth details" |

---

## 1. Put it on GitHub Pages

1. Create a **public** repository on GitHub, e.g. `porutham-site`.
2. Upload **everything in this folder** to the repository root, including the hidden `.nojekyll` file. The simplest way is Add file → Upload files, then drag in the unzipped folder contents.
3. Go to **Settings → Pages**. Under Source choose **Deploy from a branch**, then pick `main` and `/ (root)`. Save.
4. After about a minute the site is live at `https://YOUR-USERNAME.github.io/porutham-site/`.

## 2. Connect your custom domain

1. Replace `YOUR-DOMAIN.com` with your real domain in these files: `CNAME`, `index.html` (canonical and og tags), `robots.txt` and `sitemap.xml`.
2. At your domain registrar (GoDaddy, Hostinger, etc.), add these DNS records:
   - Four **A** records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`
   - One **CNAME** record for `www` pointing to `YOUR-USERNAME.github.io`
3. In GitHub, go to Settings → Pages → Custom domain, enter your domain and save. Once the check passes, tick **Enforce HTTPS**. DNS changes can take a few hours.

## 3. Use the admin panel

Open `https://yourdomain.com/admin/`.

1. **Create a token:** GitHub → Settings → Developer settings → Fine-grained tokens → Generate. Under repository access, pick only this repo. Under permissions, set **Contents: Read and write**.
2. Enter your username, the repo name and the token, then click **Connect**.
3. Change your settings and click **Save & publish**. This makes a commit, and the live site updates in about 1–2 minutes.

> The admin page is public, but it cannot do anything without your token. The token stays only in your browser and is never stored in the repo. Don't share it.

### Google Analytics (GA4)
1. Go to analytics.google.com → Admin → Create property → Data stream → **Web**, and enter your domain.
2. Copy the **Measurement ID** (`G-XXXXXXXXXX`).
3. In the admin panel, paste it into **Google Analytics** and click Save. The standard gtag.js code is added to every page; you can see it under "Ready-to-use code".
4. These events are tracked automatically:

| Event | When it fires |
|---|---|
| `porutham_check` | Someone checks a match (includes the score and verdict) |
| `share_whatsapp` | WhatsApp share button clicked |
| `share_copy` | Share link copied |
| `print` | Print / PDF button clicked |
| `shared_link_open` | Someone opens a shared result link |
| `star_from_birth` | Star calculated from birth details |
| `premium_click` | Paid-report button clicked |

   To see conversions, mark `share_whatsapp` and `porutham_check` as **Key events** in GA4.

### Google AdSense
1. Leave the site running for a few weeks with real content and some traffic, then apply at adsense.google.com using your **custom domain**. AdSense won't approve a github.io address.
2. In the admin panel, paste your Publisher ID (`ca-pub-…`) and click **Generate ads.txt line**, then Save. This also loads the AdSense script, which Google needs to verify your site.
3. After approval, go to AdSense → Ads → **By ad unit** → Display ad, and create one unit for each place you want an ad. Copy each unit's **slot ID** (digits only) into the matching placement in the admin panel. Turn the placement on, and turn **Ads ON (master switch)**.
4. To see where each ad will appear, open `yourdomain.com/?adslots=1`.

**Ad placements** (5 fixed spots; ads never pop up or cover the form):
- `top`: below the intro
- `after_result`: after the result. This spot gets the most views, and it only loads once a result is shown.
- `in_guide`: inside the 10-porutham guide
- `in_table`: above the star table
- `bottom`: before the footer

Each placement can be set to show on all devices, mobile only or desktop only. Ads load only when the visitor scrolls near them, to keep the site fast. You can also paste full ad code from any other network instead of an AdSense slot ID.

### Meta (Facebook / Instagram)
Meta no longer shows ads on websites; its Audience Network has been app-only since 2020. Use the **Meta Pixel** ID field to measure ads that *you* run on Facebook and Instagram to bring people to the site. Every PageView and the custom events above are sent to the Pixel as well.

### Paid report (later)
1. Create a payment page on Razorpay, Instamojo or Cashfree. These work without a server.
2. Paste the link under **Paid report**, set the price and turn it on. A box then appears under every result.

   For automated per-report PDFs later, you'll need a small backend (for example Cloudflare Workers or Firebase) to confirm the payment and generate the report.

---

## Matching rules

All rules are in `assets/js/porutham.js` and follow common Tamil Nadu practice. Rules differ by region and by astrologer, so if yours uses a different table (for example for Vasiyam or Rasi), edit that table in the file.

- **Score out of 100**, weighted by importance:

  | Porutham | Weight |
  |---|---|
  | Rajju | 20 |
  | Dinam, Ganam, Yoni, Rasi, Vedhai | 10 each |
  | Mahendram, Stree Deergham, Rasi Adhipathi | 8 each |
  | Vasiyam | 6 |

  Uthamam gets the full weight and Madhyamam gets 60%.
- **Verdict:**
  - If Rajju or Vedhai fails, the match is "not recommended" whatever the score.
  - 75 or more with at least 7 poruthams is "excellent".
  - 60 or more with at least 6 poruthams is "good".
  - 45 or more is "average – check the full horoscope".
- **Star from birth details:** the site works out the Moon's sidereal position using the Lahiri ayanamsa. If a birth falls within about 30 minutes of a change of star, the site asks the user to verify it with their jathagam.

## Privacy
All calculations run in the visitor's browser and nothing they enter is stored. Shared links contain only the stars, the rasis and the names, if the user entered names.
