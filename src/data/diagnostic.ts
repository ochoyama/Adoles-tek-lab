export type AnswerChoice = 'A' | 'B' | 'C';
export type AssignedTrack = 'Frontend' | 'Backend' | 'Fullstack';

export interface DiagnosticOption {
  choice: AnswerChoice;
  label: string;
  summaryTag: string;
}

export interface DiagnosticQuestion {
  id: string;
  stepNumber: number;
  category: string;
  prompt: string;
  options: DiagnosticOption[];
}

export interface TrackRecommendationProfile {
  track: AssignedTrack;
  displayName: string;
  duration: string;
  cadence: string;
  coreSkills: string[];
  codeFileName: string;
  codePreview: string;
}

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'work-style',
    stepNumber: 1,
    category: 'Visual vs. Logic',
    prompt: 'What type of work excites you more?',
    options: [
      {
        choice: 'A',
        label: 'Designing visual layouts, smooth animations, and interactive web pages.',
        summaryTag: 'Visual UI & client-side interactivity',
      },
      {
        choice: 'B',
        label: 'Building secure data pipelines, database systems, and server algorithms.',
        summaryTag: 'Data integrity & server-side architecture',
      },
      {
        choice: 'C',
        label: 'Doing both—building complete, end-to-end web applications from scratch.',
        summaryTag: 'End-to-end product engineering',
      },
    ],
  },
  {
    id: 'tooling',
    stepNumber: 2,
    category: 'Tooling & Languages',
    prompt: 'Which tools sound most interesting to learn?',
    options: [
      {
        choice: 'A',
        label: 'HTML, CSS, JavaScript, React, and UI frameworks.',
        summaryTag: 'React, TypeScript & responsive styling',
      },
      {
        choice: 'B',
        label: 'Node.js, Python/Django, SQL databases, REST APIs, and servers.',
        summaryTag: 'Node.js, SQL schemas & REST APIs',
      },
      {
        choice: 'C',
        label: 'The complete modern web stack (React, Node.js, databases, and DevOps).',
        summaryTag: 'Fullstack TypeScript, APIs & deployment',
      },
    ],
  },
  {
    id: 'career-goal',
    stepNumber: 3,
    category: 'Career Goal',
    prompt: 'What is your primary career outcome?',
    options: [
      {
        choice: 'A',
        label: 'Become a UI/Frontend Developer building client-facing web products.',
        summaryTag: 'Frontend Developer career path',
      },
      {
        choice: 'B',
        label: 'Become a Backend Engineer managing data, security, and systems architecture.',
        summaryTag: 'Backend Engineer career path',
      },
      {
        choice: 'C',
        label:
          'Become a Fullstack Engineer or Technical Founder who can build entire software products independently.',
        summaryTag: 'Fullstack Engineer / Technical Founder path',
      },
    ],
  },
];

export const TRACK_PROFILES: Record<AssignedTrack, TrackRecommendationProfile> = {
  Frontend: {
    track: 'Frontend',
    displayName: 'Frontend Track',
    duration: '8 Weeks',
    cadence: '3 live sessions / week',
    coreSkills: [
      'Semantic HTML5, CSS Grid/Flexbox & Tailwind CSS',
      'Modern JavaScript (ES2023) & TypeScript',
      'React Components, Hooks, Routing & State Management',
      'REST API Integration, Accessibility & Performance Audits',
    ],
    codeFileName: 'TrackPreview.tsx',
    codePreview: `export function CourseCard({ title, seats }: CardProps) {
  const [enrolled, setEnrolled] = useState(false);

  return (
    <button
      onClick={() => setEnrolled(true)}
      className="rounded-lg bg-blue-600 px-4 py-2 text-white"
    >
      {enrolled ? 'Seat Reserved' : \`Join \${title} (\${seats} left)\`}
    </button>
  );
}`,
  },
  Backend: {
    track: 'Backend',
    displayName: 'Backend Track',
    duration: '8 Weeks',
    cadence: '3 live sessions / week',
    coreSkills: [
      'Node.js, Express & Python/Django API Design',
      'PostgreSQL Schema Modeling, Joins & Query Indexing',
      'Authentication, Role-Based Access & Input Validation',
      'Automated Testing, Docker & Cloud Server Deployment',
    ],
    codeFileName: 'enroll.controller.ts',
    codePreview: `app.post('/api/v1/enrollments', async (req, res) => {
  const { studentEmail, track } = enrollmentSchema.parse(req.body);
  const record = await db.query(
    'INSERT INTO leads (email, track) VALUES ($1, $2) RETURNING id',
    [studentEmail, track]
  );
  return res.status(201).json({ leadId: record.rows[0].id });
});`,
  },
  Fullstack: {
    track: 'Fullstack',
    displayName: 'Fullstack Track',
    duration: '12 Weeks',
    cadence: '3 live sessions / week + architecture review',
    coreSkills: [
      'React + TypeScript User Interfaces & Component Systems',
      'Node.js REST APIs, Auth & PostgreSQL Data Modeling',
      'Shared Client-Server Validation & Optimistic State Sync',
      'Docker, CI/CD Pipelines & Production Cloud Deployment',
    ],
    codeFileName: 'fullstack-app.ts',
    codePreview: `// Client hook -> Express API -> PostgreSQL persistence
const submitLead = async (payload: IntakeForm) => {
  const res = await fetch('/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json() as Promise<ApplicationReceipt>;
};`,
  },
};

export function evaluateTrack(answers: AnswerChoice[]): AssignedTrack {
  let countA = 0;
  let countB = 0;
  let countC = 0;

  for (const choice of answers) {
    if (choice === 'A') countA += 1;
    if (choice === 'B') countB += 1;
    if (choice === 'C') countC += 1;
  }

  if (countA > countB && countA > countC && countA >= 2) {
    return 'Frontend';
  }
  if (countB > countA && countB > countC && countB >= 2) {
    return 'Backend';
  }
  return 'Fullstack';
}

export function buildFitReasons(track: AssignedTrack, answers: AnswerChoice[]): string[] {
  const q1 = DIAGNOSTIC_QUESTIONS[0].options.find((o) => o.choice === answers[0]);
  const q2 = DIAGNOSTIC_QUESTIONS[1].options.find((o) => o.choice === answers[1]);
  const q3 = DIAGNOSTIC_QUESTIONS[2].options.find((o) => o.choice === answers[2]);

  if (track === 'Frontend') {
    return [
      `Your answers leaned toward visual craft and interactive interfaces (${q1?.summaryTag ?? 'UI engineering'}).`,
      `You selected client-side tooling (${q2?.summaryTag ?? 'React & TypeScript'}) where live visual feedback keeps momentum high.`,
      `This track aligns directly with your goal (${q3?.summaryTag ?? 'Frontend Developer'}) using portfolio-ready UI projects.`,
    ];
  }

  if (track === 'Backend') {
    return [
      `Your preferences favor data modeling, security, and server-side problem solving (${q1?.summaryTag ?? 'Backend logic'}).`,
      `You gravitated toward server languages and databases (${q2?.summaryTag ?? 'Node.js & SQL'}), which form the core of this curriculum.`,
      `This curriculum builds the exact systems foundation required for your target outcome (${q3?.summaryTag ?? 'Backend Engineer'}).`,
    ];
  }

  return [
    `Your selections showed balanced interest across visual interfaces and server logic (${q1?.summaryTag ?? 'end-to-end engineering'}).`,
    `Combining ${q2?.summaryTag ?? 'the complete web stack'} lets you own every layer from database schema to deployed UI.`,
    `Mastering both ends prepares you directly for your goal (${q3?.summaryTag ?? 'Fullstack Engineer / Founder'}) without handoff bottlenecks.`,
  ];
}
