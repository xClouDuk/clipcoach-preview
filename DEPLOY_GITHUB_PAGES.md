# Deploying ClipCoach Website to GitHub Pages (Free)

Yes — **GitHub Pages** works very well for this kind of website and is **free** for public static repositories.

> **Important privacy rule:** Keep your ClipCoach desktop app repository (`E:\Projects\ClipCoach\ClipCoach`) **100% private / local-only**. Only publish this `Website/` folder as its own separate public repository. No source code, signing keys, or desktop build scripts are stored here.

## 1. Create a public GitHub repository for the website

1. On GitHub, create a **new public repository**, e.g. `clipcoach-website` (or `<your-username>.github.io` if you want it at your root user URL).
2. Leave it empty (do not initialize with a README, since this folder already contains everything).

## 2. Push `E:\Projects\ClipCoach\Website` to GitHub

Run these commands in PowerShell:

```powershell
cd E:\Projects\ClipCoach\Website
git init -b main
git add .
git commit -m "Initial ClipCoach website"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## 3. Turn on GitHub Pages

1. Open your repository on GitHub → **Settings** → **Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Select Branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. In ~1 minute your site will be live at `https://<your-username>.github.io/<your-repo>/` with free HTTPS.

All asset links in this site are strictly relative (and `.nojekyll` is already included), so it works identically at both a subpath (`/clipcoach-website/`) and a custom domain (`https://clipcoach.app/`).

## 4. Wire up your Windows downloads, store & support (1 file)

All configurable links live in `site-config.js`:

1. Upload your Windows release artifacts to **GitHub Releases** (free hosting for files up to 2 GB each):
   - `ClipCoach-Setup-3.0.0.exe`
   - `ClipCoach-3.0.0-win64-portable.zip`
   - `SHA256SUMS.txt`
2. Open `site-config.js` and fill in your live URLs:

```js
siteUrl:        "https://clipcoach.app",
supportEmail:   "support@clipcoach.app",
releaseBaseUrl: "https://github.com/<your-username>/<your-repo>/releases/download/v3.0.0",
proCheckoutUrl: "https://yourstore.lemonsqueezy.com/buy/...",
packCheckoutUrls: {
  valorant: "https://yourstore.lemonsqueezy.com/buy/...",
  cs2:      "https://yourstore.lemonsqueezy.com/buy/...",
  lol:      "https://yourstore.lemonsqueezy.com/buy/...",
  dota2:    "https://yourstore.lemonsqueezy.com/buy/..."
},
discordUrl:     "https://discord.gg/..."
```

3. Update the URL prefix in `robots.txt` and `sitemap.xml` to match your live domain.
4. Store review note: `privacy.html` and `terms.html` (including the 14-day refund policy) are already built and linked in the footer for Lemon Squeezy / Paddle review.
5. Commit and push — every download, Game Pack, Lifetime Pro, Discord, and Support link updates automatically.

## 5. Optional: Custom domain (e.g. `clipcoach.app`)

1. In GitHub repo **Settings → Pages → Custom domain**, enter your domain and save.
2. Add the DNS records GitHub displays (`A` records for apex domain or a `CNAME` record for `www`) at your registrar.
3. Wait for DNS propagation, then enable **Enforce HTTPS**.
