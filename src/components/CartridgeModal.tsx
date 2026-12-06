import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Mail,
  Printer,
  ScrollText,
  Sword,
  X,
} from 'lucide-react';
import { playCoinSfx, playSelectSfx } from '../audio/chiptune';
import { EDUCATION, OPEN_SOURCE, PROFILE, PROJECTS, SKILLS } from '../data/portfolio';

export type CartridgeTab = 'skills' | 'printlet' | 'connectboard' | 'guild' | 'resume';

interface CartridgeModalProps {
  tab: CartridgeTab | null;
  onChangeTab: (tab: CartridgeTab) => void;
  onClose: () => void;
}

const TABS: Array<{ id: CartridgeTab; label: string }> = [
  { id: 'skills', label: 'SKILLS' },
  { id: 'printlet', label: 'PRINTLET' },
  { id: 'connectboard', label: 'CONNECTBOARD' },
  { id: 'guild', label: 'ACADEMY & OSS' },
  { id: 'resume', label: 'RESUME & CONTACT' },
];

export function CartridgeModal({ tab, onChangeTab, onClose }: CartridgeModalProps) {
  useEffect(() => {
    if (!tab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, onClose]);

  if (!tab) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Inspector"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/70"
      onClick={onClose}
    >
      <div
        className="pixel-window w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="p-2 sm:p-3 border-b-3 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2"
          style={{
            borderColor: 'var(--ui-border-outer)',
            backgroundColor: 'var(--ui-paper-alt)',
          }}
        >
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            {TABS.map((t) => {
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playSelectSfx();
                    onChangeTab(t.id);
                  }}
                  className={`pixel-btn px-2 py-1 sm:px-2.5 sm:py-1.5 font-silk text-[10px] sm:text-[11px] font-bold ${
                    active ? 'pixel-btn-primary' : ''
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="pixel-btn px-2 py-1 sm:px-3 sm:py-1.5 font-silk text-[10px] sm:text-[11px] font-bold"
          >
            <X className="w-3.5 h-3.5" />
            <span>CLOSE</span>
          </button>
        </div>

        <div className="p-3 sm:p-6 overflow-y-auto retro-scroll flex-1">
          {tab === 'skills' && <SkillsInventoryPanel />}
          {tab === 'printlet' && <PrintletFoundryPanel />}
          {tab === 'connectboard' && <ArcadeHubPanel />}
          {tab === 'guild' && <GuildHallPanel />}
          {tab === 'resume' && <ResumeScrollPanel />}
        </div>
      </div>
    </div>
  );
}

function SkillsInventoryPanel() {
  const [slotFilter, setSlotFilter] = useState<
    'ALL' | 'Languages' | 'Frontend' | 'Backend' | 'Cloud & DB' | 'DevOps & Tools'
  >('ALL');
  const [selectedId, setSelectedId] = useState(SKILLS[0].id);

  const visible = SKILLS.filter((s) => slotFilter === 'ALL' || s.slot === slotFilter);
  const selected = SKILLS.find((s) => s.id === selectedId) ?? visible[0];

  const slots = [
    'ALL',
    'Languages',
    'Frontend',
    'Backend',
    'Cloud & DB',
    'DevOps & Tools',
  ] as const;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-pixel text-sm sm:text-base flex items-center gap-2">
            <Sword className="w-4 h-4" style={{ color: 'var(--ui-accent)' }} />
            <span>TECHNICAL SKILLS</span>
          </h2>
          <p className="font-read text-sm mt-1" style={{ color: 'var(--ui-ink-muted)' }}>
            Select any technology to inspect proficiency and production projects.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {slots.map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => setSlotFilter(slot)}
              className={`pixel-btn px-2.5 py-1 font-silk text-[11px] font-bold ${
                slotFilter === slot ? 'pixel-btn-primary' : ''
              }`}
            >
              {slot.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {visible.map((skill) => {
            const isSelected = selected?.id === skill.id;
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => {
                  playSelectSfx();
                  setSelectedId(skill.id);
                }}
                className={`pixel-panel p-3 text-left transition-transform cursor-pointer ${
                  isSelected ? 'ring-3 ring-[var(--ui-gold)]' : 'hover:-translate-y-0.5'
                }`}
                style={{
                  backgroundColor: isSelected ? 'var(--ui-accent)' : 'var(--ui-paper-alt)',
                  color: isSelected ? '#fff7dc' : 'var(--ui-ink)',
                }}
              >
                <div className="flex items-center justify-between mb-1.5 font-silk text-[10px]">
                  <span
                    className="px-1.5 py-0.5 border-2 font-bold"
                    style={{
                      borderColor: 'var(--ui-border-outer)',
                      backgroundColor: 'var(--ui-gold)',
                      color: '#19141d',
                    }}
                  >
                    {skill.tier}
                  </span>
                  <span className="font-bold">{skill.level}%</span>
                </div>
                <div className="font-read text-sm font-bold leading-snug">{skill.name}</div>
                <div className="mt-2 h-2 border-2 border-[var(--ui-border-outer)] bg-black/25">
                  <div
                    className="h-full"
                    style={{
                      width: `${skill.level}%`,
                      backgroundColor: isSelected ? '#ffd166' : 'var(--ui-green)',
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {selected && (
          <div className="lg:col-span-5 pixel-panel p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between font-silk text-xs font-bold">
                <span style={{ color: 'var(--ui-accent)' }}>{selected.slot.toUpperCase()}</span>
                <span>{selected.level}%</span>
              </div>
              <h3 className="font-pixel text-base">{selected.name}</h3>
              <p className="font-read text-[15px] leading-relaxed">{selected.summary}</p>

              {selected.requires && selected.requires.length > 0 && (
                <div className="pt-2 border-t-2 border-[var(--ui-border-outer)]">
                  <span className="font-silk text-xs font-bold block mb-1.5">PAIRS WITH:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.requires.map((req) => (
                      <span
                        key={req}
                        className="font-read text-xs font-semibold px-2 py-1 border-2 border-[var(--ui-border-outer)]"
                        style={{ backgroundColor: 'var(--ui-paper)' }}
                      >
                        {SKILLS.find((s) => s.id === req)?.name ?? req}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t-2 border-[var(--ui-border-outer)]">
              <span className="font-silk text-xs font-bold block mb-2">USED IN:</span>
              <div className="flex flex-wrap gap-1.5">
                {selected.usedIn.map((item) => (
                  <span
                    key={item}
                    className="font-read text-xs font-bold px-2.5 py-1 border-2 border-[var(--ui-border-outer)]"
                    style={{ backgroundColor: 'var(--ui-gold)', color: '#19141d' }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PrintletFoundryPanel() {
  const project = PROJECTS[0];
  const files = [
    { name: 'lab_report.pdf', pages: 14, price: 24, fmt: 'PDF-lib stream' },
    { name: 'thesis_draft.docx', pages: 22, price: 36, fmt: 'Binary parser' },
    { name: 'circuit_map.png', pages: 2, price: 8, fmt: 'JPEG->PDF raster' },
  ];
  const stages = [
    '1. PDF-lib Page & Binary Inspection',
    '2. Supabase Private Bucket Signed URL',
    '3. Razorpay Webhook HMAC Verification',
    '4. Remote Windows Python GDI+ Spooler',
  ];

  const [fileIdx, setFileIdx] = useState(0);
  const [step, setStep] = useState(0);
  const timerRef = useRef<number | null>(null);

  const runSpooler = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setStep(1);
    let cur = 1;
    timerRef.current = window.setInterval(() => {
      cur += 1;
      if (cur >= 5) {
        playCoinSfx();
        setStep(5);
        if (timerRef.current) window.clearInterval(timerRef.current);
      } else {
        playSelectSfx();
        setStep(cur);
      }
    }, 450);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const f = files[fileIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="font-silk text-xs font-bold" style={{ color: 'var(--ui-accent)' }}>
            {project.subtitle}
          </span>
          <h2 className="font-pixel text-base sm:text-lg mt-1 flex items-center gap-2">
            <Printer className="w-4 h-4" />
            <span>{project.title}</span>
          </h2>
        </div>
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pixel-btn px-3 py-2 font-silk text-xs font-bold no-underline"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>GITHUB REPO</span>
        </a>
      </div>

      <p className="font-read text-[15px] leading-relaxed">{project.summary}</p>

      <div className="pixel-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {files.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  setFileIdx(idx);
                  setStep(0);
                }}
                className={`pixel-btn px-2.5 py-1.5 font-read text-xs font-semibold ${
                  idx === fileIdx ? 'pixel-btn-primary' : ''
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={runSpooler}
            className="pixel-btn pixel-btn-primary px-3 py-2 font-silk text-xs font-bold"
          >
            DISPATCH PRINT (INR {f.price})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {stages.map((label, idx) => {
            const done = step >= idx + 2 || step === 5;
            const active = step === idx + 1;
            return (
              <div
                key={label}
                className="p-3 border-2 border-[var(--ui-border-outer)] flex items-center justify-between gap-2 font-read text-sm font-medium"
                style={{
                  backgroundColor: done
                    ? 'var(--ui-green)'
                    : active
                    ? 'var(--ui-gold)'
                    : 'var(--ui-paper)',
                  color: done ? '#fff7dc' : '#19141d',
                }}
              >
                <span>{label}</span>
                <span className="font-silk text-xs font-bold shrink-0">
                  {done ? 'OK' : active ? '...' : 'WAIT'}
                </span>
              </div>
            );
          })}
        </div>

        <div className="p-3 border-2 border-[var(--ui-border-outer)] bg-[#14101c] text-[#98e08e] font-read text-sm">
          {step === 0 && `> Ready: ${f.name} (${f.pages}p via ${f.fmt}).`}
          {step > 0 && step < 5 && `> Running step ${step}/4 for ${f.name}...`}
          {step === 5 &&
            `> Print Complete: HMAC signature verified and queued to Windows GDI+ spooler.`}
        </div>
      </div>

      <ul className="space-y-1.5 font-read text-sm">
        {project.bullets.map((b) => (
          <li key={b}>• {b}</li>
        ))}
      </ul>
    </div>
  );
}

function ArcadeHubPanel() {
  return <ConnectBoardArcade />;
}

function ConnectBoardArcade() {
  const project = PROJECTS[1];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const [ink, setInk] = useState('#c84b31');
  const [segments, setSegments] = useState(24);

  const drawDemoStroke = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    for (let i = 0; i < 24; i++) {
      const t1 = i / 24;
      const t2 = (i + 1) / 24;
      ctx.strokeStyle = '#3465a4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(36 + t1 * (c.width - 72), c.height / 2 + Math.sin(t1 * Math.PI * 2) * 44);
      ctx.lineTo(36 + t2 * (c.width - 72), c.height / 2 + Math.sin(t2 * Math.PI * 2) * 44);
      ctx.stroke();
    }
    setSegments(24);
  }, []);

  useEffect(() => {
    drawDemoStroke();
  }, [drawDemoStroke]);

  const posOf = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-pixel text-sm sm:text-base">
          {project.title} — Atomic Socket Whiteboard
        </h2>
        <p className="font-read text-[15px] mt-1">{project.summary}</p>
      </div>

      <div className="pixel-panel p-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {['#c84b31', '#3465a4', '#2d7a47', '#19141d'].map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setInk(col)}
                aria-label={`Select ink ${col}`}
                className={`w-7 h-7 border-2 border-[var(--ui-border-outer)] cursor-pointer ${
                  ink === col ? 'ring-2 ring-[var(--ui-gold)]' : ''
                }`}
                style={{ backgroundColor: col }}
              />
            ))}
            <span className="font-read text-xs font-bold ml-2">
              {segments} segments · &lt;100ms sync
            </span>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={drawDemoStroke}
              className="pixel-btn px-2.5 py-1 font-silk text-xs font-bold"
            >
              REPLAY
            </button>
            <button
              type="button"
              onClick={() => {
                const c = canvasRef.current;
                if (c) c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
                setSegments(0);
              }}
              className="pixel-btn px-2.5 py-1 font-silk text-xs font-bold"
            >
              CLEAR
            </button>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={680}
          height={210}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drawingRef.current = true;
            lastRef.current = posOf(e);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current || !lastRef.current || !canvasRef.current) return;
            const ctx = canvasRef.current.getContext('2d');
            if (!ctx) return;
            const next = posOf(e);
            ctx.strokeStyle = ink;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(lastRef.current.x, lastRef.current.y);
            ctx.lineTo(next.x, next.y);
            ctx.stroke();
            setSegments((s) => s + 1);
            lastRef.current = next;
          }}
          onPointerUp={() => {
            drawingRef.current = false;
            lastRef.current = null;
          }}
          className="w-full h-52 bg-[#fffdf7] border-2 border-[var(--ui-border-outer)] cursor-crosshair touch-none"
        />
      </div>

      <ul className="space-y-1 font-read text-sm">
        {project.bullets.map((b) => (
          <li key={b}>• {b}</li>
        ))}
      </ul>
    </div>
  );
}

function GuildHallPanel() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="pixel-panel p-4 space-y-3">
        <span className="font-silk text-xs font-bold" style={{ color: 'var(--ui-accent)' }}>
          {EDUCATION.period} · {EDUCATION.location}
        </span>
        <h2 className="font-pixel text-sm leading-relaxed">{EDUCATION.institution}</h2>
        <div className="font-read text-base font-medium">{EDUCATION.degree}</div>
        <div
          className="inline-block px-2.5 py-1 border-2 border-[var(--ui-border-outer)] font-silk text-xs font-bold"
          style={{ backgroundColor: 'var(--ui-gold)', color: '#19141d' }}
        >
          CGPA {EDUCATION.cgpa} / 10
        </div>
        <div className="pt-3 border-t-2 border-[var(--ui-border-outer)] space-y-2.5">
          <div className="font-silk text-xs font-bold">RESEARCH:</div>
          {EDUCATION.research.map((r) => (
            <div key={r.title} className="font-read text-sm">
              <div className="font-semibold">• {r.title}</div>
              <div className="pl-3 mt-0.5" style={{ color: 'var(--ui-ink-muted)' }}>
                {r.focus}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pixel-panel p-4 space-y-3">
        <span className="font-silk text-xs font-bold" style={{ color: 'var(--ui-green)' }}>
          OPEN SOURCE
        </span>
        <h2 className="font-pixel text-sm leading-relaxed">{OPEN_SOURCE.title}</h2>
        <div className="flex flex-wrap gap-1.5">
          {OPEN_SOURCE.stack.map((tech) => (
            <span
              key={tech}
              className="px-2 py-0.5 border-2 border-[var(--ui-border-outer)] font-read text-xs font-semibold"
              style={{ backgroundColor: 'var(--ui-paper)' }}
            >
              {tech}
            </span>
          ))}
        </div>
        <ul className="space-y-2 font-read text-sm pt-2">
          {OPEN_SOURCE.bullets.map((b) => (
            <li key={b}>• {b}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ResumeScrollPanel() {
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-pixel text-sm sm:text-base flex items-center gap-2">
            <ScrollText className="w-4 h-4" style={{ color: 'var(--ui-accent)' }} />
            <span>RESUME &amp; CONTACT</span>
          </h2>
          <p className="font-read text-[15px] mt-1">{PROFILE.tagline}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pixel-btn px-3 py-2 font-silk text-xs font-bold no-underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>OPEN PDF</span>
          </a>
          <a
            href={PROFILE.resumeUrl}
            download={PROFILE.resumeFileName}
            className="pixel-btn pixel-btn-primary px-3 py-2 font-silk text-xs font-bold no-underline"
          >
            <Download className="w-3.5 h-3.5" />
            <span>DOWNLOAD RESUME</span>
          </a>
        </div>
      </div>

      <div className="pixel-panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Mail className="w-5 h-5 shrink-0" style={{ color: 'var(--ui-accent)' }} />
          <div>
            <div className="font-read text-sm font-bold">{PROFILE.email}</div>
            <div className="font-read text-xs" style={{ color: 'var(--ui-ink-muted)' }}>
              {PROFILE.phone} · {PROFILE.location}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(PROFILE.email);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              } catch {
                window.location.href = `mailto:${PROFILE.email}`;
              }
            }}
            className="pixel-btn px-3 py-1.5 font-silk text-xs font-bold"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'COPIED' : 'COPY EMAIL'}</span>
          </button>

          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="pixel-btn px-3 py-1.5 font-silk text-xs font-bold no-underline"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>GITHUB</span>
          </a>

          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="pixel-btn px-3 py-1.5 font-silk text-xs font-bold no-underline"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>LINKEDIN</span>
          </a>
        </div>
      </div>
    </div>
  );
}
