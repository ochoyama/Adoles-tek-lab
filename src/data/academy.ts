export type TrackKey = 'frontend' | 'backend' | 'fullstack';

export interface BenefitItem {
  id: string;
  title: string;
  detail: string;
}

export interface TrackOffering {
  id: TrackKey;
  label: string;
  duration: string;
  cadence: string;
  stack: string;
  summary: string;
  modules: string[];
  capstone: string;
}

export interface DeliverableItem {
  number: string;
  title: string;
  meta: string;
  description: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  track: string;
  outcome: string;
  quote: string;
  imageSrc?: string;
  imageAlt?: string;
}

export const MAIN_BENEFITS: BenefitItem[] = [
  {
    id: 'live-mentorship',
    title: 'Live 1-on-1 & small-group pair programming',
    detail:
      'Debug real code side-by-side with practicing senior engineers instead of guessing through recorded lectures.',
  },
  {
    id: 'structured-tracks',
    title: 'Focused Frontend, Backend, and Fullstack paths',
    detail:
      'Follow a clear weekly syllabus covering UI architecture, relational databases, APIs, and production deployment.',
  },
  {
    id: 'code-reviews',
    title: 'Line-by-line GitHub pull request reviews',
    detail:
      'Graduate with tested, documented repositories built to engineering team standards rather than copy-paste tutorials.',
  },
];

export const TRACK_OFFERINGS: Record<TrackKey, TrackOffering> = {
  frontend: {
    id: 'frontend',
    label: 'Frontend Engineering',
    duration: '8 Weeks',
    cadence: '3 live sessions / week',
    stack: 'HTML5 · CSS3 · TypeScript · React · Tailwind CSS',
    summary:
      'Learn how to build accessible, responsive web interfaces from scratch—mastering state management, asynchronous data fetching, and component architecture.',
    modules: [
      'Semantic HTML, Flexbox, CSS Grid, and responsive layout math',
      'Modern JavaScript & TypeScript types, closures, and async flows',
      'React hooks, component composition, routing, and form validation',
      'Automated UI testing, performance profiling, and live deployment',
    ],
    capstone: 'Interactive SaaS dashboard with real API integration and full keyboard accessibility.',
  },
  backend: {
    id: 'backend',
    label: 'Backend Systems',
    duration: '8 Weeks',
    cadence: '3 live sessions / week',
    stack: 'Node.js · Python/Django · Express · PostgreSQL · REST APIs',
    summary:
      'Design reliable server architectures, normalized SQL schemas, and secure authentication workflows that handle real traffic and edge cases cleanly.',
    modules: [
      'RESTful API design, request validation, and structured error handling',
      'Relational database modeling, SQL indexing, and query optimization',
      'Session & token authentication, role-based access control, and security',
      'Docker containerization, integration tests, and automated CI pipelines',
    ],
    capstone: 'Multi-tenant booking & payments API with PostgreSQL migrations and automated test suite.',
  },
  fullstack: {
    id: 'fullstack',
    label: 'Fullstack Development',
    duration: '12 Weeks',
    cadence: '3 live sessions / week + weekly architecture audit',
    stack: 'React · TypeScript · Node.js · PostgreSQL · Docker',
    summary:
      'Connect polished frontend interfaces directly to production backend services—owning database schema design, API contracts, auth, and cloud deployment.',
    modules: [
      'End-to-end TypeScript architecture shared between client and server',
      'React state synchronization, optimistic updates, and caching patterns',
      'PostgreSQL schema design, transactions, and secure auth boundaries',
      'Cloud deployment, logging, environment secrets, and live debugging',
    ],
    capstone: 'Complete multi-user web application shipped to a live custom domain with CI/CD.',
  },
};

export const DELIVERABLES: DeliverableItem[] = [
  {
    number: '01',
    title: 'Live Tutoring & Pair Programming',
    meta: '3 hours weekly · Recorded for replay',
    description:
      'Every week combines structured concept walkthroughs with live screen-shared coding where your tutor helps you reason through bugs in real time.',
  },
  {
    number: '02',
    title: 'Pull Request Code Reviews',
    meta: '48-hour turnaround · GitHub workflow',
    description:
      'Submit weekly assignments via GitHub branches and receive concrete feedback on naming, edge cases, SQL queries, and component structure.',
  },
  {
    number: '03',
    title: 'Mock Technical Interviews',
    meta: 'Bi-weekly · Frontend, Backend & System Design',
    description:
      'Practice live coding prompts and architecture discussions with honest rubric feedback so technical interviews feel familiar before you apply.',
  },
  {
    number: '04',
    title: 'Deployed Portfolio Capstones',
    meta: '3 shipped projects · Production URLs',
    description:
      'Leave with working frontend, API, and fullstack software running in production—complete with README architecture docs and automated tests.',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'amara',
    name: 'Amara Okafor',
    role: 'Frontend Engineer',
    organization: 'Paystack Partner Studio',
    track: 'Frontend Engineering Track',
    outcome: 'Shipped 3 React apps in 8 weeks',
    quote:
      'Before Adoles tek Lab, I could follow video courses but froze whenever I opened a blank editor. Pairing twice a week on TypeScript and state flow changed how I think through bugs, and I passed my frontend technical screen two months after finishing.',
    imageSrc: '/src/assets/images/student_portrait_amara_1797185036239.jpg',
    imageAlt: 'Portrait of Amara Okafor, Frontend Engineer and Adoles tek Lab graduate',
  },
  {
    id: 'david',
    name: 'David Takahashi',
    role: 'Fullstack Developer',
    organization: 'Kinetix Health Systems',
    track: 'Fullstack Development Track',
    outcome: 'Moved from QA support to Fullstack role in 14 weeks',
    quote:
      'I joined knowing basic HTML and manual QA testing. My tutor walked me through PostgreSQL indexing, Express auth middleware, and connecting it cleanly to React. Having someone review every pull request saved me months of bad habits.',
    imageSrc: '/src/assets/images/student_portrait_david_1797185037058.jpg',
    imageAlt: 'Portrait of David Takahashi, Fullstack Developer and Adoles tek Lab graduate',
  },
  {
    id: 'elena',
    name: 'Elena Morales',
    role: 'Backend Software Engineer',
    organization: 'Northline Logistics',
    track: 'Backend Systems Track',
    outcome: 'Cut API query latency by 62% on capstone project',
    quote:
      'Most bootcamps gloss over databases and error handling. At Adoles tek Lab we spent real sessions profiling slow SQL queries, structuring REST endpoints, and writing integration tests that directly prepared me for my current backend team.',
  },
];
