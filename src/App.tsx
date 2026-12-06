import { useCallback, useEffect, useState } from 'react';
import {
  playCoinSfx,
  playLampSfx,
  playSelectSfx,
  setSfxEnabled,
} from './audio/chiptune';
import { CartridgeModal, type CartridgeTab } from './components/CartridgeModal';
import { RpgDialog } from './components/RpgDialog';
import { RpgHud } from './components/RpgHud';
import { ScrollQuest } from './components/ScrollQuest';
import type { SceneryTheme } from './data/portfolio';
import { computeSmoothThemeVars } from './game/dayCycle';
import { OverworldCanvas } from './game/OverworldCanvas';
import { ScrollParallaxCanvas } from './game/ScrollParallaxCanvas';
import { STATIONS, type StationId, type WorldStation } from './game/worldMap';

export function App() {
  const [scenery, setScenery] = useState<SceneryTheme>('cityscape');
  const [isNight, setIsNight] = useState(false);
  const [lanternCursor, setLanternCursor] = useState(false);
  const [sfxOn, setSfxOn] = useState(false);
  const [scrollMode, setScrollMode] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [gameDayCycle, setGameDayCycle] = useState(0.15);

  const [nearbyStation, setNearbyStation] = useState<WorldStation | null>(null);
  const [dialogStation, setDialogStation] = useState<WorldStation | null>(null);
  const [modalTab, setModalTab] = useState<CartridgeTab | null>(null);

  const [fastTravelTarget, setFastTravelTarget] = useState<{
    id: StationId;
    seq: number;
  } | null>(null);
  const [dpadDir, setDpadDir] = useState({ dx: 0, dy: 0 });

  const rawCycle = scrollMode ? Math.min(1, scrollProgress * 1.05) : gameDayCycle;
  const effectiveDayCycle = isNight ? Math.max(0.88, rawCycle) : rawCycle;
  const effectiveNight = effectiveDayCycle >= 0.62;

  // Gradually transition UI CSS tokens in sync with the setting sun (zero snap!)
  useEffect(() => {
    const vars = computeSmoothThemeVars(effectiveDayCycle);
    const rootStyle = document.documentElement.style;
    for (const [key, val] of Object.entries(vars)) {
      rootStyle.setProperty(key, val);
    }
  }, [effectiveDayCycle]);

  const handleToggleNight = useCallback(() => {
    setIsNight((prev) => {
      const next = !prev;
      playLampSfx(next);
      if (!next) {
        setGameDayCycle(0.12);
      }
      return next;
    });
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxOn((prev) => {
      const next = !prev;
      setSfxEnabled(next);
      if (next) playCoinSfx();
      return next;
    });
  }, []);

  const handleInteractStation = useCallback((st: WorldStation) => {
    playSelectSfx();
    setDialogStation(st);
  }, []);

  const handleFastTravel = useCallback((id: StationId) => {
    playSelectSfx();
    setScrollMode(false);
    setModalTab(null);
    setFastTravelTarget((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const enterGameMode = useCallback(() => {
    playSelectSfx();
    setScrollMode(false);
    setDialogStation(STATIONS[0]);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <RpgHud
        scenery={scenery}
        isNight={effectiveNight}
        lanternCursor={lanternCursor}
        sfxOn={sfxOn}
        scrollMode={scrollMode}
        onSelectScenery={(s) => {
          playSelectSfx();
          setScenery(s);
        }}
        onToggleNight={handleToggleNight}
        onToggleLantern={() => {
          playSelectSfx();
          setLanternCursor((l) => !l);
        }}
        onToggleSfx={handleToggleSfx}
        onToggleMode={() => {
          playSelectSfx();
          setScrollMode((prev) => {
            const next = !prev;
            if (!next) setDialogStation(STATIONS[0]);
            else setDialogStation(null);
            return next;
          });
        }}
        onFastTravel={handleFastTravel}
        onDpadChange={setDpadDir}
        onInteractCurrent={() => {
          if (nearbyStation) handleInteractStation(nearbyStation);
        }}
        hasNearbyStation={Boolean(nearbyStation)}
        hideDpad={Boolean(dialogStation) || Boolean(modalTab)}
      />

      {scrollMode ? (
        <>
          <ScrollParallaxCanvas
            scenery={scenery}
            dayCycle={effectiveDayCycle}
            scrollProgress={scrollProgress}
            lanternCursor={lanternCursor}
          />
          <ScrollQuest
            scenery={scenery}
            isNight={effectiveNight}
            onSelectScenery={setScenery}
            onScrollProgressChange={setScrollProgress}
            onEnterGameWorld={enterGameMode}
            onOpenCartridge={setModalTab}
            onToggleNight={handleToggleNight}
          />
        </>
      ) : (
        <OverworldCanvas
          dayCycle={effectiveDayCycle}
          isNight={effectiveNight}
          lanternCursor={lanternCursor}
          modalOpen={Boolean(modalTab)}
          fastTravelTarget={fastTravelTarget}
          dpadDir={dpadDir}
          onNearbyStationChange={setNearbyStation}
          onInteractStation={handleInteractStation}
          onAdvanceDayCycle={(delta) =>
            setGameDayCycle((prev) => {
              const next = prev + delta;
              return next > 1 ? 0 : next;
            })
          }
        />
      )}

      {!scrollMode && !modalTab && (
        <RpgDialog
          station={dialogStation}
          onClose={() => setDialogStation(null)}
          onOpenModalTab={(tab) => {
            setDialogStation(null);
            setModalTab(tab);
          }}
        />
      )}

      <CartridgeModal
        tab={modalTab}
        onChangeTab={setModalTab}
        onClose={() => setModalTab(null)}
      />
    </div>
  );
}

export default App;
