import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Compass,
  Download,
  Flashlight,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SCENERY_THEMES, type SceneryTheme } from '../data/portfolio';
import type { StationId } from '../game/worldMap';

interface RpgHudProps {
  scenery: SceneryTheme;
  isNight: boolean;
  lanternCursor: boolean;
  sfxOn: boolean;
  scrollMode: boolean;
  onSelectScenery: (s: SceneryTheme) => void;
  onToggleNight: () => void;
  onToggleLantern: () => void;
  onToggleSfx: () => void;
  onToggleMode: () => void;
  onFastTravel: (id: StationId) => void;
  onDpadChange: (dir: { dx: number; dy: number }) => void;
  onInteractCurrent: () => void;
  hasNearbyStation: boolean;
  hideDpad?: boolean;
}

const MOBILE_SCENERY_SHORT: Record<SceneryTheme, string> = {
  cityscape: 'City',
  paddy: 'Paddy',
  mall: 'Mall',
  monster: 'Monster',
};

const QUICK_WARPS: Array<{ id: StationId; label: string }> = [
  { id: 'hero_board', label: 'About' },
  { id: 'printlet_foundry', label: 'Printlet' },
  { id: 'skill_shrine', label: 'Skills' },
  { id: 'srmist_guild', label: 'Academy' },
  { id: 'connectboard_arcade', label: 'ConnectBoard' },
  { id: 'resume_tavern', label: 'Resume' },
];

export function RpgHud({
  scenery,
  isNight,
  lanternCursor,
  sfxOn,
  scrollMode,
  onSelectScenery,
  onToggleNight,
  onToggleLantern,
  onToggleSfx,
  onToggleMode,
  onFastTravel,
  onDpadChange,
  onInteractCurrent,
  hasNearbyStation,
  hideDpad,
}: RpgHudProps) {
  const [warpOpen, setWarpOpen] = useState(false);

  return (
    <>
      <header className="fixed top-1.5 left-1.5 right-1.5 sm:top-2 sm:left-2 sm:right-2 z-30 pointer-events-none flex flex-col gap-1.5 sm:gap-2 max-w-full">
        <div className="pointer-events-auto pixel-window px-2 py-1.5 sm:px-3 sm:py-2 flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Identity */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div
              className="w-7 h-7 sm:w-9 sm:h-9 pixel-panel flex items-center justify-center font-pixel text-[10px] sm:text-xs shrink-0"
              style={{ backgroundColor: 'var(--ui-accent)', color: '#fff7dc' }}
              aria-hidden="true"
            >
              AT
            </div>
            <div className="min-w-0">
              <div className="font-pixel text-[9px] sm:text-xs truncate">
                <span className="sm:hidden">AKSHAT</span>
                <span className="hidden sm:inline">AKSHAT THAKUR</span>
              </div>
              <div
                className="hidden sm:block font-read text-xs mt-0.5 truncate"
                style={{ color: 'var(--ui-ink-muted)' }}
              >
                Full-Stack Web &amp; DevOps · Chennai
              </div>
            </div>
          </div>

          {/* Utility Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleNight}
              className="pixel-btn px-1.5 py-1 sm:px-2.5 sm:py-1.5 font-silk text-[10px] sm:text-[11px] font-bold"
              aria-label={isNight ? 'Switch to Day' : 'Switch to Night'}
            >
              {isNight ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isNight ? 'DAY' : 'NIGHT'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleLantern}
              className="pixel-btn px-1.5 py-1 sm:px-2.5 sm:py-1.5 font-silk text-[10px] sm:text-[11px] font-bold"
              style={{
                backgroundColor: lanternCursor || isNight ? 'var(--ui-gold)' : undefined,
                color: lanternCursor || isNight ? '#19141d' : undefined,
              }}
              aria-label="Toggle cursor light beam"
              title="Toggle cursor spotlight"
            >
              <Flashlight className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">LIGHT</span>
            </button>

            <button
              type="button"
              onClick={onToggleSfx}
              className="pixel-btn px-1.5 py-1 sm:px-2 sm:py-1.5 font-silk text-[10px] sm:text-[11px] font-bold"
              aria-label={sfxOn ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {sfxOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setWarpOpen(false);
                onToggleMode();
              }}
              className="pixel-btn pixel-btn-primary px-2 py-1 sm:px-2.5 sm:py-1.5 font-silk text-[10px] sm:text-[11px] font-bold"
              aria-label={scrollMode ? 'Switch to Interactive Map' : 'Switch to Scroll View'}
            >
              {scrollMode ? <Compass className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
              <span className="sm:hidden">{scrollMode ? 'MAP' : 'SCROLL'}</span>
              <span className="hidden sm:inline">
                {scrollMode ? 'INTERACTIVE MAP' : 'SCROLL VIEW'}
              </span>
            </button>

            <a
              href="/Akshat_Thakur_Resume.pdf"
              download="Akshat_Thakur_Resume.pdf"
              className="pixel-btn px-1.5 py-1 sm:px-2.5 sm:py-1.5 font-silk text-[10px] sm:text-[11px] font-bold no-underline"
              aria-label="Download Resume PDF"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">RESUME</span>
            </a>
          </div>
        </div>

        {/* Second HUD Row: Scenery Switcher in Scroll Mode / Fast Travel in Interactive Map */}
        {scrollMode ? (
          <>
            {/* Mobile compact 4-column bar: fits cleanly inside 100% width with zero overflow */}
            <nav
              aria-label="Background scenery theme"
              className="pointer-events-auto grid grid-cols-4 gap-1 sm:hidden"
            >
              {SCENERY_THEMES.map((t) => {
                const active = t.id === scenery;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-label={t.label}
                    onClick={() => onSelectScenery(t.id)}
                    className={`pixel-btn px-1 py-1 font-silk text-[10px] font-bold truncate ${
                      active ? 'pixel-btn-primary' : ''
                    }`}
                  >
                    {MOBILE_SCENERY_SHORT[t.id]}
                  </button>
                );
              })}
            </nav>

            {/* Tablet/Desktop full pill bar */}
            <nav
              aria-label="Background scenery theme"
              className="pointer-events-auto hidden sm:flex items-center gap-1.5 flex-wrap pb-1"
            >
              <span
                className="pixel-panel px-2.5 py-1 font-silk text-[11px] font-bold shrink-0"
                style={{ color: 'var(--ui-ink-muted)' }}
              >
                SCENE:
              </span>
              {SCENERY_THEMES.map((t) => {
                const active = t.id === scenery;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectScenery(t.id)}
                    className={`pixel-btn px-2.5 py-1 font-silk text-[11px] font-bold shrink-0 ${
                      active ? 'pixel-btn-primary' : ''
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </nav>
          </>
        ) : (
          <>
            {/* Mobile compact collapsible warp menu */}
            <div className="pointer-events-auto sm:hidden flex flex-col items-start gap-1">
              <button
                type="button"
                aria-expanded={warpOpen}
                onClick={() => setWarpOpen((v) => !v)}
                className="pixel-btn px-2 py-1 font-silk text-[10px] font-bold"
              >
                <span>WARP TO STATION</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${warpOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {warpOpen && (
                <nav
                  aria-label="Map waypoints"
                  className="grid grid-cols-3 gap-1 w-full pixel-window p-1.5"
                >
                  {QUICK_WARPS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        setWarpOpen(false);
                        onFastTravel(w.id);
                      }}
                      className="pixel-btn px-1.5 py-1 font-silk text-[10px] font-bold truncate"
                    >
                      {w.label}
                    </button>
                  ))}
                </nav>
              )}
            </div>

            {/* Desktop waypoint bar */}
            <nav
              aria-label="Map waypoints"
              className="pointer-events-auto hidden sm:flex items-center gap-1.5 flex-wrap pb-1"
            >
              {QUICK_WARPS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onFastTravel(w.id)}
                  className="pixel-btn px-2.5 py-1 font-silk text-[11px] font-bold shrink-0"
                >
                  {w.label}
                </button>
              ))}
            </nav>
          </>
        )}
      </header>

      {/* Mobile Touch D-Pad (Map Mode Only) */}
      {!scrollMode && !hideDpad && (
        <div className="fixed bottom-4 left-4 right-4 z-20 pointer-events-none flex items-end justify-between md:hidden">
          <div className="pointer-events-auto grid grid-cols-3 gap-1 w-32 h-32">
            <div />
            <button
              type="button"
              onPointerDown={() => onDpadChange({ dx: 0, dy: -1 })}
              onPointerUp={() => onDpadChange({ dx: 0, dy: 0 })}
              onPointerLeave={() => onDpadChange({ dx: 0, dy: 0 })}
              aria-label="Move Up"
              className="pixel-btn font-pixel text-xs"
            >
              ^
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => onDpadChange({ dx: -1, dy: 0 })}
              onPointerUp={() => onDpadChange({ dx: 0, dy: 0 })}
              onPointerLeave={() => onDpadChange({ dx: 0, dy: 0 })}
              aria-label="Move Left"
              className="pixel-btn font-pixel text-xs"
            >
              &lt;
            </button>
            <div className="pixel-panel" />
            <button
              type="button"
              onPointerDown={() => onDpadChange({ dx: 1, dy: 0 })}
              onPointerUp={() => onDpadChange({ dx: 0, dy: 0 })}
              onPointerLeave={() => onDpadChange({ dx: 0, dy: 0 })}
              aria-label="Move Right"
              className="pixel-btn font-pixel text-xs"
            >
              &gt;
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => onDpadChange({ dx: 0, dy: 1 })}
              onPointerUp={() => onDpadChange({ dx: 0, dy: 0 })}
              onPointerLeave={() => onDpadChange({ dx: 0, dy: 0 })}
              aria-label="Move Down"
              className="pixel-btn font-pixel text-xs"
            >
              v
            </button>
            <div />
          </div>

          <button
            type="button"
            onClick={onInteractCurrent}
            disabled={!hasNearbyStation}
            className="pointer-events-auto pixel-btn pixel-btn-primary w-16 h-16 font-pixel text-[10px] disabled:opacity-45"
          >
            OPEN
          </button>
        </div>
      )}
    </>
  );
}
