(() => {
  "use strict";

  const root = document.documentElement;
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isMotionReduced = () => root.dataset.motion === "reduced" || reducedQuery.matches;

  const liveStatus = document.getElementById("live-status");
  const announce = (msg) => {
    if (!liveStatus) return;
    liveStatus.textContent = "";
    requestAnimationFrame(() => {
      liveStatus.textContent = msg;
    });
  };

  // --- 1. Hydrate site-config.js release metadata ---
  const cfg = window.CLIPCOACH_SITE;
  const checksumDialog = document.getElementById("checksum-dialog");
  const pendingNotice = document.getElementById("release-pending-notice");

  if (cfg) {
    document.querySelectorAll("[data-site-version]").forEach((el) => {
      el.textContent = `v${cfg.version}`;
    });
    document.querySelectorAll("[data-site-minos]").forEach((el) => {
      el.textContent = cfg.minOs;
    });
    document.querySelectorAll("[data-installer-name]").forEach((el) => {
      el.textContent = cfg.installer.filename;
    });
    document.querySelectorAll("[data-portable-name]").forEach((el) => {
      el.textContent = cfg.portable.filename;
    });

    const installerSha = document.getElementById("installer-sha");
    const portableSha = document.getElementById("portable-sha");
    const installerCmd = document.getElementById("installer-cmd");
    const portableCmd = document.getElementById("portable-cmd");

    if (installerSha) installerSha.textContent = cfg.installer.sha256;
    if (portableSha) portableSha.textContent = cfg.portable.sha256;
    if (installerCmd) installerCmd.textContent = `Get-FileHash .\\${cfg.installer.filename} -Algorithm SHA256`;
    if (portableCmd) portableCmd.textContent = `Get-FileHash .\\${cfg.portable.filename} -Algorithm SHA256`;

    const base = (cfg.releaseBaseUrl || "").trim().replace(/\/+$/, "");
    document.querySelectorAll(".download-link").forEach((link) => {
      const key = link.dataset.artifact;
      const item = cfg[key];
      if (!item) return;

      if (link.id === "pro-cta-btn" && (cfg.proCheckoutUrl || "").trim()) {
        link.href = cfg.proCheckoutUrl.trim();
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        return;
      }

      if (base) {
        link.href = `${base}/${item.filename}`;
        link.setAttribute("download", item.filename);
      } else {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          if (pendingNotice) pendingNotice.hidden = false;
          checksumDialog?.showModal();
        });
      }
    });

    const packDialog = document.getElementById("pack-dialog");
    const packNotice = document.getElementById("pack-pending-notice");
    const packBtn = document.getElementById("choose-pack-btn");
    if (packBtn && packDialog) {
      packBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (packNotice) packNotice.hidden = true;
        packDialog.showModal();
      });
    }

    document.querySelectorAll(".pack-option").forEach((card) => {
      const game = card.dataset.pack || "";
      const url = (cfg.packCheckoutUrls?.[game] || cfg.packCheckoutUrl || "").trim();
      if (url) {
        card.href = url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
      } else {
        card.addEventListener("click", (e) => {
          e.preventDefault();
          if (packNotice) packNotice.hidden = false;
        });
      }
    });

    const supportEmail = (cfg.supportEmail || "").trim();
    const supportLink = document.getElementById("support-link");
    if (supportEmail && supportLink) {
      supportLink.href = `mailto:${supportEmail}`;
      supportLink.textContent = supportEmail;
    }
    if (supportEmail) {
      document.querySelectorAll(".support-email-slot").forEach((slot) => {
        const a = document.createElement("a");
        a.href = `mailto:${supportEmail}`;
        a.className = "inline-link";
        a.textContent = supportEmail;
        slot.textContent = "Email us directly at ";
        slot.appendChild(a);
        slot.appendChild(document.createTextNode(" or reply to your order receipt."));
      });
    }

    const vtLinks = document.getElementById("vt-links");
    if (vtLinks) {
      const entries = [
        ["Installer scan", (cfg.virusTotalInstallerUrl || "").trim()],
        ["Portable scan", (cfg.virusTotalPortableUrl || "").trim()]
      ].filter(([, url]) => Boolean(url));
      if (entries.length > 0) {
        vtLinks.hidden = false;
        entries.forEach(([label, url]) => {
          const a = document.createElement("a");
          a.href = url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.className = "inline-link";
          a.textContent = label;
          vtLinks.appendChild(a);
        });
      }
    }

    const discordLink = document.getElementById("discord-link");
    const discordNotice = document.getElementById("discord-pending-notice");
    const changelogDialog = document.getElementById("changelog-dialog");
    if (discordLink) {
      if ((cfg.discordUrl || "").trim()) {
        discordLink.href = cfg.discordUrl.trim();
        discordLink.target = "_blank";
        discordLink.rel = "noopener noreferrer";
      } else {
        discordLink.addEventListener("click", (e) => {
          e.preventDefault();
          if (discordNotice) discordNotice.hidden = false;
          changelogDialog?.showModal();
        });
      }
    }

    document.querySelectorAll(".changelog-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (discordNotice) discordNotice.hidden = true;
        changelogDialog?.showModal();
      });
    });

    if (!base) {
      const note = document.getElementById("release-status-note");
      if (note) {
        note.textContent = "Windows 10 (19041+) / Windows 11 · Set releaseBaseUrl in site-config.js once published.";
      }
    }
  }

  // --- 2. Mobile navigation drawer ---
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      mobileNav.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    };

    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      if (open) {
        closeMenu();
      } else {
        mobileNav.hidden = false;
        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.setAttribute("aria-label", "Close navigation menu");
      }
    });

    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // --- 3. Interactive expandable game preset drawer ---
  const PRESET_DETAILS = {
    valorant: {
      title: "Valorant",
      meta: "v4.0 · Tactical FPS · 8 HUD ROIs",
      hud: ["round_timer", "score_top", "location_callout", "killfeed", "hp_armor", "ammo", "weapon_loadout", "minimap"],
      tracks: [
        "Unsupported smoke pushes & untraded angles",
        "Crosshair discipline & isolated holds",
        "Utility left unused when needed",
        "Spike timer & buy-phase awareness"
      ],
      extra: "Recognizes buy-phase barriers and safe knife rotations so pre-round movement isn't flagged as a mistake.",
      audio: ["footsteps", "spike_tap_or_defuse", "ability_cast", "team_comms"]
    },
    cs2: {
      title: "Counter-Strike 2",
      meta: "v4.0 · Tactical FPS · 7 HUD ROIs",
      hud: ["round_timer", "score_top", "killfeed", "hp_armor", "ammo", "weapon_loadout", "minimap"],
      tracks: [
        "Repeated over-peeking & untraded holds",
        "Utility wasted or withheld",
        "Economy & buy mismatches",
        "Bomb timer pressure & freeze-time awareness"
      ],
      extra: "Includes a VAC-safe .dem / JSON timeline adapter for match context without ever touching the game process.",
      audio: ["footsteps", "bomb_plant_defuse", "grenade_pop", "team_comms"]
    },
    lol: {
      title: "League of Legends",
      meta: "v4.0 · MOBA · 4 HUD ROIs",
      hud: ["match_timer", "kda_cs", "ability_bar", "minimap"],
      tracks: [
        "Overextending without visible minimap vision",
        "Wave-state & lane positioning",
        "Unused summoner spells or ultimates",
        "Dragon/Baron timing & teamfight targeting"
      ],
      extra: "Optional opt-in BYO-key Riot API adapter enriches reports with match stats while keeping keys DPAPI-encrypted.",
      audio: ["pings", "ultimate_cast", "objective_alert", "team_comms"]
    },
    dota2: {
      title: "Dota 2",
      meta: "v4.0 · MOBA · 4 HUD ROIs",
      hud: ["match_timer", "kda_cs", "ability_bar", "minimap"],
      tracks: [
        "Hero positioning vs. creep waves & towers",
        "Missing-enemy minimap vision gaps",
        "Item & BKB activation timing",
        "Fight initiation & disengage windows"
      ],
      extra: "Pairs frame-anchored coaching with the manual match-stats drawer and stereo audio cues for teamfights.",
      audio: ["pings", "teamfight_ultimates", "smoke_or_rosh", "team_comms"]
    },
    custom: {
      title: "Custom Rubric Packs",
      meta: "Universal JSON Packs",
      hud: ["Custom 16:9 ROIs", "Per-aspect auto scaling", "Built-in HUD calibrator"],
      tracks: [
        "Define custom mistake taxonomies for any game",
        "Import & export shareable JSON rubric packs",
        "Attach custom focus drills & role prompts",
        "Works with both local AI and BYO cloud"
      ],
      extra: "Create or import packs for Apex, Overwatch, Rocket League, or team scrims right from Settings — zero code required.",
      audio: ["stereo_fft_events", "optional_whisper", "custom_cues"]
    }
  };

  const presetBtns = Array.from(document.querySelectorAll(".preset-btn"));
  const presetDetail = document.getElementById("preset-detail");
  const presetTitle = document.getElementById("preset-detail-title");
  const presetMeta = document.getElementById("preset-detail-meta");
  const presetHud = document.getElementById("preset-detail-hud");
  const presetTracks = document.getElementById("preset-detail-tracks");
  const presetExtra = document.getElementById("preset-detail-extra");
  const presetAudio = document.getElementById("preset-detail-audio");
  const presetClose = document.getElementById("preset-detail-close");
  let activePresetBtn = null;

  const renderList = (el, items) => {
    if (!el) return;
    el.innerHTML = "";
    items.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      el.appendChild(li);
    });
  };

  const closePresetDetail = (returnFocus = false) => {
    presetBtns.forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (presetDetail) presetDetail.hidden = true;
    const prev = activePresetBtn;
    activePresetBtn = null;
    if (returnFocus && prev) prev.focus();
  };

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.preset || "";
      const data = PRESET_DETAILS[key];
      if (!data || !presetDetail) return;

      if (activePresetBtn === btn && !presetDetail.hidden) {
        closePresetDetail(false);
        announce(`Closed ${data.title} preset details.`);
        return;
      }

      presetBtns.forEach((b) => b.setAttribute("aria-expanded", String(b === btn)));
      activePresetBtn = btn;
      if (presetTitle) presetTitle.textContent = data.title;
      if (presetMeta) presetMeta.textContent = data.meta;
      renderList(presetHud, data.hud);
      renderList(presetTracks, data.tracks);
      if (presetExtra) presetExtra.textContent = data.extra;
      renderList(presetAudio, data.audio);
      presetDetail.hidden = false;
      replayEnter(presetDetail);
      announce(`Expanded ${data.title} preset details.`);
    });
  });

  presetClose?.addEventListener("click", () => closePresetDetail(true));

  // --- 4. Accessible Coaching Pillars tabs ---
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const replayEnter = (el) => {
    if (!el || isMotionReduced()) return;
    el.classList.remove("panel-enter");
    void el.offsetWidth;
    el.classList.add("panel-enter");
  };

  const selectTab = (nextTab, focusTab = false) => {
    tabs.forEach((tab) => {
      const active = tab === nextTab;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      const panelId = tab.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) {
        panel.hidden = !active;
        if (active) replayEnter(panel);
      }
    });
    if (focusTab) nextTab.focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      let target = null;
      if (e.key === "ArrowRight") target = tabs[(index + 1) % tabs.length];
      if (e.key === "ArrowLeft") target = tabs[(index - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") target = tabs[0];
      if (e.key === "End") target = tabs[tabs.length - 1];
      if (target) {
        e.preventDefault();
        selectTab(target, true);
      }
    });
  });

  // --- 4. Interactive GPU / VRAM fit estimator ---
  const slider = document.getElementById("vram-slider");
  const vramValue = document.getElementById("vram-value");
  const fitBadge = document.getElementById("fit-badge");
  const fitModel = document.getElementById("fit-model");
  const fitDesc = document.getElementById("fit-desc");
  let lastTier = "";

  const updateGpuFit = (vram) => {
    if (!slider || !vramValue || !fitBadge || !fitModel || !fitDesc) return;
    const min = Number(slider.min || 4);
    const max = Number(slider.max || 24);
    const pct = ((vram - min) / (max - min)) * 100;
    slider.style.setProperty("--slider-pct", `${pct}%`);
    vramValue.textContent = `${vram} GB`;

    let tier = "comfortable";
    let label = "Comfortable";
    let cls = "";
    let model = "Gemma 4 12B QAT (4-bit)";
    let desc = "Crisp tactical coaching, positive reinforcement, and tight timestamp anchoring on 12–16 GB cards (RTX 3080, 4070 Ti, 4080).";

    if (vram <= 6) {
      tier = "light";
      label = "Lightweight";
      cls = "tier-light";
      model = "Qwen3.5 2B / 4B (4-bit)";
      desc = "Fast offline vision coaching on 4–6 GB cards (GTX 1660 Ti, RTX 2060). Great for structural feedback and clear HUD cues.";
    } else if (vram <= 10) {
      tier = "balanced";
      label = "Balanced";
      cls = "tier-balanced";
      model = "Qwen3.5 9B (4-bit)";
      desc = "Strong balance of visual accuracy and speed on 8–10 GB cards (RTX 3060 Ti, 3070, 4060).";
    } else if (vram > 16) {
      tier = "flagship";
      label = "Flagship Local";
      cls = "tier-flagship";
      model = "Gemma 4 27B / Qwen4 MoE";
      desc = "Maximum local reasoning depth and multi-frame detail on 20–24 GB cards (RTX 3090 / 4090) or Strata CPU-offload stacks.";
    }

    fitBadge.className = `fit-badge${cls ? ` ${cls}` : ""}`;
    fitBadge.textContent = label;
    fitModel.textContent = model;
    fitDesc.textContent = desc;

    if (tier !== lastTier && lastTier !== "" && !isMotionReduced()) {
      fitBadge.classList.remove("is-pop");
      void fitBadge.offsetWidth;
      fitBadge.classList.add("is-pop");
      announce(`${vram} GB VRAM: ${label} — ${model}`);
    }
    lastTier = tier;
  };

  if (slider) {
    slider.addEventListener("input", () => updateGpuFit(Number(slider.value)));
    updateGpuFit(Number(slider.value));
  }

  // --- 5. Interactive Evidence Anatomy filter ---
  const filterBtns = Array.from(document.querySelectorAll("[data-claim-filter]"));
  const claimItems = Array.from(document.querySelectorAll("[data-claim-status]"));

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.claimFilter || "all";
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let visible = 0;
      claimItems.forEach((item) => {
        const show = filter === "all" || item.dataset.claimStatus === filter;
        item.hidden = !show;
        if (show) {
          visible += 1;
          replayEnter(item);
        }
      });
      announce(`Showing ${visible} example claim${visible === 1 ? "" : "s"}.`);
    });
  });

  // --- 6. Native <dialog> modals + Safari closedby fallback ---
  const lightboxDialog = document.getElementById("lightbox-dialog");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxCaption = document.getElementById("lightbox-caption");

  document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!lightboxDialog || !lightboxImg) return;
      const src = trigger.dataset.lightboxSrc || "";
      const title = trigger.dataset.lightboxTitle || "Screenshot Preview";
      const caption = trigger.dataset.lightboxCaption || "";
      const innerImg = trigger.querySelector("img");
      lightboxImg.src = src;
      lightboxImg.alt = innerImg?.alt || title;
      if (lightboxTitle) lightboxTitle.textContent = title;
      if (lightboxCaption) lightboxCaption.textContent = caption;
      lightboxDialog.showModal();
    });
  });

  const openChecksumModal = () => {
    if (!checksumDialog) return;
    if (pendingNotice) {
      pendingNotice.hidden = Boolean(cfg && (cfg.releaseBaseUrl || "").trim());
    }
    checksumDialog.showModal();
  };

  document.getElementById("open-checksum-btn")?.addEventListener("click", openChecksumModal);

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!inside) dialog.close();
      });
    });
  }

  // --- 7. Copy SHA-256 verification commands ---
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.dataset.copyTarget;
      const codeEl = targetId ? document.getElementById(targetId) : null;
      if (!codeEl) return;
      const text = codeEl.textContent || "";
      const originalLabel = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied!";
        announce("Verification command copied to clipboard.");
      } catch {
        btn.textContent = "Select & copy";
        announce("Clipboard unavailable. Select the command text to copy.");
      }
      window.setTimeout(() => {
        btn.textContent = originalLabel;
      }, 1800);
    });
  });

  // --- 8. Cursor-following Liquid Glass spotlight on cards (fine pointer only) ---
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      let rect = null;
      const updateRect = () => {
        rect = card.getBoundingClientRect();
      };
      card.addEventListener("pointerenter", updateRect);
      card.addEventListener("pointermove", (e) => {
        if (isMotionReduced()) return;
        if (!rect) updateRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mouse-x", `${x.toFixed(1)}px`);
        card.style.setProperty("--mouse-y", `${y.toFixed(1)}px`);
      });
    });
  }

  // --- 9. Scroll progress fallback when animation-timeline: scroll() is unsupported ---
  const scrollBar = document.querySelector(".scroll-progress");
  if (scrollBar && !CSS.supports("animation-timeline: scroll()")) {
    let ticking = false;
    const syncProgress = () => {
      ticking = false;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const p = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      scrollBar.style.setProperty("--scroll-p", p.toFixed(4));
    };
    window.addEventListener("scroll", () => {
      if (!ticking && !isMotionReduced()) {
        ticking = true;
        requestAnimationFrame(syncProgress);
      }
    }, { passive: true });
    syncProgress();
  }

  // --- 10. Interactive Workflow Reel (or real <video> if demoVideoUrl is set) ---
  const reelCard = document.querySelector(".reel-card");
  const reelVideo = document.getElementById("reel-video");
  const reelFrameBtn = document.getElementById("reel-frame-btn");
  const reelImg = document.getElementById("reel-img");
  const reelLabel = document.getElementById("reel-step-label");
  const reelCapTitle = document.getElementById("reel-caption-title");
  const reelCapText = document.getElementById("reel-caption-text");
  const reelCapBar = document.getElementById("reel-caption-bar");
  const reelStepsWrap = document.getElementById("reel-steps");
  const reelToggle = document.getElementById("reel-toggle");
  const reelStepBtns = Array.from(document.querySelectorAll(".reel-step"));

  const REEL_FRAMES = [
    {
      label: "01 · Drop a clip, trim, and queue offline",
      title: "Drop & Trim",
      text: "Drag in an .mp4 clip, optionally trim it, and launch local analysis in seconds.",
      src: "assets/v3-main.png?v=3.0.2",
      alt: "ClipCoach main drop zone and sequential queue screen"
    },
    {
      label: "02 · Audit frame-anchored claims & HUD pins",
      title: "Evidence & Pins",
      text: "Scrub the timeline, inspect backed vs. unknown claims, and draw telestrator notes.",
      src: "assets/v3-ai-report.png?v=3.0.2",
      alt: "ClipCoach Evidence Viewer with timeline markers and coaching notes"
    },
    {
      label: "03 · Track recurring habits & practice drills",
      title: "Habits & Drills",
      text: "Spot rising or improving habits locally in SQLite with grounded practice plans.",
      src: "assets/v3-history.png?v=3.0.2",
      alt: "ClipCoach history trends and habit focus tracker"
    },
    {
      label: "04 · Compare frames & export 9:16 highlights",
      title: "Compare & Export",
      text: "Compare two clips side by side, benchmark models, or render shareable bundles.",
      src: "assets/v3-compare.png?v=3.0.2",
      alt: "ClipCoach side-by-side frame compare view"
    }
  ];

  let reelIndex = 0;
  let reelUserPaused = false;
  let reelTimer = 0;

  const setReelFrame = (idx) => {
    const frame = REEL_FRAMES[idx % REEL_FRAMES.length];
    if (!frame || !reelImg || !reelFrameBtn) return;
    reelIndex = idx % REEL_FRAMES.length;
    reelImg.src = frame.src;
    reelImg.alt = frame.alt;
    reelFrameBtn.dataset.lightboxSrc = frame.src;
    reelFrameBtn.dataset.lightboxTitle = frame.label;
    reelFrameBtn.dataset.lightboxCaption = frame.text;
    if (reelLabel) reelLabel.textContent = frame.label;
    if (reelCapTitle) reelCapTitle.textContent = frame.title;
    if (reelCapText) reelCapText.textContent = frame.text;
    reelStepBtns.forEach((b, i) => {
      const active = i === reelIndex;
      b.classList.toggle("is-active", active);
      if (active) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    if (reelCard && reelCard.classList.contains("is-playing")) {
      reelCard.classList.remove("is-playing");
      void reelCard.offsetWidth;
      reelCard.classList.add("is-playing");
    }
  };

  const stopReelTimer = () => {
    if (reelTimer) {
      window.clearInterval(reelTimer);
      reelTimer = 0;
    }
    reelCard?.classList.remove("is-playing");
  };

  const syncReelPlayback = () => {
    if (cfg && (cfg.demoVideoUrl || "").trim() && reelVideo) {
      const shouldPlay = !reelUserPaused && !isMotionReduced() && !document.hidden;
      if (shouldPlay) {
        reelVideo.play().catch(() => {});
      } else {
        reelVideo.pause();
      }
      if (reelToggle) reelToggle.textContent = shouldPlay ? "Pause video" : "Play video";
      return;
    }
    const shouldPlay = !reelUserPaused && !isMotionReduced() && !document.hidden;
    if (reelToggle) reelToggle.textContent = shouldPlay ? "Pause reel" : "Play reel";
    if (shouldPlay) {
      reelCard?.classList.add("is-playing");
      if (!reelTimer) {
        reelTimer = window.setInterval(() => {
          setReelFrame(reelIndex + 1);
        }, 4200);
      }
    } else {
      stopReelTimer();
    }
  };

  if (cfg && (cfg.demoVideoUrl || "").trim() && reelVideo) {
    const VIDEO_CHAPTERS = [
      { start: 0.0, end: 3.5, label: "01 · Drop a clip & run local analysis" },
      { start: 3.5, end: 10.0, label: "02 · Frame-anchored evidence & honest unknowns" },
      { start: 10.0, end: 13.2, label: "03 · Track habits & grounded practice drills" },
      { start: 13.2, end: 16.5, label: "04 · Compare sessions & models side by side" }
    ];

    reelCard?.classList.add("is-video-mode");
    reelVideo.src = cfg.demoVideoUrl.trim();
    reelVideo.hidden = false;
    if (reelFrameBtn) reelFrameBtn.hidden = true;
    if (reelCapBar) reelCapBar.hidden = true;
    if (reelStepsWrap) reelStepsWrap.hidden = false;
    const reelBadge = reelCard?.querySelector(".reel-meta .badge");
    if (reelBadge) reelBadge.textContent = "LIVE APP DEMO · 16s LOOP";

    const syncVideoChapters = () => {
      const t = reelVideo.currentTime || 0;
      let activeIdx = 0;
      for (let i = 0; i < VIDEO_CHAPTERS.length; i++) {
        if (t >= VIDEO_CHAPTERS[i].start) activeIdx = i;
      }
      if (reelLabel) reelLabel.textContent = VIDEO_CHAPTERS[activeIdx].label;
      reelStepBtns.forEach((b, i) => {
        const ch = VIDEO_CHAPTERS[i];
        const active = i === activeIdx;
        b.classList.toggle("is-active", active);
        if (active) b.setAttribute("aria-current", "step");
        else b.removeAttribute("aria-current");
        let p = 0;
        if (i < activeIdx) p = 1;
        else if (active && ch) {
          p = Math.min(1, Math.max(0, (t - ch.start) / Math.max(0.1, ch.end - ch.start)));
        }
        const fill = b.querySelector(".reel-step-fill");
        if (fill) fill.style.setProperty("--chapter-p", p.toFixed(3));
      });
    };

    reelStepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.reelStep || 0);
        const ch = VIDEO_CHAPTERS[idx];
        if (!ch) return;
        reelVideo.currentTime = ch.start + 0.05;
        syncVideoChapters();
        if (!reelUserPaused && !isMotionReduced()) {
          reelVideo.play().catch(() => {});
        }
      });
    });

    reelVideo.addEventListener("timeupdate", syncVideoChapters);
    reelVideo.addEventListener("seeked", syncVideoChapters);
    reelVideo.addEventListener("loadedmetadata", syncVideoChapters);
    syncVideoChapters();

    if (reelToggle) {
      reelToggle.hidden = false;
      reelToggle.addEventListener("click", () => {
        reelUserPaused = !reelUserPaused;
        syncReelPlayback();
      });
    }
    reelVideo.addEventListener("play", () => {
      reelUserPaused = false;
      if (reelToggle) reelToggle.textContent = "Pause video";
    });
    reelVideo.addEventListener("pause", () => {
      if (!document.hidden && !isMotionReduced()) {
        reelUserPaused = true;
      }
      if (reelToggle) reelToggle.textContent = "Play video";
    });
    document.addEventListener("visibilitychange", syncReelPlayback);
  } else if (reelCard) {
    reelStepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.reelStep || 0);
        setReelFrame(idx);
        if (reelTimer) {
          stopReelTimer();
          syncReelPlayback();
        }
      });
    });
    reelToggle?.addEventListener("click", () => {
      reelUserPaused = !reelUserPaused;
      syncReelPlayback();
    });
    document.addEventListener("visibilitychange", syncReelPlayback);
  }

  // --- 11. Ambient motion pause/resume control (WCAG 2.2.2) ---
  const motionToggle = document.getElementById("motion-toggle");
  const applyMotion = (reduced) => {
    root.dataset.motion = reduced ? "reduced" : "full";
    if (motionToggle) {
      motionToggle.textContent = reduced ? "Resume motion" : "Pause motion";
    }
    if (window.CLIPCOACH_MESH && typeof window.CLIPCOACH_MESH.setReduced === "function") {
      window.CLIPCOACH_MESH.setReduced(reduced);
    }
    syncReelPlayback();
  };

  let savedMotion = null;
  try {
    savedMotion = sessionStorage.getItem("clipcoach-motion");
  } catch {
    savedMotion = null;
  }

  if (savedMotion === "reduced") {
    applyMotion(true);
  } else if (savedMotion === "full") {
    applyMotion(false);
  } else {
    applyMotion(reducedQuery.matches);
  }

  if (motionToggle) {
    motionToggle.addEventListener("click", () => {
      const isReduced = root.dataset.motion === "reduced";
      applyMotion(!isReduced);
      try {
        sessionStorage.setItem("clipcoach-motion", !isReduced ? "reduced" : "full");
      } catch {
        /* ignore storage restrictions */
      }
      announce(!isReduced ? "Ambient motion paused." : "Ambient motion resumed.");
    });
  }

  // --- 11. Scroll-driven reveal fallback for browsers without view() timelines ---
  const supportsScrollTimeline = CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
  if (!supportsScrollTimeline && !reducedQuery.matches && root.dataset.motion !== "reduced") {
    const revealEls = document.querySelectorAll(".gpu-card, .anatomy-card, .privacy-card, .gallery-card, .price-card");
    if ("IntersectionObserver" in window && revealEls.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => {
        el.classList.add("reveal-ready");
        observer.observe(el);
      });
    }
  }

  // --- 12. Copyright year ---
  const yearEl = document.getElementById("copyright-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
