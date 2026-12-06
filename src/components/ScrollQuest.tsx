import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Layers,
  Mail,
  Moon,
  Printer,
  RotateCcw,
  Sun,
  Terminal,
} from 'lucide-react';
import { playCoinSfx, playSelectSfx } from '../audio/chiptune';
import {
  DEVOPS_WORKFLOW_STEPS,
  EDUCATION,
  ENGINEERING_PILLARS,
  HERO_CONSOLE_PRESETS,
  OFFLINE_INTERESTS,
  OPEN_SOURCE,
  PROFILE,
  PROJECTS,
  SCENERY_THEMES,
  SKILLS,
  type SceneryTheme,
} from '../data/portfolio';
import type { CartridgeTab } from './CartridgeModal';

interface ScrollQuestProps {
  scenery: SceneryTheme;
  isNight: boolean;
  onSelectScenery: (s: SceneryTheme) => void;
  onScrollProgressChange: (p: number) => void;
  onEnterGameWorld: () => void;
  onOpenCartridge: (tab: CartridgeTab) => void;
  onToggleNight: () => void;
}

const SKILL_GROUPS: Array<
  'Languages' | 'Frontend' | 'Backend' | 'Cloud & DB' | 'DevOps & Tools'
> = ['Languages', 'Frontend', 'Backend', 'Cloud & DB', 'DevOps & Tools'];

export function ScrollQuest({
  scenery,
  isNight,
  onSelectScenery,
  onScrollProgressChange,
  onEnterGameWorld,
  onOpenCartridge,
  onToggleNight,
}: ScrollQuestProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const skillsRef = useRef<HTMLElement | null>(null);

  const [cmdIdx, setCmdIdx] = useState(0);
  const [heroTilt, setHeroTilt] = useState({ rx: 3, ry: -7 });
  const [skillRevealPct, setSkillRevealPct] = useState(0.25);
  const [activeSkillId, setActiveSkillId] = useState<string>(SKILLS[0].id);
  const [expandedProjects, setExpandedProjects] = useState<string[]>(['printlet']);
  const [printLayerIdx, setPrintLayerIdx] = useState(0);
  const [printStage, setPrintStage] = useState(0);
  const [devopsStepIdx, setDevopsStepIdx] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const boardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [ink, setInk] = useState('#c84b31');
  const [segments, setSegments] = useState(24);

  const replayBoard = useCallback(() => {
    const c = boardCanvasRef.current;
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
      ctx.moveTo(28 + t1 * (c.width - 56), c.height / 2 + Math.sin(t1 * Math.PI * 2) * 32);
      ctx.lineTo(28 + t2 * (c.width - 56), c.height / 2 + Math.sin(t2 * Math.PI * 2) * 32);
      ctx.stroke();
    }
    setSegments(24);
  }, []);

  useEffect(() => {
    if (expandedProjects.includes('connectboard')) {
      replayBoard();
    }
  }, [expandedProjects, replayBoard]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const update = () => {
      const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
      const p = Math.min(1, Math.max(0, el.scrollTop / maxScroll));
      onScrollProgressChange(p);

      if (skillsRef.current) {
        const rect = skillsRef.current.getBoundingClientRect();
        const vh = window.innerHeight;
        const raw = (vh * 0.94 - rect.top) / (vh * 0.55);
        setSkillRevealPct(Math.min(1, Math.max(0.25, raw)));
      }
    };

    update();
    el.addEventListener('scroll', update, { passive: true });
    return () => el.removeEventListener('scroll', update);
  }, [onScrollProgressChange]);

  const toggleProject = (id: string) => {
    playSelectSfx();
    setExpandedProjects((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const runPrintPulse = () => {
    playSelectSfx();
    setPrintStage(1);
    let step = 1;
    const id = window.setInterval(() => {
      step += 1;
      if (step >= 5) {
        playCoinSfx();
        setPrintStage(5);
        window.clearInterval(id);
      } else {
        playSelectSfx();
        setPrintStage(step);
      }
    }, 340);
  };

  const activeSkill = SKILLS.find((s) => s.id === activeSkillId) ?? SKILLS[0];
  const preset = HERO_CONSOLE_PRESETS[cmdIdx];

  return (
    <div
      ref={scrollerRef}
      className="relative z-10 w-full h-full overflow-y-auto retro-scroll pt-24 sm:pt-32 pb-16 sm:pb-28 px-3 sm:px-8"
    >
      <div className="max-w-5xl mx-auto space-y-12 sm:space-y-28">
        {/* ===================================================================
            01. HERO & INTERACTIVE TERMINAL
            =================================================================== */}
        <section
          aria-labelledby="scroll-hero-title"
          className="pixel-iso-stage grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-center lg:min-h-[62vh]"
        >
          <div className="lg:col-span-6 space-y-3 sm:space-y-5">
            <div className="pixel-block-3d p-3.5 sm:p-7 space-y-3 sm:space-y-4">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span
                  className="font-silk text-[10px] sm:text-[11px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 border-2 border-[var(--ui-border-outer)]"
                  style={{ backgroundColor: 'var(--ui-gold)', color: '#19141d' }}
                >
                  WEB DEVELOPER &amp; DEVOPS
                </span>
                <span className="font-read text-[11px] sm:text-xs font-semibold" style={{ color: 'var(--ui-ink-muted)' }}>
                  Chennai · SRMIST 9.47
                </span>
              </div>

              <h1 id="scroll-hero-title" className="font-pixel text-base sm:text-xl md:text-2xl leading-snug sm:leading-relaxed">
                {PROFILE.name}
              </h1>

              <p className="font-read text-sm sm:text-[17px]">{PROFILE.tagline}</p>

              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 pt-0.5">
                {[
                  ['9.47', 'SRM CGPA'],
                  ['2 PAPERS', 'AI Papers'],
                  ['OSS', 'GSoC OSS'],
                ].map(([val, lbl]) => (
                  <div key={lbl} className="pixel-panel px-1.5 py-1.5 sm:p-2.5 text-center">
                    <div className="font-silk text-[10px] sm:text-xs font-bold leading-tight" style={{ color: 'var(--ui-accent)' }}>
                      {val}
                    </div>
                    <div className="font-read text-[11px] sm:text-xs mt-0.5 leading-tight">{lbl}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playSelectSfx();
                    onEnterGameWorld();
                  }}
                  className="pixel-btn pixel-btn-primary px-3 py-2 sm:px-4 sm:py-2.5 font-silk text-[11px] sm:text-xs font-bold"
                >
                  <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="sm:hidden">TOWN MAP</span>
                  <span className="hidden sm:inline">INTERACTIVE TOWN MAP</span>
                </button>

                <a
                  href={PROFILE.resumeUrl}
                  download={PROFILE.resumeFileName}
                  className="pixel-btn px-3 py-2 sm:px-4 sm:py-2.5 font-silk text-[11px] sm:text-xs font-bold no-underline"
                >
                  <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>RESUME PDF</span>
                </a>
              </div>
            </div>
          </div>

          <div
            className="lg:col-span-6"
            onPointerMove={(e) => {
              if (window.innerWidth < 1024) return;
              const r = e.currentTarget.getBoundingClientRect();
              const nx = (e.clientX - r.left) / r.width - 0.5;
              const ny = (e.clientY - r.top) / r.height - 0.5;
              setHeroTilt({ rx: Math.round(-ny * 10), ry: Math.round(nx * 12) });
            }}
            onPointerLeave={() => setHeroTilt({ rx: 3, ry: -7 })}
          >
            <div
              className="pixel-block-3d retro-terminal-3d p-3.5 sm:p-5 space-y-2.5 sm:space-y-4"
              style={{
                backgroundColor: '#161422',
                color: '#f7f3e8',
                transform: `perspective(900px) rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
              }}
            >
              <div className="flex items-center justify-between gap-1.5 pb-2 sm:pb-3 border-b-2 border-[#453d63]">
                <div className="flex flex-wrap gap-1 sm:gap-1.5">
                  {HERO_CONSOLE_PRESETS.map((p, idx) => (
                    <button
                      key={p.cmd}
                      type="button"
                      onClick={() => {
                        playSelectSfx();
                        setCmdIdx(idx);
                      }}
                      className={`pixel-btn px-1.5 py-0.5 sm:px-2.5 sm:py-1 font-read text-[11px] sm:text-xs font-bold ${
                        idx === cmdIdx ? 'pixel-btn-primary' : ''
                      }`}
                    >
                      {p.cmd}
                    </button>
                  ))}
                </div>
                <span className="font-silk text-[9px] sm:text-[10px] text-[#ffd166] shrink-0">TERMINAL</span>
              </div>

              <div className="space-y-1.5 sm:space-y-2.5 py-1 sm:py-2" style={{ transform: 'translateZ(18px)' }}>
                {preset.lines.map((line) => (
                  <div key={line} className="font-read text-xs sm:text-[15px] text-[#95e89a]">
                    &gt; {line}
                  </div>
                ))}
              </div>

              <div className="hidden sm:flex pt-2.5 border-t-2 border-[#453d63] flex-wrap items-center justify-between gap-2">
                <span className="font-read text-xs text-[#b8b0cc]">Background Scenery:</span>
                <div className="flex flex-wrap gap-1">
                  {SCENERY_THEMES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        playSelectSfx();
                        onSelectScenery(s.id);
                      }}
                      className={`px-2 py-0.5 text-[11px] font-silk font-bold border border-[#453d63] cursor-pointer ${
                        s.id === scenery
                          ? 'bg-[#ffd166] text-[#19141d]'
                          : 'bg-[#231f36] text-[#f7f3e8]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            02. CORE ARCHITECTURE
            =================================================================== */}
        <section className="pixel-iso-stage space-y-3 sm:space-y-5">
          <div className="pixel-block-3d px-3 py-1.5 sm:px-4 sm:py-2.5 inline-block">
            <h2 className="font-pixel text-xs sm:text-base">02 // CORE ARCHITECTURE</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {ENGINEERING_PILLARS.map((pillar) => (
              <div key={pillar.tag} className="pixel-block-3d p-3 sm:p-4 flex flex-col justify-between gap-2 sm:gap-3">
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-silk text-[10px] sm:text-[11px] font-bold" style={{ color: 'var(--ui-accent)' }}>
                      {pillar.tag}
                    </span>
                    <span
                      className="font-silk text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 sm:px-2 border-2 border-[var(--ui-border-outer)] shrink-0"
                      style={{ backgroundColor: 'var(--ui-gold)', color: '#19141d' }}
                    >
                      {pillar.metric}
                    </span>
                  </div>
                  <h3 className="font-read text-sm sm:text-base font-bold leading-snug">{pillar.title}</h3>
                  <p className="font-read text-xs sm:text-sm">{pillar.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===================================================================
            03. SCROLL-ANIMATED TECHNICAL SKILLS
            =================================================================== */}
        <section ref={skillsRef} id="scroll-skills" className="pixel-iso-stage space-y-3 sm:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="pixel-block-3d px-3 py-1.5 sm:px-4 sm:py-2.5 inline-block">
              <h2 className="font-pixel text-xs sm:text-base">03 // TECHNICAL SKILLS</h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenCartridge('skills')}
              className="pixel-btn px-2.5 py-1.5 sm:px-3 sm:py-2 font-silk text-[10px] sm:text-xs font-bold"
            >
              FILTER ALL SKILLS
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-start">
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {SKILL_GROUPS.map((group) => {
                const items = SKILLS.filter((s) => s.slot === group);
                return (
                  <div key={group} className="pixel-block-3d p-3 sm:p-4 space-y-2 sm:space-y-3">
                    <div className="font-silk text-[11px] sm:text-xs font-bold" style={{ color: 'var(--ui-accent)' }}>
                      {group.toUpperCase()}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-1 gap-1.5 sm:gap-2">
                      {items.map((skill) => {
                        const isSelected = skill.id === activeSkillId;
                        const isLinked =
                          activeSkill.requires?.includes(skill.id) ||
                          skill.requires?.includes(activeSkill.id);
                        const barWidth = Math.round(skill.level * skillRevealPct);
                        return (
                          <button
                            key={skill.id}
                            type="button"
                            onClick={() => {
                              playSelectSfx();
                              setActiveSkillId(skill.id);
                            }}
                            className="w-full text-left p-1.5 sm:p-2.5 border-2 border-[var(--ui-border-outer)] cursor-pointer transition-colors"
                            style={{
                              backgroundColor: isSelected
                                ? 'var(--ui-accent)'
                                : isLinked
                                ? 'var(--ui-gold)'
                                : 'var(--ui-paper-alt)',
                              color: isSelected ? '#fff7dc' : isLinked ? '#19141d' : 'var(--ui-ink)',
                            }}
                          >
                            <div className="flex items-start justify-between gap-1.5 font-read text-[11px] sm:text-sm font-bold mb-1 leading-tight">
                              <span>{skill.name}</span>
                              <span className="shrink-0">{barWidth}%</span>
                            </div>
                            <div className="h-1.5 sm:h-2 border-2 border-[var(--ui-border-outer)] bg-black/25">
                              <div
                                className="h-full transition-all duration-150"
                                style={{
                                  width: `${barWidth}%`,
                                  backgroundColor: isSelected ? '#ffd166' : 'var(--ui-green)',
                                }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4 pixel-block-3d p-3.5 sm:p-5 space-y-2.5 sm:space-y-3.5">
              <span className="font-silk text-[11px] sm:text-xs font-bold" style={{ color: 'var(--ui-accent)' }}>
                {activeSkill.slot.toUpperCase()} · {activeSkill.tier}
              </span>
              <h3 className="font-pixel text-sm sm:text-base leading-snug">{activeSkill.name}</h3>
              <p className="font-read text-sm sm:text-base">{activeSkill.summary}</p>

              {activeSkill.requires && activeSkill.requires.length > 0 && (
                <div className="pt-2 border-t-2 border-[var(--ui-border-outer)]">
                  <span className="font-silk text-[10px] sm:text-[11px] font-bold block mb-1">PAIRS WITH:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeSkill.requires.map((id) => (
                      <span
                        key={id}
                        className="px-2 py-0.5 sm:py-1 border-2 border-[var(--ui-border-outer)] font-read text-xs font-bold"
                        style={{ backgroundColor: 'var(--ui-gold)', color: '#19141d' }}
                      >
                        {SKILLS.find((s) => s.id === id)?.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t-2 border-[var(--ui-border-outer)]">
                <span className="font-silk text-[10px] sm:text-[11px] font-bold block mb-1">APPLIED IN:</span>
                <div className="flex flex-wrap gap-1.5">
                  {activeSkill.usedIn.map((u) => (
                    <span
                      key={u}
                      className="px-2 py-0.5 sm:px-2.5 sm:py-1 border-2 border-[var(--ui-border-outer)] font-read text-xs font-semibold"
                      style={{ backgroundColor: 'var(--ui-paper-alt)' }}
                    >
                      {u}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            04. UNIFIED SCROLLABLE & EXPANDABLE PROJECTS SECTION
            =================================================================== */}
        <section id="scroll-projects" className="pixel-iso-stage space-y-3 sm:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="pixel-block-3d px-3 py-1.5 sm:px-4 sm:py-2.5 inline-block">
              <h2 className="font-pixel text-xs sm:text-base">04 // SELECTED PROJECTS</h2>
            </div>
            <span className="pixel-panel px-2.5 py-1 sm:px-3 sm:py-1.5 font-read text-[11px] sm:text-xs font-semibold">
              Tap to expand architecture &amp; live demo
            </span>
          </div>

          <div className="pixel-block-3d p-2.5 sm:p-6 space-y-3 sm:space-y-4 lg:max-h-[740px] lg:overflow-y-auto lg:retro-scroll">
            {PROJECTS.map((project) => {
              const isExpanded = expandedProjects.includes(project.id);
              return (
                <article
                  key={project.id}
                  className="pixel-panel p-3 sm:p-5 space-y-3 sm:space-y-4"
                >
                  {/* Summary Header Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                    <div className="space-y-1 sm:space-y-1.5">
                      <span className="font-silk text-[10px] sm:text-[11px] font-bold" style={{ color: 'var(--ui-accent)' }}>
                        {project.category}
                      </span>
                      <h3 className="font-pixel text-sm sm:text-lg flex items-center gap-2">
                        {project.id === 'printlet' && <Printer className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />}
                        <span>{project.title}</span>
                      </h3>
                      <p className="font-read text-xs sm:text-base">{project.summary}</p>
                      <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-0.5">
                        {project.stack.map((t) => (
                          <span
                            key={t}
                            className="px-1.5 py-0.5 sm:px-2 border-2 border-[var(--ui-border-outer)] font-read text-[11px] sm:text-xs font-semibold"
                            style={{ backgroundColor: 'var(--ui-paper)' }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col items-stretch sm:items-end gap-2 shrink-0">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleProject(project.id)}
                        className="pixel-btn pixel-btn-primary px-2.5 py-1.5 sm:px-3 sm:py-2 font-silk text-[10px] sm:text-xs font-bold"
                      >
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                        <span>{isExpanded ? 'COLLAPSE' : 'EXPAND DEMO'}</span>
                      </button>

                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pixel-btn px-2.5 py-1.5 sm:px-3 font-silk text-[10px] sm:text-xs font-bold no-underline"
                      >
                        <Code2 className="w-3.5 h-3.5" /> GITHUB
                      </a>
                    </div>
                  </div>

                  {/* Expanded Drawer Content */}
                  {isExpanded && (
                    <div className="pt-3 sm:pt-4 border-t-2 border-[var(--ui-border-outer)] space-y-3 sm:space-y-4">
                      {/* Architecture Subsystems Grid */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
                        {project.architectureLayers.map((layer, idx) => {
                          const isPrintlet = project.id === 'printlet';
                          const active = isPrintlet && idx === printLayerIdx;
                          const ranDone = isPrintlet && (printStage >= idx + 2 || printStage === 5);
                          const running = isPrintlet && printStage === idx + 1;
                          return (
                            <button
                              key={layer.title}
                              type="button"
                              onClick={() => {
                                if (!isPrintlet) return;
                                playSelectSfx();
                                setPrintLayerIdx(idx);
                              }}
                              className="p-2 sm:p-3 border-2 border-[var(--ui-border-outer)] text-left cursor-pointer space-y-1"
                              style={{
                                backgroundColor: ranDone
                                  ? 'var(--ui-green)'
                                  : running || active
                                  ? 'var(--ui-gold)'
                                  : 'var(--ui-paper)',
                                color: ranDone ? '#fff7dc' : running || active ? '#19141d' : 'var(--ui-ink)',
                              }}
                            >
                              <div className="font-silk text-[10px] sm:text-[11px] font-bold leading-snug">{layer.title}</div>
                              <p className="font-read text-xs sm:text-sm leading-snug">{layer.detail}</p>
                            </button>
                          );
                        })}
                      </div>

                      {project.id === 'printlet' ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 p-2.5 sm:p-3 border-2 border-[var(--ui-border-outer)] bg-[#161422] text-[#95e89a]">
                          <div className="font-read text-xs sm:text-sm">
                            {printStage === 0
                              ? '> Ready: Click Simulate Spooler to trace the print pipeline.'
                              : printStage < 5
                              ? `> Processing Stage ${printStage}/4 across cloud & Windows daemon...`
                              : '> Complete: HMAC verified and printed cleanly via Windows GDI+.'}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={runPrintPulse}
                              className="pixel-btn pixel-btn-primary px-2.5 py-1.5 sm:px-3 font-silk text-[10px] sm:text-xs font-bold"
                            >
                              SIMULATE SPOOLER
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenCartridge('printlet')}
                              className="pixel-btn px-2.5 py-1.5 sm:px-3 font-silk text-[10px] sm:text-xs font-bold"
                            >
                              FULL VIEW
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-2.5 sm:p-3 border-2 border-[var(--ui-border-outer)] space-y-2" style={{ backgroundColor: 'var(--ui-paper)' }}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {['#c84b31', '#3465a4', '#2d7a47', '#19141d'].map((col) => (
                                <button
                                  key={col}
                                  type="button"
                                  onClick={() => setInk(col)}
                                  aria-label={`Select ink ${col}`}
                                  className={`w-6 h-6 border-2 border-[var(--ui-border-outer)] cursor-pointer ${
                                    ink === col ? 'ring-2 ring-[var(--ui-gold)]' : ''
                                  }`}
                                  style={{ backgroundColor: col }}
                                />
                              ))}
                              <span className="font-read text-xs font-bold ml-2">{segments} segments</span>
                            </div>
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={replayBoard}
                                className="pixel-btn px-2.5 py-1 font-silk text-[11px] font-bold"
                              >
                                <RotateCcw className="w-3 h-3" /> REPLAY
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const c = boardCanvasRef.current;
                                  if (c) c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
                                  setSegments(0);
                                }}
                                className="pixel-btn px-2.5 py-1 font-silk text-[11px] font-bold"
                              >
                                CLEAR
                              </button>
                            </div>
                          </div>

                          <canvas
                            ref={boardCanvasRef}
                            width={680}
                            height={170}
                            onPointerDown={(e) => {
                              e.currentTarget.setPointerCapture(e.pointerId);
                              drawingRef.current = true;
                              const r = e.currentTarget.getBoundingClientRect();
                              lastPtRef.current = {
                                x: ((e.clientX - r.left) / r.width) * e.currentTarget.width,
                                y: ((e.clientY - r.top) / r.height) * e.currentTarget.height,
                              };
                            }}
                            onPointerMove={(e) => {
                              if (!drawingRef.current || !lastPtRef.current || !boardCanvasRef.current) return;
                              const ctx = boardCanvasRef.current.getContext('2d');
                              if (!ctx) return;
                              const r = e.currentTarget.getBoundingClientRect();
                              const next = {
                                x: ((e.clientX - r.left) / r.width) * e.currentTarget.width,
                                y: ((e.clientY - r.top) / r.height) * e.currentTarget.height,
                              };
                              ctx.strokeStyle = ink;
                              ctx.lineWidth = 4;
                              ctx.beginPath();
                              ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
                              ctx.lineTo(next.x, next.y);
                              ctx.stroke();
                              lastPtRef.current = next;
                              setSegments((s) => s + 1);
                            }}
                            onPointerUp={() => {
                              drawingRef.current = false;
                              lastPtRef.current = null;
                            }}
                            className="w-full h-28 sm:h-40 bg-[#fffdf7] border-2 border-[var(--ui-border-outer)] cursor-crosshair touch-none"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* ===================================================================
            05. DEVOPS, RESEARCH & OPEN SOURCE
            =================================================================== */}
        <section id="scroll-guild" className="pixel-iso-stage space-y-4 sm:space-y-6">
          <div className="pixel-block-3d px-3 py-1.5 sm:px-4 sm:py-2.5 inline-block">
            <h2 className="font-pixel text-xs sm:text-base">
              05 // DEVOPS, RESEARCH &amp; OPEN SOURCE
            </h2>
          </div>

          <div className="pixel-block-3d p-3.5 sm:p-5 space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-silk text-[11px] sm:text-xs font-bold flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" style={{ color: 'var(--ui-accent)' }} />
                <span>CONTAINER &amp; DEPLOYMENT WORKFLOW</span>
              </div>
              <span className="font-read text-[11px] sm:text-xs font-semibold" style={{ color: 'var(--ui-ink-muted)' }}>
                Docker · Linux · Git CI/CD
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
              {DEVOPS_WORKFLOW_STEPS.map((st, idx) => (
                <button
                  key={st.stage}
                  type="button"
                  onClick={() => {
                    playSelectSfx();
                    setDevopsStepIdx(idx);
                  }}
                  className={`p-2 sm:p-3 border-2 border-[var(--ui-border-outer)] text-left cursor-pointer ${
                    idx === devopsStepIdx ? 'ring-2 ring-[var(--ui-gold)]' : ''
                  }`}
                  style={{
                    backgroundColor:
                      idx === devopsStepIdx ? 'var(--ui-accent)' : 'var(--ui-paper-alt)',
                    color: idx === devopsStepIdx ? '#fff7dc' : 'var(--ui-ink)',
                  }}
                >
                  <div className="font-silk text-[10px] sm:text-[11px] font-bold leading-snug">{st.stage}</div>
                  <div className="font-read text-xs sm:text-sm mt-1 leading-snug">{st.note}</div>
                </button>
              ))}
            </div>

            <div className="p-2.5 sm:p-3 border-2 border-[var(--ui-border-outer)] bg-[#161422] text-[#95e89a] font-read text-xs sm:text-sm flex items-center gap-2 overflow-x-auto">
              <Terminal className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#ffd166]" />
              <span className="whitespace-nowrap">$ {DEVOPS_WORKFLOW_STEPS[devopsStepIdx].cmd}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-6">
            <div className="pixel-block-3d p-3.5 sm:p-5 space-y-2.5 sm:space-y-3">
              <span className="font-silk text-[11px] sm:text-xs font-bold" style={{ color: 'var(--ui-accent)' }}>
                {EDUCATION.period} · CGPA {EDUCATION.cgpa}
              </span>
              <h3 className="font-pixel text-xs sm:text-sm leading-relaxed">{EDUCATION.institution}</h3>
              <p className="font-read text-sm sm:text-base font-medium">{EDUCATION.degree}</p>
              <div className="space-y-2 pt-2 border-t-2 border-[var(--ui-border-outer)]">
                {EDUCATION.research.map((r) => (
                  <div key={r.title} className="pixel-panel p-2.5 sm:p-3">
                    <div className="font-read text-xs sm:text-sm font-bold leading-snug">{r.title}</div>
                    <div className="font-read text-xs sm:text-sm mt-0.5 sm:mt-1" style={{ color: 'var(--ui-ink-muted)' }}>
                      {r.focus}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pixel-block-3d p-3.5 sm:p-5 space-y-2.5 sm:space-y-3">
              <span className="font-silk text-[11px] sm:text-xs font-bold" style={{ color: 'var(--ui-green)' }}>
                OPEN SOURCE CONTRIBUTION
              </span>
              <h3 className="font-pixel text-xs sm:text-sm leading-relaxed">{OPEN_SOURCE.title}</h3>
              <div className="flex flex-wrap gap-1.5">
                {OPEN_SOURCE.stack.map((t) => (
                  <span key={t} className="pixel-panel px-2 py-0.5 font-read text-[11px] sm:text-xs font-semibold">
                    {t}
                  </span>
                ))}
              </div>
              <ul className="space-y-1.5 sm:space-y-2 pt-2 border-t-2 border-[var(--ui-border-outer)] font-read text-xs sm:text-sm">
                {OPEN_SOURCE.bullets.map((b) => (
                  <li key={b}>• {b}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ===================================================================
            06. OFF THE CLOCK & LIGHTING CONTROL
            =================================================================== */}
        <section className="pixel-block-3d p-3.5 sm:p-6 space-y-3 sm:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <div>
              <span className="font-silk text-[11px] sm:text-xs font-bold" style={{ color: 'var(--ui-accent)' }}>
                06 // OFF THE CLOCK
              </span>
              <h2 className="font-pixel text-sm sm:text-lg mt-1">
                Beyond engineering &amp; late hours.
              </h2>
            </div>

            <button
              type="button"
              onClick={onToggleNight}
              className="pixel-btn pixel-btn-primary px-2.5 py-1.5 sm:px-3 sm:py-2 font-silk text-[10px] sm:text-xs font-bold"
            >
              {isNight ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isNight ? 'DAY LIGHTING' : 'NIGHT LIGHTING'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-4">
            {OFFLINE_INTERESTS.map((item) => (
              <div key={item.title} className="pixel-panel p-3 sm:p-4 space-y-1">
                <div className="font-read text-sm sm:text-base font-bold">{item.title}</div>
                <p className="font-read text-xs sm:text-sm" style={{ color: 'var(--ui-ink-muted)' }}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ===================================================================
            07. RESUME & CONTACT
            =================================================================== */}
        <footer className="pixel-block-3d p-3.5 sm:p-6 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-1">
            <div className="font-pixel text-[11px] sm:text-xs">07 // RESUME &amp; DIRECT CONTACT</div>
            <div className="font-read text-xs sm:text-base break-words">
              {PROFILE.email} · {PROFILE.phone} · {PROFILE.location}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            <a
              href={PROFILE.resumeUrl}
              download={PROFILE.resumeFileName}
              className="pixel-btn pixel-btn-primary px-2.5 py-1.5 sm:px-3.5 sm:py-2 font-silk text-[10px] sm:text-xs font-bold no-underline"
            >
              <Download className="w-3.5 h-3.5" /> DOWNLOAD CV
            </a>
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn px-2.5 py-1.5 sm:px-3.5 sm:py-2 font-silk text-[10px] sm:text-xs font-bold no-underline"
            >
              <ExternalLink className="w-3.5 h-3.5" /> VIEW PDF
            </a>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(PROFILE.email);
                  setCopiedEmail(true);
                  window.setTimeout(() => setCopiedEmail(false), 1800);
                } catch {
                  window.location.href = `mailto:${PROFILE.email}`;
                }
              }}
              className="pixel-btn px-2.5 py-1.5 sm:px-3 sm:py-2 font-silk text-[10px] sm:text-xs font-bold"
            >
              {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedEmail ? 'COPIED' : 'EMAIL'}</span>
            </button>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="pixel-btn px-2.5 py-2 font-silk text-xs font-bold no-underline"
            >
              <Code2 className="w-3.5 h-3.5" />
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="pixel-btn px-2.5 py-2 font-silk text-xs font-bold no-underline"
            >
              <Globe className="w-3.5 h-3.5" />
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              aria-label="Mail"
              className="pixel-btn px-2.5 py-2 font-silk text-xs font-bold no-underline"
            >
              <Mail className="w-3.5 h-3.5" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
