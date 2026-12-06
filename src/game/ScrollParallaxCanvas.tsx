import { useEffect, useRef } from 'react';
import type { SceneryTheme } from '../data/portfolio';
import { evaluateDayCycle, lerpColor } from './dayCycle';
import { buildSpriteAtlas, type SpriteAtlas } from './pixelSprites';

interface ScrollParallaxCanvasProps {
  scenery: SceneryTheme;
  dayCycle: number;
  scrollProgress: number;
  lanternCursor: boolean;
}

// Deterministic integer hash so window lights NEVER flicker while scrolling
function detHash(a: number, b: number, c: number): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return (h ^ (h >> 16)) >>> 0;
}

export function ScrollParallaxCanvas({
  scenery,
  dayCycle,
  scrollProgress,
  lanternCursor,
}: ScrollParallaxCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const atlasRef = useRef<{ day: SpriteAtlas; night: SpriteAtlas } | null>(null);

  const stateRef = useRef({
    scenery,
    dayCycle,
    smoothCycle: dayCycle,
    scrollProgress,
    smoothScroll: scrollProgress,
    velocity: 0,
    lanternCursor,
    mouseX: -999,
    mouseY: -999,
    pointerInside: false,
  });

  useEffect(() => {
    stateRef.current.scenery = scenery;
    stateRef.current.dayCycle = dayCycle;
    stateRef.current.scrollProgress = scrollProgress;
    stateRef.current.lanternCursor = lanternCursor;
  }, [scenery, dayCycle, scrollProgress, lanternCursor]);

  useEffect(() => {
    atlasRef.current = {
      day: buildSpriteAtlas(false),
      night: buildSpriteAtlas(true),
    };

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!maskRef.current) maskRef.current = document.createElement('canvas');
    const maskCanvas = maskRef.current;
    const maskCtx = maskCanvas.getContext('2d')!;

    const onPointerMove = (e: PointerEvent) => {
      stateRef.current.mouseX = e.clientX;
      stateRef.current.mouseY = e.clientY;
      stateRef.current.pointerInside = true;
    };
    const onPointerLeave = () => {
      stateRef.current.pointerInside = false;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const zoom = w < 640 ? 2 : 2.5;
      canvas.width = Math.max(260, Math.floor(w / zoom));
      canvas.height = Math.max(200, Math.floor(h / zoom));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.imageSmoothingEnabled = false;

      maskCanvas.width = canvas.width;
      maskCanvas.height = canvas.height;
      maskCtx.imageSmoothingEnabled = false;
    };

    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let lastTs = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const st = stateRef.current;
      const prevSmooth = st.smoothScroll;
      st.smoothScroll += (st.scrollProgress - st.smoothScroll) * Math.min(1, dt * 10);
      st.smoothCycle += (st.dayCycle - st.smoothCycle) * Math.min(1, dt * 7);
      st.velocity = Math.abs(st.smoothScroll - prevSmooth) / Math.max(0.001, dt);

      const atlasPack = atlasRef.current;
      if (!atlasPack) {
        raf = requestAnimationFrame(draw);
        return;
      }

      const activeScenery = st.scenery;
      const cycle = evaluateDayCycle(st.smoothCycle, activeScenery);
      const atlas = cycle.isOwlForm ? atlasPack.night : atlasPack.day;

      const w = canvas.width;
      const h = canvas.height;
      const worldX = st.smoothScroll * 1350;

      // 1. Stepped 8-Bit Sky Bands
      const bandH = Math.ceil(h * 0.22);
      for (let i = 0; i < cycle.sky.length; i++) {
        ctx.fillStyle = cycle.sky[i];
        ctx.fillRect(0, i * bandH, w, bandH + 2);
      }

      // Soft Clouds
      if (cycle.sunAlpha > 0.04) {
        ctx.save();
        ctx.globalAlpha = cycle.sunAlpha * 0.9;
        for (let c = 0; c < 6; c++) {
          const cx =
            (((c * 145 - Math.round(worldX * 0.1 + now * 0.006)) % (w + 72)) + w + 72) %
              (w + 72) -
            46;
          const cy = 20 + (c % 3) * 15;
          ctx.fillStyle = st.smoothCycle > 0.34 ? '#ffd9be' : '#ffffff';
          ctx.fillRect(cx, cy, 34, 7);
          ctx.fillRect(cx + 7, cy - 4, 18, 4);
        }
        ctx.restore();
      }

      // Sinking 8-bit Sun
      if (cycle.sunAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = cycle.sunAlpha;
        const sx = Math.round(w * cycle.sunXFrac);
        const sy = Math.round(h * cycle.sunYFrac);
        ctx.fillStyle = cycle.sunColor;
        ctx.fillRect(sx, sy, 20, 20);
        ctx.fillStyle = '#fff5b8';
        ctx.fillRect(sx + 4, sy + 4, 12, 12);
        ctx.restore();
      }

      // Rising Stars & Moon
      if (cycle.starsAlpha > 0.02) {
        ctx.save();
        for (let s = 0; s < 32; s++) {
          const sx = ((s * 73 - Math.round(worldX * 0.03)) % w + w) % w;
          const sy = (s * 23) % Math.floor(h * 0.56);
          if (Math.sin(now / 420 + s) > -0.3) {
            ctx.globalAlpha = cycle.starsAlpha * (s % 2 === 0 ? 1 : 0.65);
            ctx.fillStyle = s % 3 === 0 ? '#ffd166' : '#f7eed3';
            ctx.fillRect(sx, sy, 2, 2);
          }
        }
        ctx.restore();
      }

      if (cycle.moonAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = cycle.moonAlpha;
        const mx = Math.round(w * 0.78);
        const my = Math.round(h * (0.28 - cycle.moonAlpha * 0.14));
        ctx.fillStyle = '#ffe58f';
        ctx.fillRect(mx, my, 18, 18);
        ctx.fillStyle = cycle.sky[0];
        ctx.fillRect(mx + 6, my, 12, 12);
        ctx.restore();
      }

      // 2. THEME-SPECIFIC LAYERED SCENERIES WITH ANIMATED PEOPLE
      const groundTop = h - 38;

      if (activeScenery === 'cityscape') {
        drawCityScape(ctx, w, h, groundTop, worldX, now, cycle, atlas);
      } else if (activeScenery === 'paddy') {
        drawRicePaddies(ctx, w, h, groundTop, worldX, now, cycle, atlas);
      } else if (activeScenery === 'mall') {
        drawMultistoryMall(ctx, w, h, groundTop, worldX, now, cycle);
      } else {
        drawMonsterAttack(ctx, w, h, groundTop, worldX, now, cycle);
      }

      // 3. Street Lamps along foreground avenue
      for (let lx = 64; lx < 1500; lx += 170) {
        const screenLx = lx - Math.round(worldX * 0.85);
        if (screenLx > -40 && screenLx < w + 40) {
          ctx.drawImage(cycle.isOwlForm ? atlas.lampNight : atlas.lampDay, screenLx, groundTop - 28);
        }
      }

      // 4. Hero Avatar & Silent Morphing Companion
      const runnerX = Math.round(w * 0.14);
      const jumpArc = Math.min(10, st.velocity * 14);
      const isMoving = st.velocity > 0.015;
      const stepFrame = isMoving && Math.floor(now / 140) % 2 === 1;
      const spriteIdx = stepFrame ? atlas.playerWalk[3] : atlas.playerIdle[3];
      const runnerY = Math.round(groundTop - 26 - jumpArc);
      ctx.drawImage(spriteIdx, runnerX, runnerY);

      if (!cycle.isOwlForm) {
        const catBob = isMoving ? (Math.floor(now / 140) % 2) * 2 : Math.round(Math.sin(now / 380));
        ctx.drawImage(atlas.cat[Math.floor(now / 200) % 2], runnerX - 20, groundTop - 17 - catBob);
      } else {
        const liftT = Math.min(1, (st.smoothCycle - 0.6) / 0.12);
        const owlX = Math.round(runnerX - 20 + liftT * 46 + Math.sin(now / 520) * 5);
        const owlY = Math.round(
          groundTop - 17 - liftT * 24 + Math.cos(now / 420) * 3 - jumpArc * 0.6
        );
        ctx.drawImage(atlas.owl[Math.floor(now / 260) % 2], owlX, owlY);
      }

      if (cycle.morphProgress > 0.05) {
        const cx = runnerX + 4;
        const cy = runnerY + 4;
        const r = Math.round((1 - cycle.morphProgress) * 18 + 6);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + now / 180;
          ctx.fillStyle = k % 2 === 0 ? '#ffd166' : '#6aa4e8';
          ctx.fillRect(
            Math.round(cx + Math.cos(ang) * r),
            Math.round(cy + Math.sin(ang) * r),
            3,
            3
          );
        }
      }

      // 5. Gradual Night Mask & Cursor Light
      if (cycle.darknessAlpha > 0.02 || st.lanternCursor) {
        const effectiveAlpha = st.lanternCursor
          ? Math.max(0.32, cycle.darknessAlpha * 0.78)
          : cycle.darknessAlpha * 0.75;
        maskCtx.globalCompositeOperation = 'source-over';
        maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        maskCtx.fillStyle = `rgba(7, 5, 18, ${effectiveAlpha.toFixed(3)})`;
        maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

        const carve = (lx: number, ly: number, r: number) => {
          maskCtx.globalCompositeOperation = 'destination-out';
          maskCtx.fillStyle = 'rgba(0,0,0,0.45)';
          maskCtx.beginPath();
          maskCtx.arc(lx, ly, r, 0, Math.PI * 2);
          maskCtx.fill();
          maskCtx.fillStyle = 'rgba(0,0,0,1)';
          maskCtx.beginPath();
          maskCtx.arc(lx, ly, Math.round(r * 0.58), 0, Math.PI * 2);
          maskCtx.fill();
        };

        carve(runnerX + 16, runnerY + 14, 74);
        if (st.pointerInside) {
          const zoom = window.innerWidth < 640 ? 2 : 2.5;
          carve(st.mouseX / zoom, st.mouseY / zoom, 92);
        }
        ctx.drawImage(maskCanvas, 0, 0);
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none"
    />
  );
}

/* ============================================================================
   SHARED COMPACT 8-BIT PERSON HELPER
   ============================================================================ */
function drawPixelPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shirt: string,
  hair: string,
  now: number,
  seed: number,
  options?: { dir?: 1 | -1; hat?: string; bag?: string; running?: boolean }
) {
  const px = Math.round(x);
  const py = Math.round(y);
  const pace = options?.running ? 130 : 240;
  const stride = Math.floor(now / pace + seed) % 2;
  const dir = options?.dir ?? 1;

  // Legs
  ctx.fillStyle = '#25314d';
  ctx.fillRect(px + (stride ? 1 : 2), py + 11, 2, 5);
  ctx.fillRect(px + (stride ? 5 : 4), py + 11, 2, stride ? 4 : 5);
  // Torso
  ctx.fillStyle = shirt;
  ctx.fillRect(px + 1, py + 5, 6, 6);
  // Head
  ctx.fillStyle = '#f2c79d';
  ctx.fillRect(px + 2, py + 1, 4, 4);
  // Hair or Straw Hat
  if (options?.hat) {
    ctx.fillStyle = options.hat;
    ctx.fillRect(px - 1, py + 1, 10, 2);
    ctx.fillRect(px + 1, py - 1, 6, 2);
  } else {
    ctx.fillStyle = hair;
    ctx.fillRect(px + 2, py, 4, 2);
  }
  // Shopping Bag if carried
  if (options?.bag) {
    ctx.fillStyle = options.bag;
    ctx.fillRect(px + (dir > 0 ? 7 : -2), py + 8, 3, 4);
  }
}

/* ============================================================================
   1. CITYSCAPE: Haze Towers, Flicker-Free Windows, Train, Cars & Pedestrians
   ============================================================================ */
function drawCityScape(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundTop: number,
  worldX: number,
  now: number,
  cycle: ReturnType<typeof evaluateDayCycle>,
  atlas: SpriteAtlas
) {
  // Layer 1: Distant atmospheric skyline silhouette blended into horizon
  const hazeColor = lerpColor(cycle.sky[3], cycle.farShadow, 0.35);
  const shiftHaze = Math.round(worldX * 0.08);
  const farWidths = [42, 54, 36, 48, 60];
  let hxCursor = -(shiftHaze % 240) - 60;
  for (let i = 0; hxCursor < w + 80; i++) {
    const fw = farWidths[i % farWidths.length];
    const fh = 80 + ((i * 29) % 55);
    ctx.fillStyle = hazeColor;
    ctx.fillRect(hxCursor, groundTop - fh, fw, fh);
    hxCursor += fw + 6;
  }

  // Layer 2: Detailed Midground Skyscrapers (fixed world building IDs -> ZERO flicker!)
  const bWidth = 52;
  const shiftMid = Math.round(worldX * 0.22);
  const firstId = Math.floor(shiftMid / bWidth) - 1;
  const count = Math.ceil(w / bWidth) + 3;
  const heights = [76, 114, 62, 98, 126, 70, 92, 106];

  for (let k = 0; k < count; k++) {
    const bId = firstId + k;
    const bx = bId * bWidth - shiftMid;
    const hIdx = ((bId % heights.length) + heights.length) % heights.length;
    const bh = heights[hIdx];
    const by = groundTop - bh;

    ctx.fillStyle = cycle.farTone;
    ctx.fillRect(bx + 2, by, bWidth - 4, bh);
    ctx.fillStyle = cycle.farShadow;
    ctx.fillRect(bx + bWidth - 14, by, 10, bh);
    // Roof cornice & detail
    ctx.fillRect(bx + 4, by - 4, bWidth - 8, 4);
    if (detHash(bId, 9, 1) % 2 === 0) {
      ctx.fillRect(bx + 22, by - 14, 3, 10);
      if (cycle.phase > 0.45 && Math.floor(now / 600 + bId) % 2 === 0) {
        ctx.fillStyle = '#ff594f';
        ctx.fillRect(bx + 22, by - 16, 3, 2);
      }
    }

    // Consistent deterministic windows locked to (bId, row, col)
    for (let r = 0; r < Math.floor((bh - 22) / 9); r++) {
      for (let c = 0; c < 4; c++) {
        const wx = bx + 6 + c * 8;
        const wy = by + 8 + r * 9;
        const seedVal = detHash(bId, c, r) % 7;
        const lit = cycle.phase > 0.35 ? seedVal <= 4 : seedVal === 0;
        ctx.fillStyle = lit
          ? lerpColor('#d4ebfc', '#ffd470', Math.min(1, Math.max(0, (cycle.phase - 0.25) * 1.6)))
          : cycle.farShadow;
        ctx.fillRect(wx, wy, 4, 5);
      }
    }
  }

  // Layer 3: Elevated Viaduct & Express Train
  const railY = groundTop - 36;
  ctx.fillStyle = cycle.farShadow;
  ctx.fillRect(0, railY, w, 5);
  const trainX = ((now * 0.048 - worldX * 0.35) % (w + 180) + w + 180) % (w + 180) - 120;
  ctx.fillStyle = '#eef2f7';
  ctx.fillRect(Math.round(trainX), railY - 11, 100, 10);
  ctx.fillStyle = '#c84b31';
  ctx.fillRect(Math.round(trainX), railY - 5, 100, 3);
  for (let wk = 6; wk < 92; wk += 14) {
    ctx.fillStyle = cycle.phase > 0.45 ? '#ffe38a' : '#4a7cb5';
    ctx.fillRect(Math.round(trainX) + wk, railY - 9, 8, 3);
  }

  // City park trees behind sidewalk
  const treeShift = Math.round(worldX * 0.58) % 140;
  for (let tx = -140; tx < w + 140; tx += 140) {
    ctx.drawImage(atlas.tree, tx - treeShift + 45, groundTop - 26);
  }

  // Sidewalk + Road
  ctx.fillStyle = cycle.isOwlForm ? '#1a1b2b' : '#525b6b';
  ctx.fillRect(0, groundTop, w, h - groundTop);
  ctx.fillStyle = cycle.isOwlForm ? '#2d3147' : '#8d97ab';
  ctx.fillRect(0, groundTop, w, 7);
  ctx.fillStyle = '#e6c86e';
  const stripeShift = Math.round(worldX * 0.85) % 48;
  for (let dx = -48; dx < w + 48; dx += 48) {
    ctx.fillRect(dx - stripeShift, groundTop + 20, 22, 3);
  }

  // Cruising Pixel Car on the avenue
  const carX = ((w + 80 - ((now * 0.065 + worldX * 0.5) % (w + 160))));
  ctx.fillStyle = '#3465a4';
  ctx.fillRect(Math.round(carX), groundTop + 10, 26, 9);
  ctx.fillRect(Math.round(carX) + 5, groundTop + 5, 14, 5);
  ctx.fillStyle = '#19141d';
  ctx.fillRect(Math.round(carX) + 4, groundTop + 18, 5, 4);
  ctx.fillRect(Math.round(carX) + 17, groundTop + 18, 5, 4);

  // Walking Pixel Commuters on sidewalk
  const shirts = ['#d95f43', '#4984c4', '#e0a224', '#399660', '#a060b8'];
  const hairs = ['#19141d', '#543524', '#2d2336'];
  for (let p = 0; p < 6; p++) {
    const dir = p % 2 === 0 ? 1 : -1;
    const basePx = (p * 115 + (dir * now * 0.014) - worldX * 0.82) % (w + 80);
    const drawPx = ((basePx + w + 80) % (w + 80)) - 40;
    drawPixelPerson(ctx, drawPx, groundTop - 15, shirts[p % shirts.length], hairs[p % hairs.length], now, p * 3, {
      dir,
      bag: p % 3 === 0 ? '#b88346' : undefined,
    });
  }
}

/* ============================================================================
   2. RICE PADDY FIELDS: Mist Peaks, Pagoda, Water Reflections, Farmers & Birds
   ============================================================================ */
function drawRicePaddies(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundTop: number,
  worldX: number,
  now: number,
  cycle: ReturnType<typeof evaluateDayCycle>,
  atlas: SpriteAtlas
) {
  // Distant haze mountain peaks + Pagoda silhouette
  const farHaze = lerpColor(cycle.sky[3], cycle.farTone, 0.55);
  const farShift = Math.round(worldX * 0.14);
  for (let hx = -90; hx < w + 90; hx += 84) {
    const px = hx - (farShift % 84);
    ctx.fillStyle = farHaze;
    ctx.fillRect(px, groundTop - 64, 92, 66);
    ctx.fillRect(px + 20, groundTop - 82, 50, 20);
  }
  const pagodaX = ((180 - Math.round(worldX * 0.18)) % (w + 140) + w + 140) % (w + 140) - 50;
  ctx.fillStyle = cycle.farShadow;
  ctx.fillRect(pagodaX, groundTop - 102, 22, 40);
  ctx.fillRect(pagodaX - 6, groundTop - 92, 34, 4);
  ctx.fillRect(pagodaX - 4, groundTop - 104, 30, 4);
  ctx.fillRect(pagodaX + 9, groundTop - 114, 4, 10);

  // Soft horizon valley mist
  ctx.fillStyle = cycle.isOwlForm ? 'rgba(130, 160, 210, 0.12)' : 'rgba(255, 250, 230, 0.25)';
  ctx.fillRect(0, groundTop - 52, w, 12);

  // Flooded Terraced Paddy Pools reflecting the sky!
  const waterColor = lerpColor(cycle.sky[2], cycle.sky[3], 0.45);
  const earthColor = cycle.isOwlForm ? '#203025' : '#4a8540';
  for (let tier = 0; tier < 3; tier++) {
    const ty = groundTop - 44 + tier * 15;
    ctx.fillStyle = waterColor;
    ctx.fillRect(0, ty, w, 11);
    ctx.fillStyle = cycle.sunAlpha > 0.2 ? '#fff2bd' : '#85aee0';
    const rShift = Math.round(worldX * (0.25 + tier * 0.11) + now * 0.015) % 46;
    for (let sx = -46; sx < w + 46; sx += 46) {
      ctx.fillRect(sx - rShift, ty + 4, 15, 2);
    }
    ctx.fillStyle = earthColor;
    ctx.fillRect(0, ty + 11, w, 5);
  }

  // Rustic wooden cottage + windmill on mid dike
  const millX = ((270 - Math.round(worldX * 0.42)) % (w + 160) + w + 160) % (w + 160) - 40;
  const millY = groundTop - 48;
  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(millX - 2, millY, 4, 48);
  const angle = now / 450;
  for (let b = 0; b < 4; b++) {
    const a = angle + (b * Math.PI) / 2;
    ctx.fillStyle = '#f2dec0';
    ctx.fillRect(Math.round(millX + Math.cos(a) * 8) - 2, Math.round(millY + Math.sin(a) * 8) - 2, 5, 5);
    ctx.fillRect(Math.round(millX + Math.cos(a) * 14) - 2, Math.round(millY + Math.sin(a) * 14) - 2, 4, 4);
  }

  // Bamboo clumps along mid bank
  const treeShift = Math.round(worldX * 0.55) % 150;
  for (let tx = -150; tx < w + 150; tx += 150) {
    ctx.drawImage(atlas.tree, tx - treeShift + 70, groundTop - 28);
  }

  // Wading Farmers with Conical Straw Hats in the paddy terraces + Walking Villagers
  for (let f = 0; f < 3; f++) {
    const fx = (((f * 165 - Math.round(worldX * 0.48)) % (w + 100)) + w + 100) % (w + 100) - 30;
    drawPixelPerson(ctx, fx, groundTop - 32, '#4f7a9e', '#261e1a', now, f * 5, {
      hat: '#e6c373',
    });
  }
  for (let v = 0; v < 3; v++) {
    const vx = (((v * 185 + now * 0.012 - worldX * 0.82) % (w + 90)) + w + 90) % (w + 90) - 30;
    drawPixelPerson(ctx, vx, groundTop - 15, '#c86446', '#1f1726', now, v * 2, {
      hat: '#e8cb84',
    });
  }

  // Gliding White Birds (Day) or Fireflies (Night)
  if (!cycle.isOwlForm) {
    for (let b = 0; b < 3; b++) {
      const bx = (((now * 0.028 + b * 110 - worldX * 0.1) % (w + 60)) + w + 60) % (w + 60) - 20;
      const by = 48 + b * 14 + Math.round(Math.sin(now / 260 + b) * 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(bx), by, 5, 2);
      ctx.fillRect(Math.round(bx) + 2, by - (Math.floor(now / 220 + b) % 2 ? 2 : -1), 3, 2);
    }
  } else {
    for (let ff = 0; ff < 14; ff++) {
      const fx = ((ff * 67 + Math.sin(now / 700 + ff) * 16) % w);
      const fy = groundTop - 10 - ((ff * 19 + Math.cos(now / 600 + ff) * 10) % 45);
      if (Math.sin(now / 300 + ff) > 0) {
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
      }
    }
  }

  // Foreground Wooden Boardwalk & Rice Stalks
  ctx.fillStyle = cycle.isOwlForm ? '#281d18' : '#7a502c';
  ctx.fillRect(0, groundTop, w, h - groundTop);
  ctx.fillStyle = cycle.isOwlForm ? '#3a2922' : '#a36e3e';
  ctx.fillRect(0, groundTop, w, 6);

  const stalkShift = Math.round(worldX * 0.85) % 18;
  const sway = Math.round(Math.sin(now / 380) * 1.5);
  for (let rx = -18; rx < w + 18; rx += 18) {
    const px = rx - stalkShift;
    ctx.fillStyle = cycle.isOwlForm ? '#2f5e42' : '#72b846';
    ctx.fillRect(px, groundTop - 8, 2, 8);
    ctx.fillStyle = cycle.isOwlForm ? '#508256' : '#e6ca5c';
    ctx.fillRect(px + sway, groundTop - 11, 3, 4);
  }
}

/* ============================================================================
   3. MULTISTORY MALL: Exterior 3-Story Glass & Sandstone Mall Towers + Plaza
   ============================================================================ */
function drawMultistoryMall(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundTop: number,
  worldX: number,
  now: number,
  cycle: ReturnType<typeof evaluateDayCycle>
) {
  // Distant haze backdrop so sky & stars breathe behind the Mall Towers
  const farHaze = lerpColor(cycle.sky[3], cycle.farShadow, 0.3);
  const shiftFar = Math.round(worldX * 0.1);
  for (let fx = -60; fx < w + 60; fx += 56) {
    ctx.fillStyle = farHaze;
    ctx.fillRect(fx - (shiftFar % 56), groundTop - 72, 48, 72);
  }

  // Spaced Exterior 3-Story Shopping Mall Complexes along a Grand Open Piazza
  const blockSpacing = 220;
  const shiftMid = Math.round(worldX * 0.36);
  const startBlock = Math.floor(shiftMid / blockSpacing) - 1;
  const blocksVisible = Math.ceil(w / blockSpacing) + 3;
  const signColors = ['#ec5432', '#3465a4', '#2d7a47', '#d99b26'];

  for (let i = 0; i < blocksVisible; i++) {
    const bId = startBlock + i;
    const mx = bId * blockSpacing - shiftMid;
    const mw = 158;
    const mh = 112;
    const my = groundTop - mh;

    // Limestone & architectural concrete structure
    ctx.fillStyle = cycle.isOwlForm ? '#26233d' : '#ede2c8';
    ctx.fillRect(mx, my, mw, mh);
    ctx.fillStyle = cycle.isOwlForm ? '#1a172b' : '#c7b897';
    ctx.fillRect(mx + mw - 12, my, 12, mh);

    // Rooftop stepped skylight crown + glowing Mall Signboard
    ctx.fillStyle = cycle.isOwlForm ? '#3a345c' : '#85a9c9';
    ctx.fillRect(mx + 22, my - 12, mw - 44, 12);
    const neonCol = signColors[((bId % signColors.length) + signColors.length) % signColors.length];
    ctx.fillStyle = '#19141d';
    ctx.fillRect(mx + 38, my - 16, 82, 12);
    ctx.fillStyle = cycle.phase > 0.4 ? '#ffd166' : neonCol;
    ctx.fillRect(mx + 42, my - 12, 74, 4);

    // Floor 3 & Floor 2 wide glass curtain bays
    for (let fl = 0; fl < 2; fl++) {
      const fy = my + 12 + fl * 32;
      ctx.fillStyle = cycle.phase > 0.45 ? '#ffe091' : '#8cc1eb';
      ctx.fillRect(mx + 10, fy, mw - 42, 22);
      ctx.fillStyle = cycle.isOwlForm ? '#19141d' : '#574e48';
      for (let pill = 28; pill < mw - 42; pill += 26) {
        ctx.fillRect(mx + 10 + pill, fy, 3, 22);
      }
    }

    // Scenic Exterior Glass Elevator moving cleanly in right bay
    const elevX = mx + mw - 28;
    ctx.fillStyle = cycle.isOwlForm ? '#151224' : '#7ea8cc';
    ctx.fillRect(elevX, my + 8, 14, mh - 18);
    const elevY = Math.round(my + 42 + Math.sin(now / 900 + bId) * 28);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(elevX + 2, elevY, 10, 14);

    // Ground Floor Striped Boutique Awnings & Entrances
    for (let aw = 0; aw < 2; aw++) {
      const ax = mx + 10 + aw * 58;
      ctx.fillStyle = aw === 0 ? '#c84b31' : '#3465a4';
      ctx.fillRect(ax, groundTop - 30, 50, 7);
      ctx.fillStyle = '#fff9e8';
      ctx.fillRect(ax + 10, groundTop - 30, 8, 7);
      ctx.fillRect(ax + 30, groundTop - 30, 8, 7);
      ctx.fillStyle = cycle.phase > 0.45 ? '#ffd875' : '#bde0fa';
      ctx.fillRect(ax + 4, groundTop - 23, 42, 23);
    }

    // Open-air Piazza Fountain between Mall Buildings
    const fountX = mx + mw + 22;
    ctx.fillStyle = '#8b99ab';
    ctx.fillRect(fountX, groundTop - 10, 26, 10);
    ctx.fillStyle = '#73b9f5';
    ctx.fillRect(fountX + 10, groundTop - 20 - (Math.floor(now / 180) % 4), 6, 10);
  }

  // Grand Checkered Plaza Ground + Strolling Shoppers carrying colorful bags!
  ctx.fillStyle = cycle.isOwlForm ? '#1a1829' : '#ede4ce';
  ctx.fillRect(0, groundTop, w, h - groundTop);
  const tileShift = Math.round(worldX * 0.85) % 32;
  for (let tx = -32; tx < w + 32; tx += 16) {
    ctx.fillStyle =
      Math.floor(tx / 16) % 2 === 0
        ? cycle.isOwlForm
          ? '#26233d'
          : '#d6c8ab'
        : cycle.isOwlForm
        ? '#151322'
        : '#f7f0dc';
    ctx.fillRect(tx - tileShift, groundTop + 2, 16, 18);
  }

  const shopperCols = ['#e66547', '#4a85c7', '#67ad6e', '#d99b26', '#9b59b6', '#e87ea1'];
  for (let s = 0; s < 7; s++) {
    const dir = s % 2 === 0 ? 1 : -1;
    const rawX = (s * 92 + dir * now * 0.015 - worldX * 0.82) % (w + 90);
    const drawSx = ((rawX + w + 90) % (w + 90)) - 35;
    drawPixelPerson(ctx, drawSx, groundTop - 15, shopperCols[s % shopperCols.length], '#1f1726', now, s * 4, {
      dir,
      bag: shopperCols[(s + 2) % shopperCols.length],
    });
  }
}

/* ============================================================================
   4. MONSTER ATTACK: Detailed Pixel Kaiju, Helicopters, Sirens & Running Citizens
   ============================================================================ */
function drawMonsterAttack(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundTop: number,
  worldX: number,
  now: number,
  cycle: ReturnType<typeof evaluateDayCycle>
) {
  // Distant hazy urban ruins
  const shiftFar = Math.round(worldX * 0.2);
  const bWidth = 46;
  const startId = Math.floor(shiftFar / bWidth) - 1;
  const visCount = Math.ceil(w / bWidth) + 3;
  for (let k = 0; k < visCount; k++) {
    const id = startId + k;
    const bx = id * bWidth - shiftFar;
    const bh = 54 + (detHash(id, 3, 2) % 48);
    ctx.fillStyle = cycle.farTone;
    ctx.fillRect(bx, groundTop - bh, bWidth - 6, bh);
    ctx.fillStyle = cycle.farShadow;
    ctx.fillRect(bx + 28, groundTop - bh + 8, 12, bh - 8);
    // Damaged notch on some rooftops
    if (id % 3 === 0) {
      ctx.fillStyle = cycle.sky[3];
      ctx.fillRect(bx + 6, groundTop - bh, 12, 8);
    }
  }

  // Heroic Detailed 8-Bit Kaiju towering over the right skyline
  const kaijuX = Math.round(w * 0.7 - Math.sin(now / 1200) * 12);
  const stompY = Math.abs(Math.sin(now / 420)) * 5;
  const ky = Math.round(groundTop - 114 - stompY);

  // Articulated heavy legs & tail
  ctx.fillStyle = cycle.isOwlForm ? '#1b382a' : '#26573d';
  ctx.fillRect(kaijuX - 28, ky + 66, 30, 18); // tail base
  ctx.fillRect(kaijuX - 42, ky + 74, 16, 12); // tail tip
  ctx.fillRect(kaijuX + 2, ky + 20, 46, 94); // torso + legs
  ctx.fillRect(kaijuX + 44, ky + 48, 14, 8); // front clawed arm
  // Shaded belly scales
  ctx.fillStyle = cycle.isOwlForm ? '#2d5742' : '#4a8559';
  ctx.fillRect(kaijuX + 26, ky + 30, 18, 62);
  // Sculpted head & open roaring jaw
  ctx.fillStyle = cycle.isOwlForm ? '#1b382a' : '#26573d';
  ctx.fillRect(kaijuX + 10, ky, 36, 26);
  ctx.fillRect(kaijuX + 40, ky + 16, 16, 9);
  ctx.fillStyle = '#fff3d6'; // pixel teeth
  ctx.fillRect(kaijuX + 42, ky + 14, 3, 3);
  ctx.fillRect(kaijuX + 48, ky + 14, 3, 3);

  // Glowing Dorsal Plates & Fierce Eye
  const glowCol = cycle.phase > 0.35 ? '#ff5938' : '#ffb838';
  ctx.fillStyle = glowCol;
  ctx.fillRect(kaijuX + 34, ky + 6, 5, 4);
  for (let sp = 10; sp < 86; sp += 15) {
    ctx.fillRect(kaijuX - 8, ky + sp, 10, 9);
  }

  // Two Patrolling Choppers + Searchlights
  for (let hIdx = 0; hIdx < 2; hIdx++) {
    const heliX = Math.round(((now * (0.042 + hIdx * 0.015) + hIdx * 210) % (w + 120)) - 60);
    const heliY = 34 + hIdx * 22 + Math.round(Math.sin(now / 340 + hIdx) * 4);
    ctx.fillStyle = '#252936';
    ctx.fillRect(heliX, heliY, 22, 9);
    ctx.fillRect(heliX - 12, heliY + 3, 12, 3);
    ctx.fillStyle = '#ffd166';
    if (Math.floor(now / 55 + hIdx) % 2 === 0) {
      ctx.fillRect(heliX - 4, heliY - 3, 30, 2);
    }
    ctx.fillStyle = 'rgba(255, 225, 130, 0.13)';
    ctx.beginPath();
    ctx.moveTo(heliX + 12, heliY + 9);
    ctx.lineTo(heliX - 24, groundTop);
    ctx.lineTo(heliX + 46, groundTop);
    ctx.closePath();
    ctx.fill();
  }

  // Emergency Avenue & Running Pixel Citizens fleeing left!
  ctx.fillStyle = cycle.isOwlForm ? '#1c1419' : '#4a434a';
  ctx.fillRect(0, groundTop, w, h - groundTop);
  ctx.fillStyle = '#e0a224';
  const hazShift = Math.round(worldX * 0.85) % 24;
  for (let hx = -24; hx < w + 24; hx += 24) {
    ctx.fillRect(hx - hazShift, groundTop, 12, 4);
  }

  // Running Citizens on the street
  const panicCols = ['#e65c40', '#4f8fd4', '#d9a426', '#72b86d'];
  for (let rc = 0; rc < 5; rc++) {
    const rx = ((w + 70 - ((now * 0.04 + rc * 95 + worldX * 0.82) % (w + 90))));
    drawPixelPerson(ctx, rx, groundTop - 15, panicCols[rc % panicCols.length], '#19141d', now, rc * 2, {
      dir: -1,
      running: true,
    });
  }

  // Rising glowing embers
  for (let em = 0; em < 12; em++) {
    const ex = (em * 67 + now * 0.03) % w;
    const ey = groundTop - ((now * 0.04 + em * 29) % 120);
    ctx.fillStyle = em % 2 === 0 ? '#ff6933' : '#ffd166';
    ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
  }
}
