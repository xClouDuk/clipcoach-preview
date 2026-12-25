/*
 * ClipCoach Website — Central Release, Store & Community Configuration
 * --------------------------------------------------------------------
 * Fill in these URLs once ready. Empty fields degrade gracefully to the
 * built-in modals/fallback notices so there are never any broken 404 links.
 *
 * Example:
 *   siteUrl:        "https://clipcoach.app"
 *   supportEmail:   "support@clipcoach.app"
 *   releaseBaseUrl: "https://github.com/YOUR-USER/YOUR-RELEASES-REPO/releases/download/v3.0.0"
 *   proCheckoutUrl: "https://yourstore.lemonsqueezy.com/buy/..."
 *   discordUrl:     "https://discord.gg/..."
 */
window.CLIPCOACH_SITE = {
  version: "3.0.0",
  minOs: "Windows 10 (build 19041+) / Windows 11 (64-bit)",
  releaseDate: "2026-12-25",
  siteUrl: "",
  supportEmail: "",
  releaseBaseUrl: "",
  releasesPageUrl: "",
  proCheckoutUrl: "",
  packCheckoutUrl: "",
  packCheckoutUrls: {
    valorant: "",
    cs2: "",
    lol: "",
    dota2: ""
  },
  discordUrl: "",
  virusTotalInstallerUrl: "",
  virusTotalPortableUrl: "",
  demoVideoUrl: "assets/demo.mp4",
  installer: {
    filename: "ClipCoach-Setup-3.0.0.exe",
    sizeLabel: "177 MB",
    bytes: 185558641,
    sha256: "939b42ce6bc0553e730bcc95cfed9e7704571bf89c2b5396db44e165b7c95858"
  },
  portable: {
    filename: "ClipCoach-3.0.0-win64-portable.zip",
    sizeLabel: "255 MB",
    bytes: 267801437,
    sha256: "cbb820986a54f562f41fb4da41b7c582fe975ac256a5e1d985df416f0df65b2a"
  }
};
