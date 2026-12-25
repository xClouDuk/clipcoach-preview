/*
 * ClipCoach Interactive Low-Poly Triangle Mesh Background
 * -------------------------------------------------------
 * Zero-dependency HTML5 Canvas 2D engine inspired by Thpace.
 * Renders a living, mouse-reactive triangulated surface with floating
 * glowing particles tuned to ClipCoach's charcoal / pink / lavender / blue
 * Liquid Glass palette. Respects prefers-reduced-motion and the footer
 * Pause/Resume motion control.
 */
(() => {
  "use strict";

  const canvas = document.getElementById("mesh-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  // ClipCoach RGB palette
  const CHARCOAL = [14, 17, 22];      // #0E1116
  const PINK = [242, 126, 178];       // #F27EB2
  const LAVENDER = [163, 158, 205];   // #A39ECD
  const BLUE = [85, 190, 232];        // #55BEE8
  const WHITE = [232, 236, 241];      // #E8ECF1

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function sampleBrandColor(t) {
    // Smooth 3-stop gradient: pink -> lavender -> blue
    const k = clamp(t, 0, 1);
    if (k < 0.5) {
      const u = k * 2;
      return [
        lerp(PINK[0], LAVENDER[0], u),
        lerp(PINK[1], LAVENDER[1], u),
        lerp(PINK[2], LAVENDER[2], u)
      ];
    }
    const u = (k - 0.5) * 2;
    return [
      lerp(LAVENDER[0], BLUE[0], u),
      lerp(LAVENDER[1], BLUE[1], u),
      lerp(LAVENDER[2], BLUE[2], u)
    ];
  }

  // State
  let width = 0;
  let height = 0;
  let dpr = 1;
  let cellSize = 104;
  let cols = 0;
  let rows = 0;
  let vertices = [];
  let triangles = [];
  let particles = [];
  let ripples = [];

  // Pointer tracking (smoothed for silky response)
  const pointer = {
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    active: false,
    strength: 0
  };

  let reduced =
    document.documentElement.dataset.motion === "reduced" ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;
  let resizeTimer = 0;

  function buildMesh() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cellSize = width < 640 ? 82 : width < 1100 ? 96 : 110;
    const bleed = cellSize * 1.4;
    cols = Math.ceil((width + bleed * 2) / cellSize) + 1;
    rows = Math.ceil((height + bleed * 2) / cellSize) + 1;

    vertices = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isEdge = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
        const jx = isEdge ? 0 : (Math.random() - 0.5) * cellSize * 0.56;
        const jy = isEdge ? 0 : (Math.random() - 0.5) * cellSize * 0.56;
        const bx = -bleed + c * cellSize + jx;
        const by = -bleed + r * cellSize + jy;
        vertices.push({
          bx,
          by,
          x: bx,
          y: by,
          z: 0,
          ox: 0,
          oy: 0,
          oz: 0,
          phaseX: Math.random() * Math.PI * 2,
          phaseY: Math.random() * Math.PI * 2,
          phaseZ: Math.random() * Math.PI * 2,
          speed: 0.45 + Math.random() * 0.55,
          ampX: 8 + Math.random() * 14,
          ampY: 8 + Math.random() * 14,
          ampZ: 14 + Math.random() * 24
        });
      }
    }

    triangles = [];
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const i0 = r * cols + c;
        const i1 = i0 + 1;
        const i2 = i0 + cols;
        const i3 = i2 + 1;
        // Alternate diagonal orientation for a richer low-poly crystal feel
        const flip = (r + c) % 2 === 0;
        if (flip) {
          triangles.push([i0, i1, i3]);
          triangles.push([i0, i3, i2]);
        } else {
          triangles.push([i0, i1, i2]);
          triangles.push([i1, i3, i2]);
        }
      }
    }

    // Floating ambient particles
    const count = width < 640 ? 28 : 54;
    particles = [];
    const palette = [PINK, BLUE, LAVENDER, WHITE];
    for (let i = 0; i < count; i++) {
      const col = palette[i % palette.length];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.0 + Math.random() * 2.1,
        vx: (Math.random() - 0.35) * 14,
        vy: -(8 + Math.random() * 18),
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 1.1 + Math.random() * 1.6,
        alpha: 0.25 + Math.random() * 0.45,
        color: col
      });
    }

    if (!pointer.active) {
      pointer.x = pointer.tx = width * 0.62;
      pointer.y = pointer.ty = height * 0.38;
    }
  }

  function step(dt) {
    elapsed += dt;

    // Smooth pointer follow & active fade
    const targetStrength = pointer.active ? 1 : 0;
    pointer.strength = lerp(pointer.strength, targetStrength, clamp(dt * 4.5, 0, 1));
    pointer.x = lerp(pointer.x, pointer.tx, clamp(dt * 7.5, 0, 1));
    pointer.y = lerp(pointer.y, pointer.ty, clamp(dt * 7.5, 0, 1));

    // Update click ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].age += dt;
      if (ripples[i].age > ripples[i].life) {
        ripples.splice(i, 1);
      }
    }

    const influenceR = width < 640 ? 190 : 280;
    const influenceR2 = influenceR * influenceR;

    // Update vertices
    for (let i = 0; i < vertices.length; i++) {
      const v = vertices[i];
      const wx = Math.sin(elapsed * v.speed + v.phaseX) * v.ampX;
      const wy = Math.cos(elapsed * v.speed * 0.88 + v.phaseY) * v.ampY;
      const wz = Math.sin(elapsed * v.speed * 0.72 + v.phaseZ) * v.ampZ;

      let targetOX = 0;
      let targetOY = 0;
      let targetOZ = 0;

      if (pointer.strength > 0.01) {
        const dx = v.bx - pointer.x;
        const dy = v.by - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < influenceR2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const falloff = 1 - d / influenceR;
          const smooth = falloff * falloff * pointer.strength;
          const push = smooth * 20;
          targetOX += (dx / d) * push;
          targetOY += (dy / d) * push;
          targetOZ += smooth * 64;
        }
      }

      // Click ripple wave
      for (let r = 0; r < ripples.length; r++) {
        const rp = ripples[r];
        const dx = v.bx - rp.x;
        const dy = v.by - rp.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        const front = rp.age * 360;
        const distFromFront = Math.abs(d - front);
        if (distFromFront < 110) {
          const env = (1 - rp.age / rp.life) * (1 - distFromFront / 110);
          targetOZ += Math.sin((distFromFront / 110) * Math.PI) * env * 58;
        }
      }

      const damp = clamp(dt * 6.5, 0, 1);
      v.ox = lerp(v.ox, targetOX, damp);
      v.oy = lerp(v.oy, targetOY, damp);
      v.oz = lerp(v.oz, targetOZ, damp);

      v.x = v.bx + wx + v.ox;
      v.y = v.by + wy + v.oy;
      v.z = wz + v.oz;
    }

    // Update floating particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (pointer.strength > 0.05) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 180 * 180 && d2 > 1) {
          const d = Math.sqrt(d2);
          const f = (1 - d / 180) * 26 * dt * pointer.strength;
          p.x += (dx / d) * f;
          p.y += (dy / d) * f;
        }
      }

      if (p.y < -12) {
        p.y = height + 12;
        p.x = Math.random() * width;
      }
      if (p.x < -12) p.x = width + 12;
      if (p.x > width + 12) p.x = -12;
    }
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    // Subtle drifting ambient light + live cursor light
    const ambX = width * (0.5 + 0.34 * Math.sin(elapsed * 0.24));
    const ambY = height * (0.36 + 0.22 * Math.cos(elapsed * 0.19));
    const lightX = lerp(ambX, pointer.x, pointer.strength * 0.85);
    const lightY = lerp(ambY, pointer.y, pointer.strength * 0.85);
    const lightZ = 190;

    ctx.lineJoin = "round";
    ctx.lineWidth = 0.75;

    const invW = 1 / Math.max(1, width);
    const invH = 1 / Math.max(1, height);

    for (let i = 0; i < triangles.length; i++) {
      const tri = triangles[i];
      const a = vertices[tri[0]];
      const b = vertices[tri[1]];
      const c = vertices[tri[2]];

      // Triangle centroid
      const cx = (a.x + b.x + c.x) / 3;
      const cy = (a.y + b.y + c.y) / 3;
      const cz = (a.z + b.z + c.z) / 3;

      // Cross-product normal for 3D facet lighting
      const ux = b.x - a.x;
      const uy = b.y - a.y;
      const uz = b.z - a.z;
      const vx = c.x - a.x;
      const vy = c.y - a.y;
      const vz = c.z - a.z;

      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      if (nz < 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }
      const nLen = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= nLen;
      ny /= nLen;
      nz /= nLen;

      // Light vector from centroid to light
      const lx = lightX - cx;
      const ly = lightY - cy;
      const lz = lightZ - cz;
      const lDist = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1;
      const dot = Math.max(0, (nx * lx + ny * ly + nz * lz) / lDist);

      // Proximity falloff so cursor lights up nearby facets warmly
      const maxRange = Math.max(width, height) * 0.62;
      const att = clamp(1 - lDist / maxRange, 0, 1);
      const spec = Math.pow(dot, 3.2) * att;
      const lit = dot * 0.55 + spec * 0.85;

      // Diagonal ClipCoach color field: pink (top-left) -> lavender -> blue (bottom-right)
      const gradT = clamp(cx * invW * 0.62 + cy * invH * 0.38 + Math.sin(elapsed * 0.22) * 0.08, 0, 1);
      const brand = sampleBrandColor(gradT);

      // Blend charcoal base with subtle brand tint + crisp lit facet highlight
      const tintAmt = 0.08 + lit * 0.20 + att * pointer.strength * 0.08;
      const sheen = spec * (0.20 + pointer.strength * 0.14);

      const r = Math.min(255, Math.round(lerp(CHARCOAL[0], brand[0], tintAmt) + sheen * brand[0] * 0.55));
      const g = Math.min(255, Math.round(lerp(CHARCOAL[1], brand[1], tintAmt) + sheen * brand[1] * 0.55));
      const bl = Math.min(255, Math.round(lerp(CHARCOAL[2], brand[2], tintAmt) + sheen * brand[2] * 0.55));

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.closePath();

      ctx.fillStyle = `rgb(${r},${g},${bl})`;
      ctx.fill();

      // Crisp iridescent wireframe edge catches cursor light
      const edgeAlpha = 0.07 + att * 0.18 + spec * 0.18;
      ctx.strokeStyle = `rgba(${Math.round(brand[0])},${Math.round(brand[1])},${Math.round(brand[2])},${edgeAlpha.toFixed(3)})`;
      ctx.stroke();
    }

    // Soft glowing cursor halo directly on mesh
    if (pointer.strength > 0.02) {
      const gradT = clamp(pointer.x * invW * 0.65 + pointer.y * invH * 0.35, 0, 1);
      const col = sampleBrandColor(gradT);
      const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 260);
      g.addColorStop(0, `rgba(${Math.round(col[0])},${Math.round(col[1])},${Math.round(col[2])},${(0.14 * pointer.strength).toFixed(3)})`);
      g.addColorStop(1, "rgba(14,17,22,0)");
      ctx.fillStyle = g;
      ctx.fillRect(pointer.x - 260, pointer.y - 260, 520, 520);
    }

    // Floating twinkling particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const twinkle = 0.65 + 0.35 * Math.sin(elapsed * p.twinkleSpeed + p.twinklePhase);
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const near = pointer.strength * clamp(1 - Math.sqrt(dx * dx + dy * dy) / 240, 0, 1);
      const a = clamp(p.alpha * twinkle + near * 0.38, 0.1, 0.95);
      const radius = p.r + near * 1.1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color[0]},${p.color[1]},${p.color[2]},${a.toFixed(3)})`;
      ctx.fill();
    }
  }

  function loop(ts) {
    if (reduced || document.hidden) {
      rafId = 0;
      return;
    }
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTime) / 1000));
    lastTime = ts;
    step(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (reduced || document.hidden || rafId) return;
    lastTime = 0;
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  // Pointer listeners (canvas stays pointer-events: none)
  window.addEventListener("pointermove", (e) => {
    if (reduced) return;
    pointer.tx = e.clientX;
    pointer.ty = e.clientY;
    pointer.active = true;
  }, { passive: true });

  window.addEventListener("pointerdown", (e) => {
    if (reduced) return;
    ripples.push({ x: e.clientX, y: e.clientY, age: 0, life: 1.4 });
    if (ripples.length > 4) ripples.shift();
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      buildMesh();
      if (reduced) {
        step(0.016);
        render();
      }
    }, 120);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else if (!reduced) {
      start();
    }
  });

  // Public hook so app.js motion toggle freezes/resumes cleanly
  window.CLIPCOACH_MESH = {
    setReduced(isReduced) {
      reduced = Boolean(isReduced);
      if (reduced) {
        stop();
        pointer.active = false;
        pointer.strength = 0;
        render();
      } else {
        start();
      }
    }
  };

  buildMesh();
  step(0.016);
  render();
  if (!reduced) start();
})();
