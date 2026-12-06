import {
  BookOpen,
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
  return (
    <>
      <header className="fixed top-2 left-2 right-2 z-30 pointer-events-none flex flex-col gap-2">
        <div className="pointer-events-auto pixel-window px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          {/* Identity */}
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 pixel-panel flex items-center justify-center font-pixel text-xs shrink-0"
              style={{ backgroundColor: 'var(--ui-accent)', color: '#fff7dc' }}
              aria-hidden="true"
            >
              AT
            </div>
            <div>
              <div className="font-pixel text-[11px] sm:text-xs">AKSHAT THAKUR</div>
              <div className="font-read text-xs mt-0.5" style={{ color: 'var(--ui-ink-muted)' }}>
                Full-Stack Web &amp; DevOps · Chennai
              </div>
            </div>
          </div>

          {/* Utility Controls */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={onToggleNight}
              className="pixel-btn px-2.5 py-1.5 font-silk text-[11px] font-bold"
              aria-label={isNight ? 'Switch to Day' : 'Switch to Night'}
            >
              {isNight ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isNight ? 'DAY' : 'NIGHT'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleLantern}
              className="pixel-btn px-2.5 py-1.5 font-silk text-[11px] font-bold"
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
              className="pixel-btn px-2 py-1.5 font-silk text-[11px] font-bold"
              aria-label={sfxOn ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {sfxOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={onToggleMode}
              className="pixel-btn pixel-btn-primary px-2.5 py-1.5 font-silk text-[11px] font-bold"
            >
              {scrollMode ? <Compass className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
              <span>{scrollMode ? 'INTERACTIVE MAP' : 'SCROLL VIEW'}</span>
            </button>

            <a
              href="/Akshat_Thakur_Resume.pdf"
              download="Akshat_Thakur_Resume.pdf"
              className="pixel-btn px-2.5 py-1.5 font-silk text-[11px] font-bold no-underline"
              aria-label="Download Resume PDF"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">RESUME</span>
            </a>
          </div>
        </div>

        {/* Second HUD Row: Scenery Switcher in Scroll Mode / Fast Travel in Interactive Map */}
        {scrollMode ? (
          <nav
            aria-label="Background scenery theme"
            className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-1"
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
        ) : (
          <nav
            aria-label="Map waypoints"
            className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-1"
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
