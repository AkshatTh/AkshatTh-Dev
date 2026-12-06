import { useEffect, useState } from 'react';
import { playBlipSfx, playSelectSfx } from '../audio/chiptune';
import type { WorldStation } from '../game/worldMap';

interface RpgDialogProps {
  station: WorldStation | null;
  onClose: () => void;
  onOpenModalTab: (tab: NonNullable<WorldStation['modalTab']>) => void;
}

export function RpgDialog({ station, onClose, onOpenModalTab }: RpgDialogProps) {
  const [lineIdx, setLineIdx] = useState(0);
  const [shownChars, setShownChars] = useState(0);

  const lines = station?.dialogLines ?? [];
  const currentLine = lines[lineIdx] ?? '';

  useEffect(() => {
    if (!station) return;
    if (shownChars >= currentLine.length) return;
    const t = window.setTimeout(() => {
      setShownChars((c) => c + 3);
      if (shownChars % 9 === 0) playBlipSfx();
    }, 18);
    return () => window.clearTimeout(t);
  }, [station, shownChars, currentLine]);

  const [prevId, setPrevId] = useState<string | null>(null);
  if ((station?.id ?? null) !== prevId) {
    setPrevId(station?.id ?? null);
    setLineIdx(0);
    setShownChars(0);
  }

  useEffect(() => {
    if (!station) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (shownChars < currentLine.length) {
          setShownChars(currentLine.length);
        } else if (lineIdx + 1 < lines.length) {
          playSelectSfx();
          setLineIdx((i) => i + 1);
          setShownChars(0);
        } else if (station.modalTab) {
          playSelectSfx();
          onOpenModalTab(station.modalTab);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [station, shownChars, currentLine, lineIdx, lines.length, onClose, onOpenModalTab]);

  if (!station) return null;

  const isDoneLine = shownChars >= currentLine.length;
  const hasMoreLines = lineIdx + 1 < lines.length;

  return (
    <div
      role="dialog"
      aria-label={station.label}
      className="fixed bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[min(95vw,760px)]"
    >
      <div className="pixel-window p-3 sm:p-5 space-y-2 sm:space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span
            className="font-pixel text-[10px] px-2.5 py-1 border-2"
            style={{
              borderColor: 'var(--ui-border-outer)',
              backgroundColor: 'var(--ui-accent)',
              color: '#fff7dc',
            }}
          >
            {station.label}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn px-2.5 py-1 font-pixel text-[9px]"
          >
            ESC
          </button>
        </div>

        <p className="font-read text-[15px] sm:text-base leading-relaxed min-h-[3.25rem]">
          {currentLine.slice(0, shownChars)}
          {!isDoneLine && <span className="animate-pulse">_</span>}
        </p>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="font-read text-xs" style={{ color: 'var(--ui-ink-muted)' }}>
            {lineIdx + 1} / {lines.length}
          </span>

          <div className="flex items-center gap-2">
            {station.modalTab && (
              <button
                type="button"
                onClick={() => {
                  playSelectSfx();
                  onOpenModalTab(station.modalTab!);
                }}
                className="pixel-btn pixel-btn-primary px-3 py-1.5 font-pixel text-[9px]"
              >
                OPEN {station.shortLabel.toUpperCase()} &gt;
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (!isDoneLine) {
                  setShownChars(currentLine.length);
                } else if (hasMoreLines) {
                  playSelectSfx();
                  setLineIdx((i) => i + 1);
                  setShownChars(0);
                } else if (station.modalTab) {
                  playSelectSfx();
                  onOpenModalTab(station.modalTab);
                } else {
                  onClose();
                }
              }}
              className="pixel-btn px-3 py-1.5 font-pixel text-[9px]"
            >
              {!isDoneLine ? 'SKIP' : hasMoreLines ? 'NEXT >' : 'CLOSE'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
