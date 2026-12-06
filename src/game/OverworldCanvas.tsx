import { useEffect, useRef } from 'react';
import { playStepSfx } from '../audio/chiptune';
import { buildSpriteAtlas, type SpriteAtlas } from './pixelSprites';
import {
  isSolidTile,
  MAP_COLS,
  MAP_ROWS,
  PLAYER_START,
  STATIONS,
  TILE_SIZE,
  WORLD_GRID,
  type StationId,
  type WorldStation,
} from './worldMap';

interface OverworldCanvasProps {
  dayCycle: number;
  isNight: boolean;
  lanternCursor: boolean;
  modalOpen: boolean;
  fastTravelTarget: { id: StationId; seq: number } | null;
  dpadDir: { dx: number; dy: number };
  onNearbyStationChange: (station: WorldStation | null) => void;
  onInteractStation: (station: WorldStation) => void;
  onAdvanceDayCycle?: (delta: number) => void;
}

const DIR_INDEX = { down: 0, up: 1, left: 2, right: 3 } as const;

export function OverworldCanvas({
  dayCycle,
  isNight,
  lanternCursor,
  modalOpen,
  fastTravelTarget,
  dpadDir,
  onNearbyStationChange,
  onInteractStation,
  onAdvanceDayCycle,
}: OverworldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nightMaskRef = useRef<HTMLCanvasElement | null>(null);

  const atlasRef = useRef<{ day: SpriteAtlas; night: SpriteAtlas } | null>(null);

  // Mutable simulation state (never forces React re-renders each frame)
  const simRef = useRef({
    px: PLAYER_START.x * TILE_SIZE,
    py: PLAYER_START.y * TILE_SIZE,
    petX: (PLAYER_START.x - 1) * TILE_SIZE + 8,
    petY: PLAYER_START.y * TILE_SIZE + 8,
    dir: 'down' as keyof typeof DIR_INDEX,
    walking: false,
    walkFrameTimer: 0,
    stepSfxTimer: 0,
    clickTarget: null as { px: number; py: number; triggerStation?: WorldStation } | null,
    mouseX: -999,
    mouseY: -999,
    pointerInside: false,
    camX: 0,
    camY: 0,
    lastNearbyId: '' as string,
  });

  const keysRef = useRef<Set<string>>(new Set());

  const propsRef = useRef({
    dayCycle,
    isNight,
    lanternCursor,
    modalOpen,
    dpadDir,
    onNearbyStationChange,
    onInteractStation,
    onAdvanceDayCycle,
  });

  useEffect(() => {
    propsRef.current = {
      dayCycle,
      isNight,
      lanternCursor,
      modalOpen,
      dpadDir,
      onNearbyStationChange,
      onInteractStation,
      onAdvanceDayCycle,
    };
  }, [
    dayCycle,
    isNight,
    lanternCursor,
    modalOpen,
    dpadDir,
    onNearbyStationChange,
    onInteractStation,
    onAdvanceDayCycle,
  ]);

  // Handle Fast-Travel / HUD teleport to stations
  useEffect(() => {
    if (!fastTravelTarget) return;
    const st = STATIONS.find((s) => s.id === fastTravelTarget.id);
    if (!st) return;
    const ox = st.spawnOffset?.dx ?? 0;
    const oy = st.spawnOffset?.dy ?? 1;
    const sim = simRef.current;
    sim.px = (st.x + ox) * TILE_SIZE;
    sim.py = (st.y + oy) * TILE_SIZE;
    sim.dir = 'up';
    sim.clickTarget = null;
    propsRef.current.onNearbyStationChange(st);
    propsRef.current.onInteractStation(st);
  }, [fastTravelTarget]);

  // Build sprite atlases once on mount + listen to keyboard
  useEffect(() => {
    atlasRef.current = {
      day: buildSpriteAtlas(false),
      night: buildSpriteAtlas(true),
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (propsRef.current.modalOpen) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keysRef.current.add(k);
        simRef.current.clickTarget = null;
      } else if (k === 'e' || k === ' ' || k === 'enter') {
        const nearest = findNearestStation(simRef.current.px, simRef.current.py);
        if (nearest) {
          e.preventDefault();
          propsRef.current.onInteractStation(nearest);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 60fps 8-bit Overworld simulation & renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!nightMaskRef.current) {
      nightMaskRef.current = document.createElement('canvas');
    }
    const maskCanvas = nightMaskRef.current;
    const maskCtx = maskCanvas.getContext('2d')!;

    let raf = 0;
    let lastTs = performance.now();

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Crisp 2x pixel scale (or 1.5x on narrow screens so town stays spacious)
      const zoom = w < 640 ? 1.5 : 2;
      canvas.width = Math.max(320, Math.floor(w / zoom));
      canvas.height = Math.max(240, Math.floor(h / zoom));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.imageSmoothingEnabled = false;

      maskCanvas.width = canvas.width;
      maskCanvas.height = canvas.height;
      maskCtx.imageSmoothingEnabled = false;
    };

    resize();
    window.addEventListener('resize', resize);

    const collides = (npx: number, npy: number) => {
      // Check player bounding box corners inside tile grid
      const insetX = 6;
      const insetY = 12;
      const w = TILE_SIZE - 12;
      const h = TILE_SIZE - 14;
      const corners = [
        [npx + insetX, npy + insetY],
        [npx + insetX + w, npy + insetY],
        [npx + insetX, npy + insetY + h],
        [npx + insetX + w, npy + insetY + h],
      ];
      for (const [cx, cy] of corners) {
        const tx = Math.floor(cx / TILE_SIZE);
        const ty = Math.floor(cy / TILE_SIZE);
        if (tx < 0 || ty < 0 || tx >= MAP_COLS || ty >= MAP_ROWS) return true;
        if (isSolidTile(WORLD_GRID[ty][tx])) return true;
        for (const s of STATIONS) {
          if (s.id === 'hero_board' && s.x === tx && s.y === ty) {
            return true;
          }
        }
      }
      return false;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const sim = simRef.current;
      const {
        dayCycle: cycleVal,
        isNight: nightOverride,
        lanternCursor: lampOn,
        modalOpen: paused,
        dpadDir: dpad,
        onNearbyStationChange: emitNearby,
        onInteractStation: emitInteract,
        onAdvanceDayCycle: advanceCycle,
      } = propsRef.current;

      const phase = nightOverride ? Math.max(0.88, cycleVal) : cycleVal;
      const night = phase >= 0.60;

      const atlasPack = atlasRef.current;
      if (!atlasPack) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const atlas = night ? atlasPack.night : atlasPack.day;

      // 1. Movement (Keyboard / D-Pad / Click-to-Walk)
      let vx = 0;
      let vy = 0;
      if (!paused) {
        const keys = keysRef.current;
        if (keys.has('w') || keys.has('arrowup')) vy -= 1;
        if (keys.has('s') || keys.has('arrowdown')) vy += 1;
        if (keys.has('a') || keys.has('arrowleft')) vx -= 1;
        if (keys.has('d') || keys.has('arrowright')) vx += 1;

        vx += dpad.dx;
        vy += dpad.dy;

        if (vx === 0 && vy === 0 && sim.clickTarget) {
          const dx = sim.clickTarget.px - sim.px;
          const dy = sim.clickTarget.py - sim.py;
          const dist = Math.hypot(dx, dy);
          if (dist < 6) {
            const st = sim.clickTarget.triggerStation;
            sim.clickTarget = null;
            if (st) emitInteract(st);
          } else {
            vx = dx / dist;
            vy = dy / dist;
          }
        }
      }

      const speed = 138;
      if (vx !== 0 || vy !== 0) {
        const mag = Math.hypot(vx, vy);
        vx /= mag;
        vy /= mag;

        if (Math.abs(vx) > Math.abs(vy)) {
          sim.dir = vx < 0 ? 'left' : 'right';
        } else {
          sim.dir = vy < 0 ? 'up' : 'down';
        }

        const nextX = sim.px + vx * speed * dt;
        const nextY = sim.py + vy * speed * dt;
        let moved = false;
        if (!collides(nextX, sim.py)) {
          sim.px = nextX;
          moved = true;
        }
        if (!collides(sim.px, nextY)) {
          sim.py = nextY;
          moved = true;
        }
        sim.walking = moved;
        if (moved) {
          sim.walkFrameTimer += dt * 7;
          sim.stepSfxTimer += dt;
          if (sim.stepSfxTimer > 0.24) {
            sim.stepSfxTimer = 0;
            playStepSfx();
          }
          advanceCycle?.(dt * 0.055);
        } else if (sim.clickTarget) {
          // Stopped against obstacle near clicked target: interact if close to triggered landmark
          const st = sim.clickTarget.triggerStation;
          sim.clickTarget = null;
          if (st && Math.hypot(st.x * TILE_SIZE - sim.px, st.y * TILE_SIZE - sim.py) < 64) {
            emitInteract(st);
          }
        }
      } else {
        sim.walking = false;
      }

      // Check nearby interactive station
      const nearest = findNearestStation(sim.px, sim.py);
      const nearestId = nearest ? nearest.id : '';
      if (nearestId !== sim.lastNearbyId) {
        sim.lastNearbyId = nearestId;
        emitNearby(nearest);
      }

      const zoomScale = window.innerWidth < 640 ? 1.5 : 2;
      const worldMouseX = sim.pointerInside ? sim.mouseX / zoomScale + sim.camX : -999;
      const worldMouseY = sim.pointerInside ? sim.mouseY / zoomScale + sim.camY : -999;

      // 2. Smooth pixel camera clamping inside the 34x22 world
      const worldW = MAP_COLS * TILE_SIZE;
      const worldH = MAP_ROWS * TILE_SIZE;
      const targetCamX = Math.max(
        0,
        Math.min(worldW - canvas.width, sim.px + 16 - canvas.width / 2)
      );
      const targetCamY = Math.max(
        0,
        Math.min(worldH - canvas.height, sim.py + 16 - canvas.height / 2)
      );
      // If viewport is larger than world width/height, center the town neatly!
      const centeredX =
        worldW < canvas.width ? -(canvas.width - worldW) / 2 : targetCamX;
      const centeredY =
        worldH < canvas.height ? -(canvas.height - worldH) / 2 : targetCamY;
      sim.camX += (centeredX - sim.camX) * Math.min(1, dt * 8);
      sim.camY += (centeredY - sim.camY) * Math.min(1, dt * 8);
      const camX = Math.round(sim.camX);
      const camY = Math.round(sim.camY);

      // 3. Draw background sky/backdrop & full tilemap
      ctx.fillStyle = night ? '#0b0914' : '#233327';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const animFrame = Math.floor(now / 420) % 2;

      for (let r = 0; r < MAP_ROWS; r++) {
        for (let c = 0; c < MAP_COLS; c++) {
          const sx = c * TILE_SIZE - camX;
          const sy = r * TILE_SIZE - camY;
          if (
            sx + TILE_SIZE < 0 ||
            sy + TILE_SIZE < 0 ||
            sx > canvas.width ||
            sy > canvas.height
          ) {
            continue;
          }
          const tile = WORLD_GRID[r][c];
          let img: HTMLCanvasElement;
          switch (tile) {
            case 'flower':
              img = atlas.flower[animFrame];
              break;
            case 'path':
              img = atlas.path;
              break;
            case 'water':
              img = atlas.water[animFrame];
              break;
            case 'bridge':
              img = atlas.bridge;
              break;
            case 'tree':
              img = atlas.tree;
              break;
            case 'wall':
              img = atlas.wall;
              break;
            case 'roof_red':
              img = atlas.roofRed;
              break;
            case 'roof_blue':
              img = atlas.roofBlue;
              break;
            case 'roof_purple':
              img = atlas.roofPurple;
              break;
            case 'roof_gold':
              img = atlas.roofGold;
              break;
            case 'door':
              img = atlas.door;
              break;
            case 'wood_floor':
              img = atlas.woodFloor;
              break;
            case 'lamp':
              img = night ? atlas.lampNight : atlas.lampDay;
              break;
            case 'campfire':
              img = atlas.campfire[animFrame];
              break;
            default:
              img = atlas.grass[(r + c) % 2];
          }
          ctx.drawImage(img, sx, sy);
        }
      }

      // 4. Draw stations & building banners / NPC props
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';

      for (const st of STATIONS) {
        const sx = st.x * TILE_SIZE - camX;
        const sy = st.y * TILE_SIZE - camY;
        if (st.id === 'hero_board') {
          ctx.drawImage(atlas.signpost, sx, sy);
        }

        // Crisp 8-bit building nameplates above landmarks
        if (st.kind === 'landmark') {
          const labelY =
            st.id === 'campfire_kitchen' || st.id === 'hero_board'
              ? sy - 8
              : sy - TILE_SIZE * 2.1;
          const labelX = sx + 16;
          const textStr = st.shortLabel.toUpperCase();
          const padW = Math.ceil(ctx.measureText(textStr).width) + 12;
          ctx.fillStyle = night ? '#191626' : '#f4e8c1';
          ctx.fillRect(labelX - padW / 2, labelY - 9, padW, 13);
          ctx.strokeStyle = '#1f1726';
          ctx.lineWidth = 1;
          ctx.strokeRect(labelX - padW / 2 + 0.5, labelY - 8.5, padW - 1, 12);
          ctx.fillStyle = night ? '#ffd166' : '#1f1726';
          ctx.fillText(textStr, labelX, labelY);
        }
      }

      // Smoothly trail companion pet behind Akshat's shoulder/heels
      const targetOffsetX = sim.dir === 'right' ? -20 : sim.dir === 'left' ? 24 : -22;
      const targetOffsetY = night ? -14 : 10;
      sim.petX += (sim.px + targetOffsetX - sim.petX) * Math.min(1, dt * 6);
      sim.petY += (sim.py + targetOffsetY - sim.petY) * Math.min(1, dt * 6);

      // Rising pixel smoke puffs over the Campfire Kitchen
      for (let p = 0; p < 3; p++) {
        const phaseSmoke = ((now / 1000 + p * 0.45) % 1.35) / 1.35;
        const puffX = Math.round(11 * TILE_SIZE + 14 + Math.sin(phaseSmoke * 4 + p) * 3 - camX);
        const puffY = Math.round(17 * TILE_SIZE - phaseSmoke * 22 - camY);
        ctx.fillStyle = `rgba(244, 232, 193, ${(1 - phaseSmoke) * 0.55})`;
        ctx.fillRect(puffX, puffY, 4, 4);
      }

      // 5. Draw Akshat avatar sprite + Morphing Companion (CAT by Day -> OWL by Night!)
      const pIdx = DIR_INDEX[sim.dir];
      const sprite =
        sim.walking && Math.floor(sim.walkFrameTimer) % 2 === 1
          ? atlas.playerWalk[pIdx]
          : atlas.playerIdle[pIdx];
      const drawPx = Math.round(sim.px - camX);
      const drawPy = Math.round(sim.py - camY);
      ctx.drawImage(sprite, drawPx, drawPy);

      const petDrawX = Math.round(sim.petX - camX);
      const petDrawY = Math.round(sim.petY - camY);

      if (!night) {
        // Daytime faithful Ginger Cat Companion
        ctx.drawImage(atlas.cat[Math.floor(now / 260) % 2], petDrawX, petDrawY);
      } else {
        // Nighttime Pixel Owl Companion + fireflies
        const owlBobY = petDrawY + Math.round(Math.cos(now / 450) * 3);
        ctx.drawImage(atlas.owl[animFrame], petDrawX, owlBobY);

        for (let f = 0; f < 12; f++) {
          const fx = ((f * 97 + Math.sin(now / 900 + f) * 18) % (MAP_COLS * TILE_SIZE)) - camX;
          const fy = ((f * 61 + Math.cos(now / 750 + f * 2) * 14) % (MAP_ROWS * TILE_SIZE)) - camY;
          if (Math.sin(now / 320 + f * 1.7) > 0.1) {
            ctx.fillStyle = '#ffd166';
            ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
          }
        }
      }

      // Transformation Sparkle Halo while transitioning between Cat and Owl around sunset (0.54..0.66)
      if (Math.abs(phase - 0.6) < 0.06) {
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + now / 160;
          ctx.fillStyle = k % 2 === 0 ? '#ffd166' : '#6aa4e8';
          ctx.fillRect(
            Math.round(petDrawX + 10 + Math.cos(ang) * 14),
            Math.round(petDrawY + 10 + Math.sin(ang) * 14),
            3,
            3
          );
        }
      }

      // Floating "[E] OPEN" prompt above nearest interactive landmark
      if (nearest && !paused) {
        const promptY = Math.round(nearest.y * TILE_SIZE - camY - 22 + Math.sin(now / 200) * 2);
        const promptX = Math.round(nearest.x * TILE_SIZE - camX + 16);
        const labelTxt = '[E] OPEN';
        const boxW = Math.ceil(ctx.measureText(labelTxt).width) + 12;
        ctx.fillStyle = '#c84b31';
        ctx.fillRect(promptX - boxW / 2, promptY - 10, boxW, 13);
        ctx.strokeStyle = '#fff7dc';
        ctx.lineWidth = 1;
        ctx.strokeRect(promptX - boxW / 2 + 0.5, promptY - 9.5, boxW - 1, 12);
        ctx.fillStyle = '#fff7dc';
        ctx.fillText(labelTxt, promptX, promptY);
      }

      // 6. Smooth Dusk-to-Midnight Darkness Overlay + Stepped 8-Bit Torch / X-Ray Cursor Layer
      const duskAlpha =
        phase < 0.42 ? 0 : Math.min(0.86, ((phase - 0.42) / 0.44) * 0.86);
      if (duskAlpha > 0.03 || lampOn) {
        const maskAlpha = lampOn ? Math.max(0.4, duskAlpha) : duskAlpha;
        maskCtx.globalCompositeOperation = 'source-over';
        maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        // Subtle warm amber sunset tint around 0.42..0.64 transitioning into deep midnight indigo
        maskCtx.fillStyle =
          phase < 0.62
            ? `rgba(46, 18, 22, ${maskAlpha.toFixed(3)})`
            : `rgba(7, 5, 18, ${maskAlpha.toFixed(3)})`;
        maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

        const carveLight = (lx: number, ly: number, radius: number) => {
          maskCtx.globalCompositeOperation = 'destination-out';
          // Outer soft 8-bit dither ring
          maskCtx.fillStyle = 'rgba(0,0,0,0.42)';
          maskCtx.beginPath();
          maskCtx.arc(lx, ly, radius, 0, Math.PI * 2);
          maskCtx.fill();
          // Middle bright lantern ring
          maskCtx.fillStyle = 'rgba(0,0,0,0.72)';
          maskCtx.beginPath();
          maskCtx.arc(lx, ly, Math.round(radius * 0.72), 0, Math.PI * 2);
          maskCtx.fill();
          // Full clear inner 8-bit cone
          maskCtx.fillStyle = 'rgba(0,0,0,1)';
          maskCtx.beginPath();
          maskCtx.arc(lx, ly, Math.round(radius * 0.48), 0, Math.PI * 2);
          maskCtx.fill();
        };

        // Player handheld lantern
        carveLight(drawPx + 16, drawPy + 14, 88);
        // Campfire glow
        carveLight(11 * TILE_SIZE + 16 - camX, 17 * TILE_SIZE + 16 - camY, 96);
        // Street lamps
        for (let r = 0; r < MAP_ROWS; r++) {
          for (let c = 0; c < MAP_COLS; c++) {
            if (WORLD_GRID[r][c] === 'lamp') {
              carveLight(c * TILE_SIZE + 16 - camX, r * TILE_SIZE + 16 - camY, 56);
            }
          }
        }
        // Night Owl X-Ray Cursor Flashlight across the ENTIRE Overworld!
        if (sim.pointerInside) {
          const cx = sim.mouseX / zoomScale;
          const cy = sim.mouseY / zoomScale;
          carveLight(cx, cy, 98);
        }

        ctx.drawImage(maskCanvas, 0, 0);

        // Stepped 8-bit Amber Flashlight Reticle + X-Ray Telemetry on Hover
        if (sim.pointerInside) {
          const cx = Math.round(sim.mouseX / zoomScale);
          const cy = Math.round(sim.mouseY / zoomScale);
          ctx.strokeStyle = 'rgba(255, 209, 102, 0.7)';
          ctx.lineWidth = 1;
          ctx.strokeRect(cx - 48, cy - 48, 96, 96);
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(cx - 2, cy - 2, 4, 4);

          const illuminated = STATIONS.find(
            (s) => Math.hypot(s.x * TILE_SIZE + 16 - worldMouseX, s.y * TILE_SIZE + 16 - worldMouseY) < 58
          );
          if (illuminated) {
            const scanTxt = `SCAN: ${illuminated.shortLabel.toUpperCase()}`;
            const sw = Math.ceil(ctx.measureText(scanTxt).width) + 10;
            ctx.fillStyle = '#191626';
            ctx.fillRect(cx - sw / 2, cy - 64, sw, 12);
            ctx.strokeStyle = '#ffd166';
            ctx.strokeRect(cx - sw / 2 + 0.5, cy - 63.5, sw - 1, 11);
            ctx.fillStyle = '#ffd166';
            ctx.fillText(scanTxt, cx, cy - 55);
          }
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (propsRef.current.modalOpen) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const zoomScale = window.innerWidth < 640 ? 1.5 : 2;
    const sim = simRef.current;
    const worldX = (e.clientX - rect.left) / zoomScale + sim.camX;
    const worldY = (e.clientY - rect.top) / zoomScale + sim.camY;
    const clickTx = Math.floor(worldX / TILE_SIZE);
    const clickTy = Math.floor(worldY / TILE_SIZE);

    // Check if click was directly on or adjacent to any station
    const clickedStation = STATIONS.find(
      (s) => Math.abs(s.x - clickTx) <= 1 && Math.abs(s.y - clickTy) <= 1
    );

    if (clickedStation) {
      const dist = Math.hypot(
        clickedStation.x * TILE_SIZE - sim.px,
        clickedStation.y * TILE_SIZE - sim.py
      );
      if (dist < 56) {
        propsRef.current.onInteractStation(clickedStation);
        return;
      }
      const ox = clickedStation.spawnOffset?.dx ?? 0;
      const oy = clickedStation.spawnOffset?.dy ?? 1;
      sim.clickTarget = {
        px: (clickedStation.x + ox) * TILE_SIZE,
        py: (clickedStation.y + oy) * TILE_SIZE,
        triggerStation: clickedStation,
      };
      return;
    }

    sim.clickTarget = {
      px: worldX - TILE_SIZE / 2,
      py: worldY - TILE_SIZE / 2,
    };
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleCanvasClick}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        simRef.current.mouseX = e.clientX - rect.left;
        simRef.current.mouseY = e.clientY - rect.top;
        simRef.current.pointerInside = true;
      }}
      onPointerLeave={() => {
        simRef.current.pointerInside = false;
      }}
      aria-label="Interactive 8-Bit Pixel Overworld of Akshat Thakur"
      className="block w-full h-full cursor-crosshair select-none"
    />
  );
}

function findNearestStation(px: number, py: number): WorldStation | null {
  const cx = px + 16;
  const cy = py + 16;
  let best: WorldStation | null = null;
  let bestDist = 52;
  for (const st of STATIONS) {
    const sx = st.x * TILE_SIZE + 16;
    const sy = st.y * TILE_SIZE + 16;
    const d = Math.hypot(cx - sx, cy - sy);
    if (d < bestDist) {
      bestDist = d;
      best = st;
    }
  }
  return best;
}
