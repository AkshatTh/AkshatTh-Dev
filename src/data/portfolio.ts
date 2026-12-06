export interface PortfolioSkill {
  id: string;
  name: string;
  slot: 'Languages' | 'Frontend' | 'Backend' | 'Cloud & DB' | 'DevOps & Tools';
  level: number;
  tier: string;
  requires?: string[];
  summary: string;
  usedIn: string[];
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  subtitle: string;
  stack: string[];
  summary: string;
  architectureLayers: Array<{ title: string; detail: string }>;
  bullets: string[];
  githubUrl: string;
}

export type SceneryTheme = 'cityscape' | 'paddy' | 'mall' | 'monster';

export const SCENERY_THEMES: Array<{ id: SceneryTheme; label: string }> = [
  { id: 'cityscape', label: 'CityScape' },
  { id: 'paddy', label: 'Rice Paddy Fields' },
  { id: 'mall', label: 'Multistory Mall' },
  { id: 'monster', label: 'Monster Attack' },
];

export const PROFILE = {
  name: 'Akshat Thakur',
  role: 'Full-Stack Web Developer & DevOps Engineer',
  handle: 'AkshatTh',
  location: 'Chennai, India',
  phone: '+91 7982239126',
  email: 'akshatt.th@gmail.com',
  github: 'https://github.com/AkshatTh',
  linkedin: 'https://www.linkedin.com/in/akshat-thakur-dev/',
  resumeUrl: '/Akshat_Thakur_Resume.pdf',
  resumeFileName: 'Akshat_Thakur_Resume.pdf',
  tagline:
    'Systems-minded full-stack developer building high-concurrency web applications, real-time WebSocket platforms, and automated container infrastructure.',
};

export const HERO_CONSOLE_PRESETS = [
  {
    cmd: '$ whoami',
    lines: [
      'Akshat Thakur — Chennai, India',
      'B.Tech CSE @ SRMIST (9.47 CGPA)',
      'Full-Stack Web + DevOps Engineer',
    ],
  },
  {
    cmd: '$ stack',
    lines: [
      'Frontend : React · Next.js 16 · TypeScript · Tailwind',
      'Backend  : Node.js · Express · Socket.io · Python',
      'Cloud/Ops: Supabase Postgres · MongoDB · Docker · Linux',
    ],
  },
  {
    cmd: '$ devops',
    lines: [
      'Containers: Multi-stage Dockerfiles & layer caching',
      'Backends  : Isolated runtime migration & process control',
      'Workflows : Git branch gates, CI checks & Win32 daemons',
    ],
  },
  {
    cmd: '$ shipped',
    lines: [
      'Printlet     — Cloud-to-Hardware Spooler Platform',
      'ConnectBoard — Sub-100ms Collaborative Whiteboard',
      'GSoC Tracker — Open Source Next.js / TS Contributor',
    ],
  },
];

export const ENGINEERING_PILLARS = [
  {
    tag: '01 · FRONTEND',
    title: 'High-Concurrency Web UI',
    detail: 'React Hooks/Context, Next.js 16 App Router, and VDOM-free Canvas loops.',
    metric: '60 FPS',
  },
  {
    tag: '02 · REAL-TIME',
    title: 'WebSocket Sync Engines',
    detail: 'Socket.io atomic segments and ordered server replay logs under 100ms.',
    metric: '<100 MS',
  },
  {
    tag: '03 · HARDWARE',
    title: 'Cloud-to-Printer Spooling',
    detail: 'Supabase signed buckets, Razorpay HMAC webhooks, and Win32 GDI+ daemons.',
    metric: 'ZERO-TOUCH',
  },
  {
    tag: '04 · DEVOPS',
    title: 'Containerized Pipelines',
    detail: 'Multi-stage Dockerfiles, layer cache tuning, and isolated Linux runtimes.',
    metric: 'ISOLATED',
  },
];

export const DEVOPS_WORKFLOW_STEPS = [
  {
    stage: '01 · Multi-Stage Build',
    cmd: 'FROM node:22-alpine AS builder',
    note: 'Minimal container images with optimized layer caching for rapid builds.',
  },
  {
    stage: '02 · Isolated Runtimes',
    cmd: 'docker compose up --build -d',
    note: 'Migrated backend APIs into reproducible containerized environments.',
  },
  {
    stage: '03 · Autonomous Daemons',
    cmd: 'python spooler.py --gdi --silent',
    note: 'Native background services polling signed cloud storage securely.',
  },
  {
    stage: '04 · Verification Gates',
    cmd: 'npm run build && npm run lint',
    note: 'Automated TypeScript checks, PR reviews, and Agile release workflows.',
  },
];

export const EDUCATION = {
  institution: 'SRM Institute of Science and Technology (SRMIST)',
  location: 'Chennai, India',
  degree: 'B.Tech in Computer Science and Engineering',
  period: '2024 – Present',
  cgpa: '9.47',
  research: [
    {
      title: 'The Role of Artificial Intelligence in Oncological Imaging',
      focus: 'Medical vision diagnostics, tumor segmentation, and clinical AI decision support.',
    },
    {
      title: 'A Hybrid Engine for Fast Autocompletion and Semantic Accuracy',
      focus: 'Combining low-latency prefix tries with semantic neural ranking models.',
    },
  ],
};

export const OPEN_SOURCE = {
  title: 'GSoC Organizations Tracker',
  stack: ['Next.js', 'TypeScript', 'Tailwind CSS'],
  bullets: [
    'Engineered a responsive sidebar for the main Organization page for smoother navigation.',
    'Implemented dynamic TypeScript filtering and sorting logic across large org datasets.',
    'Collaborated through maintainer code reviews to adhere strictly to repository TS standards.',
  ],
};

export const SKILLS: PortfolioSkill[] = [
  {
    id: 'ts',
    name: 'TypeScript',
    slot: 'Languages',
    level: 92,
    tier: 'Core',
    summary: 'End-to-end static contracts across UI trees, API routes, and filter pipelines.',
    usedIn: ['GSoC Tracker', 'Printlet'],
  },
  {
    id: 'js',
    name: 'JavaScript (ES6+)',
    slot: 'Languages',
    level: 94,
    tier: 'Core',
    summary: 'Async event loops, 60fps HTML5 Canvas rendering, and browser runtime optimization.',
    usedIn: ['ConnectBoard', 'Interactive UI'],
  },
  {
    id: 'python',
    name: 'Python',
    slot: 'Languages',
    level: 86,
    tier: 'Backend',
    summary: 'Autonomous Win32 hardware spooler daemons, PDF processing, and RAG tooling.',
    usedIn: ['Printlet', 'Research'],
  },
  {
    id: 'cpp',
    name: 'C++ & SQL',
    slot: 'Languages',
    level: 83,
    tier: 'Systems',
    summary: 'Algorithmic data structures and relational schema design for ACID workloads.',
    usedIn: ['SRMIST DSA', 'PostgreSQL'],
  },
  {
    id: 'react',
    name: 'React & Next.js 16',
    slot: 'Frontend',
    level: 93,
    tier: 'Primary',
    requires: ['ts'],
    summary: 'Hooks, Context API, App Router SSR portals, and responsive dashboard UIs.',
    usedIn: ['Printlet', 'GSoC Tracker'],
  },
  {
    id: 'canvas',
    name: 'HTML5 Canvas API',
    slot: 'Frontend',
    level: 90,
    tier: 'Graphics',
    requires: ['js'],
    summary: 'Bypassing Virtual DOM reconciliation for sub-frame 2D rendering.',
    usedIn: ['ConnectBoard', 'Overworld Engine'],
  },
  {
    id: 'tailwind',
    name: 'Tailwind · Redux · Vite',
    slot: 'Frontend',
    level: 89,
    tier: 'UI Stack',
    requires: ['react'],
    summary: 'Scalable component styling systems and predictable client-side state.',
    usedIn: ['Printlet', 'GSoC Tracker'],
  },
  {
    id: 'node',
    name: 'Node.js & Express.js',
    slot: 'Backend',
    level: 91,
    tier: 'API',
    requires: ['js'],
    summary: 'RESTful backend architecture, JWT authentication, and HMAC webhook handlers.',
    usedIn: ['ConnectBoard', 'Printlet'],
  },
  {
    id: 'socketio',
    name: 'Socket.io & WebSockets',
    slot: 'Backend',
    level: 88,
    tier: 'Real-Time',
    requires: ['node'],
    summary: 'Sub-100ms bidirectional room synchronization with race-free state replay.',
    usedIn: ['ConnectBoard'],
  },
  {
    id: 'supabase',
    name: 'Supabase (Postgres & RLS)',
    slot: 'Cloud & DB',
    level: 88,
    tier: 'Database',
    requires: ['cpp'],
    summary: 'PostgreSQL schemas, Row-Level Security, signed private storage, and Service-Role admin.',
    usedIn: ['Printlet'],
  },
  {
    id: 'mongo',
    name: 'PostgreSQL / MongoDB',
    slot: 'Cloud & DB',
    level: 85,
    tier: 'Storage',
    requires: ['node'],
    summary: 'Persistent financial metrics, queue state, and flexible document storage.',
    usedIn: ['Printlet', 'Backend APIs'],
  },
  {
    id: 'docker',
    name: 'Docker & Containers',
    slot: 'DevOps & Tools',
    level: 87,
    tier: 'Infra',
    requires: ['node'],
    summary: 'Multi-stage Dockerfiles, image minimization, layer caching, and cross-platform reliability.',
    usedIn: ['Backend APIs', 'Deployments'],
  },
  {
    id: 'linux',
    name: 'Linux · Git · Postman',
    slot: 'DevOps & Tools',
    level: 86,
    tier: 'Workflow',
    requires: ['docker'],
    summary: 'Process automation, version control workflows, API diagnostics, and NPM tooling.',
    usedIn: ['Printlet', 'Open Source'],
  },
];

export const PROJECTS: PortfolioProject[] = [
  {
    id: 'printlet',
    title: 'Printlet',
    category: 'FEATURED SYSTEM · DISTRIBUTED CLOUD-HARDWARE',
    subtitle: 'Next.js 16 Portal & Autonomous Windows Print Daemon',
    stack: ['Next.js 16', 'TypeScript', 'Supabase', 'Razorpay API', 'Python', 'PDF-lib'],
    summary:
      'Asynchronous platform bridging a student web portal with remote Windows printers via signed cloud queues.',
    architectureLayers: [
      {
        title: '01 · Ingestion & Pricing',
        detail: 'PDF-lib & binary stream inspection with sub-linear dynamic volume pricing.',
      },
      {
        title: '02 · Signed Cloud Vault',
        detail: 'Supabase private buckets + Service-Role admin API bypassing RLS for queue control.',
      },
      {
        title: '03 · Razorpay HMAC',
        detail: 'Cryptographic webhook signature verification prior to printer dispatch.',
      },
      {
        title: '04 · Native Win32 Spooler',
        detail: 'Python GDI+ graphics rendering, JPEG-to-PDF conversion, and SumatraPDF silent print.',
      },
    ],
    bullets: [
      'Multi-format ingestion using PDF-lib and binary inspection for PDF, DOCX, and image files.',
      'Razorpay cryptographic webhooks paired with an admin dashboard powered by Supabase Service-Role.',
      'Resilient Python hardware daemon with GDI+ rendering and zero-touch SumatraPDF fulfillment.',
    ],
    githubUrl: 'https://github.com/AkshatTh',
  },
  {
    id: 'connectboard',
    title: 'ConnectBoard',
    category: 'REAL-TIME APPLICATION · WEBSOCKETS',
    subtitle: 'Sub-100ms Collaborative Canvas & Replay Engine',
    stack: ['React', 'Node.js', 'Express.js', 'Socket.io', 'HTML5 Canvas'],
    summary:
      'Low-latency multi-user whiteboard eliminating race conditions through atomic segments and ordered history.',
    architectureLayers: [
      {
        title: '01 · Atomic Line Segments',
        detail: 'Eliminates concurrent multi-user drawing races across rooms.',
      },
      {
        title: '02 · Single-Source History',
        detail: 'Server-side ordered log replays exact canvas state for late joiners.',
      },
      {
        title: '03 · Direct Canvas API',
        detail: 'Bypasses React Virtual DOM re-renders for sustained 60fps stroke fluidity.',
      },
    ],
    bullets: [
      'Sub-100ms WebSocket synchronization with conflict-free atomic line segments.',
      'Server-side ordered event history log serving as a single source of truth for late joiners.',
      'Direct HTML5 Canvas API drawing path avoiding React Virtual DOM overhead.',
    ],
    githubUrl: 'https://github.com/AkshatTh',
  },
];

export const OFFLINE_INTERESTS = [
  {
    title: 'Late-Night Systems Focus',
    detail: 'Deep backend debugging and architecture design during quiet late-night hours.',
  },
  {
    title: 'Cooking & Scratch Meals',
    detail: 'Precision prep and slow-simmered dishes off the keyboard.',
  },
  {
    title: 'Responsive 2D & Indie Games',
    detail: 'Studying frame-paced controls and retro pixel visual craft.',
  },
];
