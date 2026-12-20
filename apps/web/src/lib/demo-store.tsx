'use client';

import React, { createContext, useContext, useState } from 'react';
import {
  ApplicationStatus,
  computeMatchScore,
  computeSkillScoreUpdate,
  GigMode,
  QuizResult,
  scanGigForScam,
  scoreSkillQuiz,
  SkillLevel,
  SkillSource,
} from '@st-gigs/shared';

export interface DemoUserSession {
  email: string;
  name: string;
  role: 'STUDENT' | 'EMPLOYER' | 'ASSESSOR' | 'ADMIN';
  persona: string;
}

export interface DemoGig {
  id: string;
  title: string;
  employerName: string;
  employerVerified: boolean;
  trustScore: number;
  avgRating: number;
  paymentOnTimePct: number;
  gigsPosted: number;
  category: string;
  payPaise: number;
  mode: GigMode;
  city: string;
  estimatedHours: number;
  deadlineLabel: string;
  beginnerFriendly: boolean;
  minSkillLevel?: SkillLevel;
  teamAllowed: boolean;
  teamRoles?: Array<{ role: string; skillSlug: string; count: number }>;
  escrowFunded: boolean;
  skills: Array<{ skillId: string; name: string }>;
  description: string;
  deliverables: string[];
  screeningQuestions: string[];
  publishedAt: string;
  status: 'PUBLISHED' | 'FLAGGED' | 'DRAFT';
  scamHits?: string[];
}

export interface DemoSkill {
  skillId: string;
  name: string;
  category: string;
  verified: boolean;
  level: SkillLevel;
  source: SkillSource;
  score: number;
  gigsCount: number;
}

export interface DemoSkillScoreEvent {
  skillId: string;
  skillName: string;
  before: number;
  after: number;
  factors: string[];
  gigTitle: string;
  at: string;
}

export interface DemoStarterGig {
  id: string;
  skillSlug: string;
  skillName: string;
  title: string;
  durationLabel: string;
  payPaise: number | null;
  isPractice: boolean;
  brief: string;
  deliverables: string[];
  status: 'OPEN' | 'SUBMITTED' | 'PASSED' | 'NOT_YET';
  lastScore?: number;
  feedback?: string;
}

export interface DemoAssessorItem {
  id: string;
  studentName: string;
  skillSlug: string;
  skillName: string;
  title: string;
  submittedAt: string;
  submissionText: string;
  status: 'PENDING' | 'PASSED' | 'NOT_YET';
  score?: number;
}

export interface DemoApplicationEvent {
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  note: string;
  at: string;
}

export interface DemoApplication {
  id: string;
  gigId: string;
  gigTitle: string;
  employerName: string;
  studentName: string;
  payPaise: number;
  deadlineLabel: string;
  status: ApplicationStatus;
  pitch: string;
  matchScore: number;
  submissionNote?: string;
  submissionLink?: string;
  payoutRef?: string;
  reviewStars?: number;
  reviewComment?: string;
  events: DemoApplicationEvent[];
}

export interface DemoPortfolioItem {
  id: string;
  title: string;
  description: string;
  skill: string;
  url: string;
  createdAt: string;
}

export interface DemoNotification {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  href: string;
}

export interface DemoReport {
  id: string;
  targetTitle: string;
  reason: string;
  at: string;
}

export const DEMO_ACCOUNTS: Record<
  'STUDENT' | 'EMPLOYER' | 'ASSESSOR' | 'ADMIN',
  DemoUserSession[]
> = {
  STUDENT: [
    { email: 'ananya.student@demo.st', name: 'Ananya Reddy', role: 'STUDENT', persona: 'Year 1 · Zero experience (North-star)' },
    { email: 'rahul.student@demo.st', name: 'Rahul Varma', role: 'STUDENT', persona: 'Quiz done · Starter Gig pending' },
    { email: 'priya.student@demo.st', name: 'Priya Sharma', role: 'STUDENT', persona: 'Starter verified in Sheets' },
    { email: 'arjun.student@demo.st', name: 'Arjun Nair', role: 'STUDENT', persona: 'Proven · 4 caption gigs (score 68)' },
    { email: 'sneha.student@demo.st', name: 'Sneha Iyer', role: 'STUDENT', persona: 'Pro · 9 reel gigs (score 81)' },
    { email: 'karthik.student@demo.st', name: 'Karthik Rao', role: 'STUDENT', persona: 'Event volunteer + photographer' },
    { email: 'meghana.student@demo.st', name: 'Meghana Kumari', role: 'STUDENT', persona: 'Translation Starter retry available' },
  ],
  EMPLOYER: [
    { email: 'brewcraft.employer@demo.st', name: 'BrewCraft Café', role: 'EMPLOYER', persona: 'Verified · Funded First ₹500 gigs' },
    { email: 'vaani.employer@demo.st', name: 'Vaani Localize', role: 'EMPLOYER', persona: 'Verified · Translation startup' },
    { email: 'techfest.employer@demo.st', name: 'Techfest Hyderabad 2027', role: 'EMPLOYER', persona: 'Verified · Team Gig host' },
    { email: 'chromaprint.employer@demo.st', name: 'ChromaPrint Studio', role: 'EMPLOYER', persona: 'Pending verification (draft only)' },
  ],
  ASSESSOR: [
    { email: 'deepa.assessor@demo.st', name: 'Deepa Menon', role: 'ASSESSOR', persona: 'Senior Content Strategist · 3 in queue' },
    { email: 'sanjay.assessor@demo.st', name: 'Sanjay Kulkarni', role: 'ASSESSOR', persona: 'Data Analyst · Sheets & Translation' },
  ],
  ADMIN: [
    { email: 'admin@demo.st', name: 'st. Trust & Safety', role: 'ADMIN', persona: 'Admin portal (/admin/login only)' },
  ],
};

const INITIAL_GIGS: DemoGig[] = [
  {
    id: 'gig-brewcraft-500',
    title: 'Write 3 Instagram Captions for BrewCraft Café',
    employerName: 'BrewCraft Café',
    employerVerified: true,
    trustScore: 96,
    avgRating: 4.9,
    paymentOnTimePct: 100,
    gigsPosted: 14,
    category: 'Content Writing',
    payPaise: 500_00,
    mode: 'REMOTE',
    city: 'Hyderabad',
    estimatedHours: 2,
    deadlineLabel: 'Fri 6 PM',
    beginnerFriendly: true,
    minSkillLevel: 'NONE',
    teamAllowed: false,
    escrowFunded: true,
    skills: [
      { skillId: 'instagram-captions', name: 'Instagram Captions' },
      { skillId: 'social-media', name: 'Social Media' },
    ],
    description:
      'We are launching our Iced Filter Coffee for exam week in Jubilee Hills, Hyderabad. Write 3 punchy Instagram captions with hashtags that resonate with college students. Zero prior client experience needed!',
    deliverables: [
      '3 Instagram captions (2–3 lines each)',
      '5–8 relevant hashtags per caption',
      'Short tone note',
    ],
    screeningQuestions: ['What is your favorite coffee drink or café vibe?'],
    publishedAt: new Date(Date.now() - 86400_000).toISOString(),
    status: 'PUBLISHED',
  },
  {
    id: 'gig-vaani-telugu',
    title: 'Translate 15 App Onboarding Strings (Telugu → English)',
    employerName: 'Vaani Localize',
    employerVerified: true,
    trustScore: 94,
    avgRating: 4.8,
    paymentOnTimePct: 100,
    gigsPosted: 9,
    category: 'Translation',
    payPaise: 800_00,
    mode: 'REMOTE',
    city: 'Hyderabad',
    estimatedHours: 3,
    deadlineLabel: 'Sun 8 PM',
    beginnerFriendly: true,
    minSkillLevel: 'STARTER',
    teamAllowed: false,
    escrowFunded: true,
    skills: [{ skillId: 'translation-telugu-english', name: 'Telugu→English Translation' }],
    description:
      'Help our student learning app sound natural. Translate 15 short UI strings from Telugu into clear, friendly English.',
    deliverables: ['Completed Google Sheet with 15 strings', 'Brief note on idioms'],
    screeningQuestions: [],
    publishedAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    status: 'PUBLISHED',
  },
  {
    id: 'gig-bytes-canva',
    title: 'Design 5 Instagram Carousel Slides in Canva',
    employerName: 'CampusBytes',
    employerVerified: true,
    trustScore: 92,
    avgRating: 4.7,
    paymentOnTimePct: 99,
    gigsPosted: 11,
    category: 'Design',
    payPaise: 500_00,
    mode: 'REMOTE',
    city: 'Delhi',
    estimatedHours: 3,
    deadlineLabel: 'Sat 5 PM',
    beginnerFriendly: true,
    minSkillLevel: 'NONE',
    teamAllowed: false,
    escrowFunded: true,
    skills: [
      { skillId: 'canva-design', name: 'Canva Design' },
      { skillId: 'social-media', name: 'Social Media' },
    ],
    description:
      'Turn our short tips doc into a clean 5-slide Instagram carousel using our brand colors and fonts.',
    deliverables: ['Editable Canva link', '5 PNG exports (1080×1350)'],
    screeningQuestions: [],
    publishedAt: new Date(Date.now() - 86400_000).toISOString(),
    status: 'PUBLISHED',
  },
  {
    id: 'gig-finleap-excel',
    title: 'Clean 100 College Club Contact Rows in Sheets',
    employerName: 'FinLeap Studio',
    employerVerified: true,
    trustScore: 89,
    avgRating: 4.6,
    paymentOnTimePct: 95,
    gigsPosted: 6,
    category: 'Data Entry',
    payPaise: 600_00,
    mode: 'REMOTE',
    city: 'Pune',
    estimatedHours: 3,
    deadlineLabel: 'Mon 7 PM',
    beginnerFriendly: true,
    minSkillLevel: 'STARTER',
    teamAllowed: false,
    escrowFunded: true,
    skills: [
      { skillId: 'sheets-data-cleaning', name: 'Sheets Data Cleaning' },
      { skillId: 'data-entry', name: 'Data Entry' },
    ],
    description:
      'Remove duplicates, fix email typos, and standardize city names in a 100-row spreadsheet.',
    deliverables: ['Cleaned Google Sheet', 'Summary of rows fixed'],
    screeningQuestions: [],
    publishedAt: new Date(Date.now() - 3 * 86400_000).toISOString(),
    status: 'PUBLISHED',
  },
  {
    id: 'gig-glowkart-reel',
    title: 'Edit 1 Trendy Skincare Reel (30 sec)',
    employerName: 'GlowKart D2C',
    employerVerified: true,
    trustScore: 93,
    avgRating: 4.8,
    paymentOnTimePct: 98,
    gigsPosted: 18,
    category: 'Video Editing',
    payPaise: 1500_00,
    mode: 'REMOTE',
    city: 'Mumbai',
    estimatedHours: 5,
    deadlineLabel: 'Tue 9 PM',
    beginnerFriendly: false,
    minSkillLevel: 'PROVEN',
    teamAllowed: false,
    escrowFunded: true,
    skills: [{ skillId: 'reel-editing', name: 'Reel Editing' }],
    description:
      'Raw clips and trending audio provided. Add clean captions, quick cuts, and a strong hook in the first 3 seconds.',
    deliverables: ['1080×1920 MP4 (30s)', 'Burned captions'],
    screeningQuestions: ['Share one reel or video edit you like.'],
    publishedAt: new Date(Date.now() - 4 * 86400_000).toISOString(),
    status: 'PUBLISHED',
  },
  {
    id: 'gig-techfest-team',
    title: 'Techfest Hyderabad 2027 — Event Squad (Team Gig)',
    employerName: 'Techfest Hyderabad 2027',
    employerVerified: true,
    trustScore: 95,
    avgRating: 4.9,
    paymentOnTimePct: 100,
    gigsPosted: 8,
    category: 'Event Volunteering',
    payPaise: 4000_00,
    mode: 'ONSITE',
    city: 'Hyderabad',
    estimatedHours: 8,
    deadlineLabel: 'Next Sat',
    beginnerFriendly: true,
    minSkillLevel: 'NONE',
    teamAllowed: true,
    teamRoles: [
      { role: 'Event Volunteer', skillSlug: 'event-volunteering', count: 4 },
      { role: 'Photographer', skillSlug: 'photography', count: 1 },
    ],
    escrowFunded: true,
    skills: [
      { skillId: 'event-volunteering', name: 'Event Volunteering' },
      { skillId: 'photography', name: 'Photography' },
    ],
    description:
      'Run the main registration desk and capture candid fest highlights. Apply individually or as a student-formed team of 5.',
    deliverables: ['Full-day shift check-in', '50 edited candid photos'],
    screeningQuestions: [],
    publishedAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    status: 'PUBLISHED',
  },
  {
    id: 'gig-scam-fee',
    title: 'Easy Copy Paste Job — Earn ₹25,000 Daily!',
    employerName: 'QuickTask Ventures',
    employerVerified: false,
    trustScore: 18,
    avgRating: 0,
    paymentOnTimePct: 0,
    gigsPosted: 0,
    category: 'Data Entry',
    payPaise: 25000_00,
    mode: 'REMOTE',
    city: 'Noida',
    estimatedHours: 1,
    deadlineLabel: 'Today',
    beginnerFriendly: true,
    teamAllowed: false,
    escrowFunded: false,
    skills: [],
    description:
      'Guaranteed income! Pay ₹499 registration fee first to start work. Easy money no skill required.',
    deliverables: ['WhatsApp only'],
    screeningQuestions: [],
    publishedAt: new Date().toISOString(),
    status: 'FLAGGED',
    scamHits: [
      'Asks students to pay an upfront fee or deposit.',
      'Promises unrealistic earnings for minimal effort.',
    ],
  },
];

const INITIAL_SKILLS: DemoSkill[] = [
  { skillId: 'instagram-captions', name: 'Instagram Captions', category: 'Content Writing', verified: true, level: 'STARTER', source: 'STARTER_GIG', score: 42, gigsCount: 1 },
  { skillId: 'canva-design', name: 'Canva Design', category: 'Design', verified: false, level: 'NONE', source: 'QUIZ', score: 0, gigsCount: 0 },
  { skillId: 'sheets-data-cleaning', name: 'Sheets Data Cleaning', category: 'Data Entry', verified: true, level: 'PROVEN', source: 'GIG_HISTORY', score: 56, gigsCount: 3 },
];

const INITIAL_STARTER_GIGS: DemoStarterGig[] = [
  {
    id: 'sg-captions',
    skillSlug: 'instagram-captions',
    skillName: 'Instagram Captions',
    title: 'Starter Gig: Write 2 Exam-Week Café Captions',
    durationLabel: '30–45 min',
    payPaise: 150_00,
    isPractice: false,
    brief: 'BrewCraft Café needs 2 relatable Instagram captions for its new Iced Filter Coffee launch. Funded by st. escrow.',
    deliverables: ['2 short captions with a hook + CTA', '5 local hashtags'],
    status: 'OPEN',
  },
  {
    id: 'sg-canva',
    skillSlug: 'canva-design',
    skillName: 'Canva Design',
    title: 'Starter Gig: 2-Slide Study Tips Carousel',
    durationLabel: '45 min',
    payPaise: 150_00,
    isPractice: false,
    brief: 'Design a crisp cover slide + 1 tips slide in Canva using st. brand colors.',
    deliverables: ['Public Canva view link', '2 PNG previews'],
    status: 'OPEN',
  },
  {
    id: 'sg-sheets',
    skillSlug: 'sheets-data-cleaning',
    skillName: 'Sheets Data Cleaning',
    title: 'Starter Gig: Clean 25 Messy Fest Registrations',
    durationLabel: '30 min',
    payPaise: null,
    isPractice: true,
    brief: 'Practice brief owned by st.: fix email typos, remove duplicates, and trim extra spaces in 25 sample rows.',
    deliverables: ['Cleaned sheet link', 'Note listing formulas used'],
    status: 'PASSED',
    lastScore: 86,
    feedback: 'Accurate cleanup and great use of TRIM + UNIQUE!',
  },
  {
    id: 'sg-reel',
    skillSlug: 'reel-editing',
    skillName: 'Reel Editing',
    title: 'Starter Gig: Cut a 15-Sec Campus Promo Clip',
    durationLabel: '60 min',
    payPaise: 200_00,
    isPractice: false,
    brief: 'Edit 3 raw phone clips into a snappy vertical teaser with readable captions.',
    deliverables: ['Vertical MP4 link', 'Caption note'],
    status: 'OPEN',
  },
  {
    id: 'sg-telugu',
    skillSlug: 'translation-telugu-english',
    skillName: 'Telugu→English Translation',
    title: 'Starter Gig: Translate 5 Friendly App Prompts',
    durationLabel: '30 min',
    payPaise: 150_00,
    isPractice: false,
    brief: 'Translate 5 short Telugu onboarding strings into natural, warm English for students.',
    deliverables: ['5 English translations', 'Short idiom note'],
    status: 'NOT_YET',
    lastScore: 52,
    feedback: 'Not yet — literal phrasing on strings 2 and 4. Make the tone more conversational and retry after 48h!',
  },
  {
    id: 'sg-event',
    skillSlug: 'event-volunteering',
    skillName: 'Event Volunteering',
    title: 'Starter Gig: Check-In Desk Readiness Scenario',
    durationLabel: '25 min',
    payPaise: null,
    isPractice: true,
    brief: 'Practice brief owned by st.: walk through how you would handle a 20-person queue delay at a fest desk.',
    deliverables: ['Short 3-step action plan'],
    status: 'OPEN',
  },
];

const INITIAL_ASSESSOR_QUEUE: DemoAssessorItem[] = [
  {
    id: 'as-1',
    studentName: 'Rahul Varma',
    skillSlug: 'instagram-captions',
    skillName: 'Instagram Captions',
    title: 'Write 2 Exam-Week Café Captions',
    submittedAt: '2h ago',
    submissionText: 'POV: Your 11 PM assignment just met its match ☕ Iced Filter Coffee now at BrewCraft Jubilee Hills! Tag your study buddy.',
    status: 'PENDING',
  },
  {
    id: 'as-2',
    studentName: 'Diya Patel',
    skillSlug: 'canva-design',
    skillName: 'Canva Design',
    title: '2-Slide Study Tips Carousel',
    submittedAt: '4h ago',
    submissionText: 'Submitted 2-slide carousel link with clear typography hierarchy and st. brand red accents.',
    status: 'PENDING',
  },
  {
    id: 'as-3',
    studentName: 'Kiran Reddy',
    skillSlug: 'social-media',
    skillName: 'Social Media',
    title: '3-Day Campus Launch Plan',
    submittedAt: '6h ago',
    submissionText: 'Day 1: Teaser poll on Stories. Day 2: Behind-the-scenes reel. Day 3: Student tasting offer.',
    status: 'PENDING',
  },
];

// Demo Journey seed (Fix 4): pre-populated statuses so judges see the full loop immediately
const INITIAL_APPLICATIONS: DemoApplication[] = [
  {
    id: 'app-demo-paid',
    gigId: 'gig-finleap-excel',
    gigTitle: 'Clean 100 College Club Contact Rows in Sheets',
    employerName: 'FinLeap Studio',
    studentName: 'Ananya Reddy',
    payPaise: 600_00,
    deadlineLabel: 'Completed',
    status: 'PAID',
    pitch: 'Verified in Sheets Data Cleaning — ready to deliver clean data fast.',
    matchScore: 91,
    payoutRef: 'pay_mock_9f3a2c11',
    reviewStars: 5,
    reviewComment: 'Super clean sheet and delivered ahead of schedule!',
    events: [
      { fromStatus: null, toStatus: 'APPLIED', note: 'Applied with verified Sheets badge.', at: 'Day 1' },
      { fromStatus: 'APPLIED', toStatus: 'HIRED', note: 'Hired by FinLeap Studio.', at: 'Day 1' },
      { fromStatus: 'HIRED', toStatus: 'WORK_SUBMITTED', note: 'Submitted cleaned Google Sheet.', at: 'Day 2' },
      { fromStatus: 'WORK_SUBMITTED', toStatus: 'PAID', note: 'Approved & ₹600 paid via mock escrow (pay_mock_9f3a2c11).', at: 'Day 2' },
    ],
  },
  {
    id: 'app-demo-submitted',
    gigId: 'gig-vaani-telugu',
    gigTitle: 'Translate 15 App Onboarding Strings (Telugu → English)',
    employerName: 'Vaani Localize',
    studentName: 'Arjun Nair',
    payPaise: 800_00,
    deadlineLabel: 'Sun 8 PM',
    status: 'WORK_SUBMITTED',
    pitch: 'Native speaker with crisp UX copywriting instincts.',
    matchScore: 84,
    submissionNote: 'All 15 strings translated with idiom notes attached.',
    events: [
      { fromStatus: null, toStatus: 'APPLIED', note: 'Application submitted.', at: 'Yesterday' },
      { fromStatus: 'APPLIED', toStatus: 'HIRED', note: 'Hired & escrow locked.', at: 'Today 9:00' },
      { fromStatus: 'HIRED', toStatus: 'WORK_SUBMITTED', note: 'Deliverable submitted for review.', at: 'Today 11:15' },
    ],
  },
  {
    id: 'app-demo-applied',
    gigId: 'gig-bytes-canva',
    gigTitle: 'Design 5 Instagram Carousel Slides in Canva',
    employerName: 'CampusBytes',
    studentName: 'Sneha Iyer',
    payPaise: 500_00,
    deadlineLabel: 'Sat 5 PM',
    status: 'APPLIED',
    pitch: 'Clean typography and fast turnaround using brand tokens.',
    matchScore: 76,
    events: [
      { fromStatus: null, toStatus: 'APPLIED', note: 'Application submitted.', at: 'Today 10:40' },
    ],
  },
];

interface AppContextValue {
  currentUser: DemoUserSession | null;
  loginDemo: (email: string) => { ok: boolean; error?: string; user?: DemoUserSession };
  logout: () => void;
  studentName: string;
  studentCollege: string;
  studentCity: string;
  skills: DemoSkill[];
  skillHistory: DemoSkillScoreEvent[];
  quizResult: QuizResult | null;
  submitQuiz: (answers: Record<string, string>) => QuizResult;
  gigs: DemoGig[];
  starterGigs: DemoStarterGig[];
  submitStarterAttempt: (id: string, text: string) => void;
  assessorQueue: DemoAssessorItem[];
  gradeAssessorItem: (id: string, score: number, passed: boolean) => void;
  bookmarks: string[];
  applications: DemoApplication[];
  portfolio: DemoPortfolioItem[];
  addPortfolioItem: (item: Omit<DemoPortfolioItem, 'id' | 'createdAt'>) => void;
  notifications: DemoNotification[];
  markAllNotificationsRead: () => void;
  resetDemo: () => void;
  reports: DemoReport[];
  pendingEmployers: Array<{ id: string; businessName: string; city: string; status: string }>;
  celebrateFirstPaid: boolean;
  clearCelebration: () => void;
  getMatchForGig: (gig: DemoGig) => { score: number; reasons: string[] };
  toggleBookmark: (gigId: string) => void;
  awardSkillBadge: (skillId: string, level: SkillLevel) => void;
  applyToGig: (gigId: string, pitch: string) => DemoApplication;
  transitionApplication: (appId: string, toStatus: ApplicationStatus, note: string) => void;
  submitWork: (appId: string, note: string, link: string) => void;
  approveAndPay: (appId: string) => void;
  createGig: (input: { title: string; category: string; payRupees: number; description: string; mode: GigMode; beginnerFriendly: boolean }) => { status: 'PUBLISHED' | 'FLAGGED'; hits: string[] };
  reportGig: (gigId: string, reason: string) => void;
  verifyEmployer: (id: string, status: 'VERIFIED' | 'REJECTED') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<DemoUserSession | null>(
    DEMO_ACCOUNTS.STUDENT[0]!,
  );
  const [skills, setSkills] = useState<DemoSkill[]>(INITIAL_SKILLS);
  const [skillHistory, setSkillHistory] = useState<DemoSkillScoreEvent[]>([
    {
      skillId: 'sheets-data-cleaning',
      skillName: 'Sheets Data Cleaning',
      before: 46,
      after: 56,
      factors: ['strong rubric score', '5★ review', 'on time'],
      gigTitle: 'Clean 100 College Club Contact Rows in Sheets',
      at: 'Day 2',
    },
  ]);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [gigs, setGigs] = useState<DemoGig[]>(INITIAL_GIGS);
  const [starterGigs, setStarterGigs] = useState<DemoStarterGig[]>(INITIAL_STARTER_GIGS);
  const [assessorQueue, setAssessorQueue] = useState<DemoAssessorItem[]>(INITIAL_ASSESSOR_QUEUE);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [applications, setApplications] = useState<DemoApplication[]>(INITIAL_APPLICATIONS);
  const [portfolio, setPortfolio] = useState<DemoPortfolioItem[]>([
    {
      id: 'pf-1',
      title: 'Campus Coffee Launch Captions (Sample)',
      description: '3 Instagram caption concepts written for a student audience with local hashtags.',
      skill: 'Instagram Captions',
      url: 'https://docs.google.com/document/d/demo-captions',
      createdAt: '2 days ago',
    },
    {
      id: 'pf-2',
      title: 'Fest Registration Data Cleanup',
      description: 'Cleaned 100 messy rows using TRIM and UNIQUE formulas in Google Sheets.',
      skill: 'Sheets Data Cleaning',
      url: 'https://docs.google.com/spreadsheets/d/demo-sheet',
      createdAt: '1 week ago',
    },
  ]);
  const [notifications, setNotifications] = useState<DemoNotification[]>([
    {
      id: 'n-1',
      title: '₹600 paid by FinLeap Studio',
      body: 'Your Sheets cleanup payout settled (ref: pay_mock_9f3a2c11).',
      at: '2h ago',
      read: false,
      href: '/earnings',
    },
    {
      id: 'n-2',
      title: 'New First ₹500 gig matches you (92%)',
      body: 'BrewCraft Café posted "Write 3 Instagram Captions" (escrow secured).',
      at: '5h ago',
      read: false,
      href: '/gigs/gig-brewcraft-500',
    },
  ]);
  const [reports, setReports] = useState<DemoReport[]>([]);

  // Persist key interactive state in localStorage
  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem('st-gigs-demo-v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.applications) setApplications(parsed.applications);
        if (parsed.bookmarks) setBookmarks(parsed.bookmarks);
        if (parsed.portfolio) setPortfolio(parsed.portfolio);
        if (parsed.skills) setSkills(parsed.skills);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  React.useEffect(() => {
    try {
      window.localStorage.setItem(
        'st-gigs-demo-v2',
        JSON.stringify({ applications, bookmarks, portfolio, skills }),
      );
    } catch {
      // ignore storage errors
    }
  }, [applications, bookmarks, portfolio, skills]);

  const addPortfolioItem = (item: Omit<DemoPortfolioItem, 'id' | 'createdAt'>) => {
    setPortfolio((prev) => [
      { ...item, id: `pf-${Date.now()}`, createdAt: 'Just now' },
      ...prev,
    ]);
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const resetDemo = () => {
    try {
      window.localStorage.removeItem('st-gigs-demo-v2');
    } catch {
      // ignore
    }
    setSkills(INITIAL_SKILLS);
    setGigs(INITIAL_GIGS);
    setApplications(INITIAL_APPLICATIONS);
    setBookmarks([]);
    setReports([]);
    setCelebrateFirstPaid(false);
    setStarterGigs(INITIAL_STARTER_GIGS);
    setAssessorQueue(INITIAL_ASSESSOR_QUEUE);
    setNotifications([
      {
        id: 'n-reset',
        title: 'Demo reset complete',
        body: 'All sample gigs, applications, and skills are back to their initial state.',
        at: 'Just now',
        read: false,
        href: '/',
      },
    ]);
  };
  const [pendingEmployers, setPendingEmployers] = useState([
    { id: 'emp-new', businessName: 'QuickTask Ventures', city: 'Noida', status: 'PENDING_VERIFICATION' },
    { id: 'emp-chroma', businessName: 'ChromaPrint Studio', city: 'Hyderabad', status: 'PENDING_VERIFICATION' },
  ]);
  const [celebrateFirstPaid, setCelebrateFirstPaid] = useState(false);

  const loginDemo = (email: string) => {
    const normalized = email.trim().toLowerCase();
    if (normalized === 'quicktask.employer@demo.st') {
      return { ok: false, error: 'Invalid email or password for this account type' };
    }
    const all = [
      ...DEMO_ACCOUNTS.STUDENT,
      ...DEMO_ACCOUNTS.EMPLOYER,
      ...DEMO_ACCOUNTS.ASSESSOR,
      ...DEMO_ACCOUNTS.ADMIN,
    ];
    const match = all.find((u) => u.email.toLowerCase() === normalized);
    if (!match) {
      return { ok: false, error: 'Invalid email or password for this account type' };
    }
    setCurrentUser(match);
    return { ok: true, user: match };
  };

  const logout = () => setCurrentUser(null);

  const submitQuiz = (answers: Record<string, string>) => {
    const res = scoreSkillQuiz(answers);
    setQuizResult(res);
    setSkills((prev) => {
      const next = [...prev];
      for (const rec of res.recommendations) {
        if (!next.some((s) => s.skillId === rec.slug)) {
          next.push({
            skillId: rec.slug,
            name: rec.name,
            category: 'Discovered',
            verified: false,
            level: 'NONE',
            source: 'QUIZ',
            score: 0,
            gigsCount: 0,
          });
        }
      }
      return next;
    });
    return res;
  };

  const submitStarterAttempt = (id: string, text: string) => {
    const passed = text.trim().length >= 25;
    setStarterGigs((prev) =>
      prev.map((sg) =>
        sg.id === id
          ? {
              ...sg,
              status: passed ? 'PASSED' : 'NOT_YET',
              lastScore: passed ? 82 : 54,
              feedback: passed
                ? 'Passed! Your rubric score exceeded 60%. Verified Starter badge unlocked!'
                : 'Not yet — add a clearer hook and concrete deliverable details, then retry after 48h.',
            }
          : sg,
      ),
    );
    const sg = starterGigs.find((s) => s.id === id);
    if (sg && passed) {
      awardSkillBadge(sg.skillSlug, 'STARTER');
    }
  };

  const gradeAssessorItem = (id: string, score: number, passed: boolean) => {
    setAssessorQueue((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: passed ? 'PASSED' : 'NOT_YET', score }
          : item,
      ),
    );
  };

  const getMatchForGig = (gig: DemoGig) => {
    const res = computeMatchScore(
      {
        skills: skills.map((s) => ({
          skillId: s.skillId,
          name: s.name,
          verified: s.verified,
          level: s.level === 'NONE' ? 'STARTER' : s.level,
        })),
        completedGigs: applications.filter((a) => a.status === 'PAID').length,
        weeklyHours: 8,
        city: 'Hyderabad',
        remoteOk: true,
      },
      {
        requiredSkills: gig.skills,
        beginnerFriendly: gig.beginnerFriendly,
        estimatedHoursPerWeek: gig.estimatedHours,
        mode: gig.mode,
        city: gig.city,
        payPaise: gig.payPaise,
        publishedAt: gig.publishedAt,
      },
    );
    return { score: res.score, reasons: res.reasons };
  };

  const toggleBookmark = (gigId: string) => {
    setBookmarks((prev) =>
      prev.includes(gigId) ? prev.filter((id) => id !== gigId) : [...prev, gigId],
    );
  };

  const awardSkillBadge = (skillId: string, level: SkillLevel) => {
    setSkills((prev) => {
      const exists = prev.some((s) => s.skillId === skillId);
      if (!exists) {
        return [
          ...prev,
          {
            skillId,
            name: skillId,
            category: 'Verified',
            verified: true,
            level,
            source: 'STARTER_GIG',
            score: level === 'PROVEN' ? 52 : 35,
            gigsCount: 0,
          },
        ];
      }
      return prev.map((s) =>
        s.skillId === skillId
          ? {
              ...s,
              verified: true,
              level,
              score: Math.max(s.score, level === 'PROVEN' ? 52 : 35),
            }
          : s,
      );
    });
  };

  const applyToGig = (gigId: string, pitch: string) => {
    const existing = applications.find((a) => a.gigId === gigId);
    if (existing) return existing;
    const gig = gigs.find((g) => g.id === gigId)!;
    const match = getMatchForGig(gig);
    const created: DemoApplication = {
      id: `app-${Date.now()}`,
      gigId,
      gigTitle: gig.title,
      employerName: gig.employerName,
      studentName: currentUser?.name ?? 'Ananya Reddy',
      payPaise: gig.payPaise,
      deadlineLabel: gig.deadlineLabel,
      status: 'APPLIED',
      pitch,
      matchScore: match.score,
      events: [
        {
          fromStatus: null,
          toStatus: 'APPLIED',
          note: 'Application submitted with verified profile.',
          at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };
    setApplications((prev) => [created, ...prev]);
    return created;
  };

  const transitionApplication = (appId: string, toStatus: ApplicationStatus, note: string) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              status: toStatus,
              events: [
                ...app.events,
                {
                  fromStatus: app.status,
                  toStatus,
                  note,
                  at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ],
            }
          : app,
      ),
    );
  };

  const submitWork = (appId: string, note: string, link: string) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              status: 'WORK_SUBMITTED',
              submissionNote: note,
              submissionLink: link,
              events: [
                ...app.events,
                {
                  fromStatus: app.status,
                  toStatus: 'WORK_SUBMITTED',
                  note: `Deliverable submitted: ${note.slice(0, 60)}`,
                  at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ],
            }
          : app,
      ),
    );
  };

  const approveAndPay = (appId: string) => {
    const appObj = applications.find((a) => a.id === appId);
    const ref = `pay_mock_${Math.random().toString(36).slice(2, 10)}`;
    transitionApplication(appId, 'APPROVED', 'Employer approved work & submitted rubric evaluation.');

    // Update continuous Skill Score using packages/shared pure function
    if (appObj) {
      const targetSkill = skills[0];
      if (targetSkill) {
        const update = computeSkillScoreUpdate({
          oldScore: targetSkill.score,
          gigsCount: targetSkill.gigsCount,
          rubricAvg: 4.6,
          reviewStars: 5,
          onTime: true,
          revisions: 0,
          payPaise: appObj.payPaise,
        });
        setSkills((prev) =>
          prev.map((s) =>
            s.skillId === targetSkill.skillId
              ? {
                  ...s,
                  score: update.newScore,
                  gigsCount: s.gigsCount + 1,
                  level: update.level,
                  verified: true,
                }
              : s,
          ),
        );
        setSkillHistory((prev) => [
          {
            skillId: targetSkill.skillId,
            skillName: targetSkill.name,
            before: targetSkill.score,
            after: update.newScore,
            factors: update.factors,
            gigTitle: appObj.gigTitle,
            at: 'Just now',
          },
          ...prev,
        ]);
      }
    }

    setTimeout(() => {
      transitionApplication(appId, 'PAYMENT_PROCESSING', 'Mock PayoutProvider processing transfer...');
    }, 500);
    setTimeout(() => {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === appId
            ? {
                ...app,
                status: 'PAID',
                payoutRef: ref,
                events: [
                  ...app.events,
                  {
                    fromStatus: 'PAYMENT_PROCESSING',
                    toStatus: 'PAID',
                    note: `Paid ₹${app.payPaise / 100} (Ref: ${ref})`,
                    at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  },
                ],
              }
            : app,
        ),
      );
      setCelebrateFirstPaid(true);
    }, 1800);
  };

  const createGig = (input: {
    title: string;
    category: string;
    payRupees: number;
    description: string;
    mode: GigMode;
    beginnerFriendly: boolean;
  }) => {
    const scan = scanGigForScam({
      title: input.title,
      description: input.description,
      payPaise: input.payRupees * 100,
    });
    const newGig: DemoGig = {
      id: `gig-${Date.now()}`,
      title: input.title,
      employerName: 'BrewCraft Café',
      employerVerified: true,
      trustScore: 96,
      avgRating: 4.9,
      paymentOnTimePct: 100,
      gigsPosted: 15,
      category: input.category,
      payPaise: input.payRupees * 100,
      mode: input.mode,
      city: 'Hyderabad',
      estimatedHours: 3,
      deadlineLabel: 'Next Fri',
      beginnerFriendly: input.beginnerFriendly,
      teamAllowed: false,
      escrowFunded: !scan.flagged,
      skills: [{ skillId: 'instagram-captions', name: 'Instagram Captions' }],
      description: input.description,
      deliverables: ['Final deliverable link or file'],
      screeningQuestions: [],
      publishedAt: new Date().toISOString(),
      status: scan.flagged ? 'FLAGGED' : 'PUBLISHED',
      scamHits: scan.hits.map((h) => h.message),
    };
    setGigs((prev) => [newGig, ...prev]);
    return {
      status: (scan.flagged ? 'FLAGGED' : 'PUBLISHED') as 'FLAGGED' | 'PUBLISHED',
      hits: scan.hits.map((h) => h.message),
    };
  };

  const reportGig = (gigId: string, reason: string) => {
    const gig = gigs.find((g) => g.id === gigId);
    setReports((prev) => [
      {
        id: `rep-${Date.now()}`,
        targetTitle: gig?.title ?? gigId,
        reason,
        at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);
  };

  const verifyEmployer = (id: string, status: 'VERIFIED' | 'REJECTED') => {
    setPendingEmployers((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status } : e)),
    );
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        loginDemo,
        logout,
        studentName: currentUser?.name ?? 'Ananya Reddy',
        studentCollege: 'Osmania University · Year 1',
        studentCity: 'Hyderabad',
        skills,
        skillHistory,
        quizResult,
        submitQuiz,
        gigs,
        starterGigs,
        submitStarterAttempt,
        assessorQueue,
        gradeAssessorItem,
        bookmarks,
        applications,
        portfolio,
        addPortfolioItem,
        notifications,
        markAllNotificationsRead,
        resetDemo,
        reports,
        pendingEmployers,
        celebrateFirstPaid,
        clearCelebration: () => setCelebrateFirstPaid(false),
        getMatchForGig,
        toggleBookmark,
        awardSkillBadge,
        applyToGig,
        transitionApplication,
        submitWork,
        approveAndPay,
        createGig,
        reportGig,
        verifyEmployer,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useDemoStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useDemoStore must be used inside DemoStoreProvider');
  return ctx;
}
