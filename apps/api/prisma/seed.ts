import { PrismaClient, GigMode, GigStatus, EscrowStatus, SkillLevel, VerificationStatus } from '@prisma/client';
import * as argon2 from 'argon2';
import { scanGigForScam } from '@st-gigs/shared';

const prisma = new PrismaClient();

const SKILLS_SEED: Array<{ slug: string; name: string; category: string }> = [
  { slug: 'ui-design', name: 'UI Design', category: 'Design' },
  { slug: 'canva-design', name: 'Canva Design', category: 'Design' },
  { slug: 'poster-design', name: 'Poster Design', category: 'Design' },
  { slug: 'logo-design', name: 'Logo Design', category: 'Design' },
  { slug: 'instagram-captions', name: 'Instagram Captions', category: 'Content Writing' },
  { slug: 'blog-writing', name: 'Blog Writing', category: 'Content Writing' },
  { slug: 'copywriting', name: 'Copywriting', category: 'Content Writing' },
  { slug: 'proofreading', name: 'Proofreading', category: 'Content Writing' },
  { slug: 'reel-editing', name: 'Reel Editing', category: 'Video Editing' },
  { slug: 'capcut', name: 'CapCut', category: 'Video Editing' },
  { slug: 'premiere-pro', name: 'Premiere Pro', category: 'Video Editing' },
  { slug: 'youtube-editing', name: 'YouTube Editing', category: 'Video Editing' },
  { slug: 'social-media-mgmt', name: 'Social Media Management', category: 'Social Media' },
  { slug: 'community-building', name: 'Community Building', category: 'Social Media' },
  { slug: 'ugc-creation', name: 'UGC Creation', category: 'Social Media' },
  { slug: 'hashtag-research', name: 'Hashtag Research', category: 'Social Media' },
  { slug: 'html-css', name: 'HTML & CSS', category: 'Web Dev' },
  { slug: 'react-nextjs', name: 'React / Next.js', category: 'Web Dev' },
  { slug: 'wordpress', name: 'WordPress', category: 'Web Dev' },
  { slug: 'qa-testing', name: 'Website QA Testing', category: 'Web Dev' },
  { slug: 'excel-sheets', name: 'Excel / Google Sheets', category: 'Data Entry' },
  { slug: 'data-cleaning', name: 'Data Cleaning', category: 'Data Entry' },
  { slug: 'web-research', name: 'Web Research', category: 'Data Entry' },
  { slug: 'catalog-entry', name: 'Product Catalog Entry', category: 'Data Entry' },
  { slug: 'campus-outreach', name: 'Campus Outreach', category: 'Campus Ambassador' },
  { slug: 'club-leadership', name: 'Club Leadership', category: 'Campus Ambassador' },
  { slug: 'referral-campaigns', name: 'Referral Campaigns', category: 'Campus Ambassador' },
  { slug: 'surveys', name: 'Student Surveys', category: 'Campus Ambassador' },
  { slug: 'event-hosting', name: 'Event Hosting', category: 'Event Volunteering' },
  { slug: 'registration-desk', name: 'Registration Desk', category: 'Event Volunteering' },
  { slug: 'stage-coordination', name: 'Stage Coordination', category: 'Event Volunteering' },
  { slug: 'crowd-mgmt', name: 'Crowd Management', category: 'Event Volunteering' },
  { slug: 'telugu-translation', name: 'Telugu Translation', category: 'Translation' },
  { slug: 'hindi-translation', name: 'Hindi Translation', category: 'Translation' },
  { slug: 'tamil-translation', name: 'Tamil Translation', category: 'Translation' },
  { slug: 'kannada-translation', name: 'Kannada Translation', category: 'Translation' },
  { slug: 'product-photo', name: 'Product Photography', category: 'Photography' },
  { slug: 'event-photo', name: 'Event Photography', category: 'Photography' },
  { slug: 'mobile-photo', name: 'Mobile Photography', category: 'Photography' },
  { slug: 'photo-editing', name: 'Photo Editing (Lightroom)', category: 'Photography' },
];

async function main() {
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 10) {
    throw new Error(
      'SEED_DEMO_PASSWORD must be set in env (min 10 chars). Copy .env.example to .env first.',
    );
  }

  const passwordHash = await argon2.hash(demoPassword, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
  });

  console.log('Seeding 40 skills...');
  const skillMap = new Map<string, string>();
  for (const s of SKILLS_SEED) {
    const skill = await prisma.skill.upsert({
      where: { slug: s.slug },
      update: { name: s.name, category: s.category },
      create: s,
    });
    skillMap.set(s.slug, skill.id);
  }

  console.log('Seeding 3 skill micro-challenges...');
  const captionsSkillId = skillMap.get('instagram-captions')!;
  const excelSkillId = skillMap.get('excel-sheets')!;
  const socialSkillId = skillMap.get('social-media-mgmt')!;

  await prisma.skillChallenge.upsert({
    where: { id: 'chal-insta-captions' },
    update: {},
    create: {
      id: 'chal-insta-captions',
      skillId: captionsSkillId,
      title: 'Write 3 Instagram Captions for a Campus Café',
      durationMinutes: 10,
      passingScore: 70,
      prompt:
        'BrewCraft Café in Jubilee Hills is launching an Iced Filter Coffee for exam week. Answer the 3 quick prompts below to earn your Verified Instagram Captions badge.',
      questions: [
        {
          id: 'q1',
          type: 'mcq',
          prompt: 'Which hook works best for a first-line Instagram Reel caption?',
          options: [
            'Today we are happy to announce our new beverage item.',
            'POV: Your 11 PM assignment just met its match ☕',
            'Iced coffee is now available in our store.',
            'Please visit our shop and buy coffee.',
          ],
          answer: 'POV: Your 11 PM assignment just met its match ☕',
        },
        {
          id: 'q2',
          type: 'text',
          prompt:
            'Write 1 short caption (max 2 lines) with a clear call-to-action for students.',
          expectedKeywords: ['coffee', 'brew', 'student', 'exam', 'visit', 'try', 'tag', 'drop'],
        },
        {
          id: 'q3',
          type: 'mcq',
          prompt: 'How many focused hashtags usually perform best on a local café post?',
          options: ['0 hashtags', '5–10 relevant local & niche hashtags', '30 random viral hashtags', 'Only #love'],
          answer: '5–10 relevant local & niche hashtags',
        },
      ],
    },
  });

  await prisma.skillChallenge.upsert({
    where: { id: 'chal-excel-errors' },
    update: {},
    create: {
      id: 'chal-excel-errors',
      skillId: excelSkillId,
      title: 'Spot Data Errors in a Student Fest Sheet',
      durationMinutes: 10,
      passingScore: 70,
      prompt:
        'Check sample rows from a college fest registration spreadsheet and catch common data hygiene issues.',
      questions: [
        {
          id: 'q1',
          type: 'mcq',
          prompt: 'Which phone number entry is invalid for India (+91)?',
          options: ['9876543210', '9123456789', '987654321', '7012345678'],
          answer: '987654321',
        },
        {
          id: 'q2',
          type: 'mcq',
          prompt: 'Which email format has a typo that would bounce?',
          options: ['riya@osmania.ac.in', 'arjun@gmail,com', 'kiran@iiit.ac.in', 'meera@bits.edu.in'],
          answer: 'arjun@gmail,com',
        },
        {
          id: 'q3',
          type: 'mcq',
          prompt: 'Best formula in Sheets/Excel to remove leading/trailing spaces?',
          options: ['=TRIM(A2)', '=SUM(A2)', '=COUNT(A2)', '=NOW()'],
          answer: '=TRIM(A2)',
        },
      ],
    },
  });

  await prisma.skillChallenge.upsert({
    where: { id: 'chal-social-plan' },
    update: {},
    create: {
      id: 'chal-social-plan',
      skillId: socialSkillId,
      title: 'Plan a 3-Day Launch Sprint',
      durationMinutes: 10,
      passingScore: 70,
      prompt:
        'A local D2C skincare brand wants student buzz on Instagram before a campus pop-up. Show your social media instincts.',
      questions: [
        {
          id: 'q1',
          type: 'mcq',
          prompt: 'Which content mix builds trust fastest for a new student brand?',
          options: [
            '100% discount posters',
            'Relatable UGC + behind-the-scenes + clear offer',
            'Reposting stock photos daily',
            'Posting once a month',
          ],
          answer: 'Relatable UGC + behind-the-scenes + clear offer',
        },
        {
          id: 'q2',
          type: 'mcq',
          prompt: 'What metric best measures whether people want to revisit a carousel tip post?',
          options: ['Saves', 'Random impressions', 'Font size', 'Bio length'],
          answer: 'Saves',
        },
        {
          id: 'q3',
          type: 'text',
          prompt: 'Write one Story poll idea to drive engagement before the pop-up.',
          expectedKeywords: ['poll', 'vote', 'which', 'pick', 'free', 'sample', 'day', 'prefer', 'vs'],
        },
      ],
    },
  });

  console.log('Seeding demo users...');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.st' },
    update: {},
    create: {
      email: 'admin@demo.st',
      name: 'st. Trust Admin',
      passwordHash,
      role: 'ADMIN',
      emailVerifiedAt: new Date(),
    },
  });

  // North-star fresh student (zero experience)
  const freshStudent = await prisma.user.upsert({
    where: { email: 'student@demo.st' },
    update: {},
    create: {
      email: 'student@demo.st',
      name: 'Ananya Reddy',
      passwordHash,
      role: 'STUDENT',
      emailVerifiedAt: new Date(),
      studentVerified: true,
      studentProfile: {
        create: {
          college: 'Osmania University',
          year: 1,
          city: 'Hyderabad',
          remoteOk: true,
          weeklyHours: 8,
          bio: 'First-year student looking for my first ₹500 earning opportunity.',
          completeness: 45,
          publicSlug: 'ananya-reddy',
          skills: {
            create: [
              { skillId: captionsSkillId, level: SkillLevel.STARTER, verified: false },
              { skillId: socialSkillId, level: SkillLevel.STARTER, verified: false },
            ],
          },
        },
      },
    },
  });

  // Experienced pro student
  await prisma.user.upsert({
    where: { email: 'pro.student@demo.st' },
    update: {},
    create: {
      email: 'pro.student@demo.st',
      name: 'Rohan Kulkarni',
      passwordHash,
      role: 'STUDENT',
      emailVerifiedAt: new Date(),
      studentVerified: true,
      studentProfile: {
        create: {
          college: 'IIIT Hyderabad',
          year: 3,
          city: 'Hyderabad',
          remoteOk: true,
          weeklyHours: 14,
          bio: 'Reel editor & UI designer with 6 completed gigs on st. Gigs.',
          completeness: 95,
          publicSlug: 'rohan-kulkarni',
          completedGigsCount: 6,
          avgRating: 4.9,
          skills: {
            create: [
              { skillId: skillMap.get('reel-editing')!, level: SkillLevel.PRO, verified: true, verifiedVia: 'challenge', verifiedAt: new Date() },
              { skillId: skillMap.get('canva-design')!, level: SkillLevel.PROVEN, verified: true, verifiedVia: 'challenge', verifiedAt: new Date() },
              { skillId: captionsSkillId, level: SkillLevel.PROVEN, verified: true, verifiedVia: 'challenge', verifiedAt: new Date() },
            ],
          },
        },
      },
    },
  });

  // 8 Verified employers + 1 Unverified
  const employerDefs = [
    { email: 'employer@demo.st', name: 'Kavya Nair', businessName: 'BrewCraft Café', city: 'Hyderabad', verified: true, trustScore: 96, rating: 4.9, onTime: 100 },
    { email: 'vaani@demo.st', name: 'Suresh Rao', businessName: 'Vaani Localize', city: 'Hyderabad', verified: true, trustScore: 94, rating: 4.8, onTime: 100 },
    { email: 'fest@demo.st', name: 'Divya Menon', businessName: 'TechUtsav Fest', city: 'Bengaluru', verified: true, trustScore: 91, rating: 4.7, onTime: 96 },
    { email: 'glow@demo.st', name: 'Neha Kapoor', businessName: 'GlowKart D2C', city: 'Mumbai', verified: true, trustScore: 93, rating: 4.8, onTime: 98 },
    { email: 'finleap@demo.st', name: 'Vikram Joshi', businessName: 'FinLeap Studio', city: 'Pune', verified: true, trustScore: 89, rating: 4.6, onTime: 95 },
    { email: 'bytes@demo.st', name: 'Aarav Shah', businessName: 'CampusBytes', city: 'Delhi', verified: true, trustScore: 92, rating: 4.7, onTime: 99 },
    { email: 'greenfork@demo.st', name: 'Pooja Iyer', businessName: 'GreenFork Kitchen', city: 'Chennai', verified: true, trustScore: 90, rating: 4.8, onTime: 97 },
    { email: 'pixelmint@demo.st', name: 'Siddharth Das', businessName: 'PixelMint Media', city: 'Bengaluru', verified: true, trustScore: 95, rating: 4.9, onTime: 100 },
    { email: 'newbiz@demo.st', name: 'Karan Verma', businessName: 'QuickTask Ventures (Unverified)', city: 'Noida', verified: false, trustScore: 60, rating: 0, onTime: 0 },
  ];

  const employerIds: string[] = [];
  for (const e of employerDefs) {
    const user = await prisma.user.upsert({
      where: { email: e.email },
      update: {},
      create: {
        email: e.email,
        name: e.name,
        passwordHash,
        role: 'EMPLOYER',
        emailVerifiedAt: new Date(),
        employerProfile: {
          create: {
            businessName: e.businessName,
            city: e.city,
            description: `${e.businessName} collaborates with talented students across India.`,
            verificationStatus: e.verified
              ? VerificationStatus.VERIFIED
              : VerificationStatus.PENDING_VERIFICATION,
            verifiedAt: e.verified ? new Date() : null,
            trustScore: e.trustScore,
            avgRating: e.rating,
            paymentOnTimePct: e.onTime,
            gigsPostedCount: e.verified ? 3 : 0,
          },
        },
      },
    });
    employerIds.push(user.id);
  }

  console.log('Seeding 25 legitimate gigs + 2 scam gigs...');
  const gigsData: Array<{
    id: string;
    empIdx: number;
    title: string;
    category: string;
    payPaise: number;
    mode: GigMode;
    city: string;
    beginnerFriendly: boolean;
    teamAllowed?: boolean;
    hours: number;
    skills: string[];
    description: string;
    deliverables: string[];
    questions?: string[];
  }> = [
    {
      id: 'gig-brewcraft-500',
      empIdx: 0,
      title: 'Write 3 Instagram Captions for BrewCraft Café',
      category: 'Content Writing',
      payPaise: 500_00,
      mode: GigMode.REMOTE,
      city: 'Hyderabad',
      beginnerFriendly: true,
      hours: 2,
      skills: ['instagram-captions', 'social-media-mgmt'],
      description:
        'We are launching our Iced Filter Coffee for exam week in Jubilee Hills. Write 3 punchy Instagram captions with hashtags that resonate with college students. Zero prior client experience needed!',
      deliverables: ['3 Instagram captions (2–3 lines each)', '5–8 relevant hashtags per caption', 'Short tone note'],
      questions: ['What is your favorite coffee drink or café vibe?'],
    },
    {
      id: 'gig-vaani-telugu',
      empIdx: 1,
      title: 'Translate 15 App Onboarding Strings (Telugu → English)',
      category: 'Translation',
      payPaise: 800_00,
      mode: GigMode.REMOTE,
      city: 'Hyderabad',
      beginnerFriendly: true,
      hours: 3,
      skills: ['telugu-translation', 'proofreading'],
      description: 'Help our fintech learning app sound natural for students. Translate 15 short UI strings from Telugu into clear, friendly English.',
      deliverables: ['Completed Google Sheet with 15 strings', 'Brief note on any idioms'],
    },
    {
      id: 'gig-glowkart-reel',
      empIdx: 3,
      title: 'Edit 1 Trendy Skincare Reel (30 sec)',
      category: 'Video Editing',
      payPaise: 1500_00,
      mode: GigMode.REMOTE,
      city: 'Mumbai',
      beginnerFriendly: false,
      hours: 5,
      skills: ['reel-editing', 'capcut'],
      description: 'Raw clips and trending audio provided. Add clean captions, quick cuts, and a strong hook in the first 3 seconds.',
      deliverables: ['1080×1920 MP4 (30s)', 'SRT/burned captions'],
    },
    {
      id: 'gig-fest-volunteers',
      empIdx: 2,
      title: 'Event Volunteers for TechUtsav Fest Desk',
      category: 'Event Volunteering',
      payPaise: 1200_00,
      mode: GigMode.ONSITE,
      city: 'Bengaluru',
      beginnerFriendly: true,
      teamAllowed: true,
      hours: 8,
      skills: ['registration-desk', 'event-hosting'],
      description: 'Assist attendees at the QR check-in counter and guide speakers to halls. Lunch and certificate included!',
      deliverables: ['Full-day desk check-in shift', 'Attendee count summary'],
    },
    {
      id: 'gig-finleap-excel',
      empIdx: 4,
      title: 'Clean 100 College Club Contact Rows in Sheets',
      category: 'Data Entry',
      payPaise: 600_00,
      mode: GigMode.REMOTE,
      city: 'Pune',
      beginnerFriendly: true,
      hours: 3,
      skills: ['excel-sheets', 'data-cleaning'],
      description: 'Remove duplicates, fix email typos, and standardize city names in a 100-row sheet.',
      deliverables: ['Cleaned Google Sheet', 'Summary of rows fixed'],
    },
    {
      id: 'gig-bytes-canva',
      empIdx: 5,
      title: 'Design 5 Instagram Carousel Slides in Canva',
      category: 'Design',
      payPaise: 500_00,
      mode: GigMode.REMOTE,
      city: 'Delhi',
      beginnerFriendly: true,
      hours: 3,
      skills: ['canva-design', 'social-media-mgmt'],
      description: 'Turn our short tips doc into a clean 5-slide Instagram carousel using our brand colors.',
      deliverables: ['Editable Canva link', '5 PNG exports (1080×1350)'],
    },
    {
      id: 'gig-greenfork-photo',
      empIdx: 6,
      title: 'Shoot 6 Mobile Food Photos for Café Menu',
      category: 'Photography',
      payPaise: 900_00,
      mode: GigMode.ONSITE,
      city: 'Chennai',
      beginnerFriendly: true,
      hours: 3,
      skills: ['mobile-photo', 'photo-editing'],
      description: 'Visit our Besant Nagar outlet for 2 hours and shoot crisp natural-light menu photos on your phone.',
      deliverables: ['6 edited high-res JPEGs'],
    },
    {
      id: 'gig-pixelmint-qa',
      empIdx: 7,
      title: 'QA Test Our New Mobile Checkout Flow',
      category: 'Web Dev',
      payPaise: 700_00,
      mode: GigMode.REMOTE,
      city: 'Bengaluru',
      beginnerFriendly: true,
      hours: 2,
      skills: ['qa-testing', 'html-css'],
      description: 'Walk through 8 test scenarios on Android/iOS and log bugs with screenshots.',
      deliverables: ['Bug report doc with screenshots'],
    },
    {
      id: 'gig-brewcraft-poster',
      empIdx: 0,
      title: 'Open Mic Night Poster for Campus Boards',
      category: 'Design',
      payPaise: 800_00,
      mode: GigMode.REMOTE,
      city: 'Hyderabad',
      beginnerFriendly: true,
      hours: 3,
      skills: ['poster-design', 'canva-design'],
      description: 'Design an energetic A3 print poster and square Instagram teaser for our Friday acoustic open mic.',
      deliverables: ['A3 print-ready PDF', 'Square Instagram PNG'],
    },
    {
      id: 'gig-vaani-hindi',
      empIdx: 1,
      title: 'Proofread 20 Hindi Micro-Lessons for Students',
      category: 'Translation',
      payPaise: 1000_00,
      mode: GigMode.REMOTE,
      city: 'Hyderabad',
      beginnerFriendly: true,
      hours: 4,
      skills: ['hindi-translation', 'proofreading'],
      description: 'Review grammar and tone of 20 short Hindi lessons so they read naturally.',
      deliverables: ['Annotated Google Doc'],
    },
    {
      id: 'gig-glowkart-ugc',
      empIdx: 3,
      title: 'Create 1 Honest Unboxing Video (No Editing Needed)',
      category: 'Social Media',
      payPaise: 1100_00,
      mode: GigMode.REMOTE,
      city: 'Mumbai',
      beginnerFriendly: true,
      hours: 2,
      skills: ['ugc-creation', 'mobile-photo'],
      description: 'Record a 20-second vertical clip showing first impressions of our sample kit shipped to you.',
      deliverables: ['Raw vertical 1080p clip'],
    },
    {
      id: 'gig-fest-campus',
      empIdx: 2,
      title: 'Campus Ambassador Sprint — Share Hackathon Posters',
      category: 'Campus Ambassador',
      payPaise: 500_00,
      mode: GigMode.HYBRID,
      city: 'Bengaluru',
      beginnerFriendly: true,
      hours: 3,
      skills: ['campus-outreach', 'club-leadership'],
      description: 'Share TechUtsav updates with 3 college clubs and submit screenshot proof of reach.',
      deliverables: ['Reach log sheet + screenshots'],
    },
    {
      id: 'gig-finleap-blog',
      empIdx: 4,
      title: 'Write a 600-Word Guide: First UPI Budget for Freshers',
      category: 'Content Writing',
      payPaise: 1200_00,
      mode: GigMode.REMOTE,
      city: 'Pune',
      beginnerFriendly: false,
      hours: 5,
      skills: ['blog-writing', 'copywriting'],
      description: 'Friendly, jargon-free blog post written by a student for students.',
      deliverables: ['600-word Google Doc with subheadings'],
    },
    {
      id: 'gig-bytes-hashtags',
      empIdx: 5,
      title: 'Build a Hashtag & Audio Bank (30 Ideas)',
      category: 'Social Media',
      payPaise: 500_00,
      mode: GigMode.REMOTE,
      city: 'Delhi',
      beginnerFriendly: true,
      hours: 2,
      skills: ['hashtag-research', 'social-media-mgmt'],
      description: 'Research 30 trending reel audio ideas and niche hashtags for Indian ed-tech creators.',
      deliverables: ['Organized Notion/Sheet table'],
    },
    {
      id: 'gig-greenfork-tamil',
      empIdx: 6,
      title: 'Translate 10 Menu Descriptions to Tamil',
      category: 'Translation',
      payPaise: 500_00,
      mode: GigMode.REMOTE,
      city: 'Chennai',
      beginnerFriendly: true,
      hours: 2,
      skills: ['tamil-translation', 'proofreading'],
      description: 'Short, appetizing menu blurbs translated into clean Tamil.',
      deliverables: ['10 translated blurbs in Doc'],
    },
    {
      id: 'gig-pixelmint-react',
      empIdx: 7,
      title: 'Build a Responsive Pricing Card Component (React)',
      category: 'Web Dev',
      payPaise: 2000_00,
      mode: GigMode.REMOTE,
      city: 'Bengaluru',
      beginnerFriendly: false,
      hours: 6,
      skills: ['react-nextjs', 'html-css'],
      description: 'Convert a clean Figma frame into an accessible Tailwind + React component.',
      deliverables: ['GitHub PR / CodeSandbox link'],
    },
    {
      id: 'gig-brewcraft-survey',
      empIdx: 0,
      title: 'Run a 15-Student Snack Preference Poll',
      category: 'Campus Ambassador',
      payPaise: 500_00,
      mode: GigMode.HYBRID,
      city: 'Hyderabad',
      beginnerFriendly: true,
      hours: 2,
      skills: ['surveys', 'campus-outreach'],
      description: 'Gather quick responses using our Google Form from 15 students on campus.',
      deliverables: ['15 verified form submissions'],
    },
    {
      id: 'gig-vaani-kannada',
      empIdx: 1,
      title: 'Kannada Voice-Over Script Review (5 min video)',
      category: 'Translation',
      payPaise: 750_00,
      mode: GigMode.REMOTE,
      city: 'Bengaluru',
      beginnerFriendly: true,
      hours: 2,
      skills: ['kannada-translation', 'proofreading'],
      description: 'Make sure our Kannada tutorial script sounds conversational and easy to read aloud.',
      deliverables: ['Reviewed script with tracked edits'],
    },
    {
      id: 'gig-glowkart-catalog',
      empIdx: 3,
      title: 'Upload 25 Product Descriptions to Shopify Sheet',
      category: 'Data Entry',
      payPaise: 800_00,
      mode: GigMode.REMOTE,
      city: 'Mumbai',
      beginnerFriendly: true,
      hours: 4,
      skills: ['catalog-entry', 'excel-sheets'],
      description: 'Copy formatted ingredients and tags into our Shopify CSV template.',
      deliverables: ['Ready-to-import CSV'],
    },
    {
      id: 'gig-fest-eventphoto',
      empIdx: 2,
      title: 'Half-Day Event Photography (College Meetup)',
      category: 'Photography',
      payPaise: 1800_00,
      mode: GigMode.ONSITE,
      city: 'Bengaluru',
      beginnerFriendly: false,
      hours: 4,
      skills: ['event-photo', 'photo-editing'],
      description: 'Capture candid shots of panels and networking at our Indiranagar meetup.',
      deliverables: ['40 color-graded photos'],
    },
    {
      id: 'gig-finleap-research',
      empIdx: 4,
      title: 'List 20 Student Fintech Podcasts & Newsletters',
      category: 'Data Entry',
      payPaise: 500_00,
      mode: GigMode.REMOTE,
      city: 'Pune',
      beginnerFriendly: true,
      hours: 2,
      skills: ['web-research', 'excel-sheets'],
      description: 'Simple desk research into popular student finance channels in India.',
      deliverables: ['Sheet with links & subscriber estimates'],
    },
    {
      id: 'gig-bytes-wp',
      empIdx: 5,
      title: 'Fix 3 Spacing Bugs on Our WordPress Blog',
      category: 'Web Dev',
      payPaise: 1200_00,
      mode: GigMode.REMOTE,
      city: 'Delhi',
      beginnerFriendly: false,
      hours: 3,
      skills: ['wordpress', 'html-css'],
      description: 'Minor CSS alignment fixes on mobile viewports for our student magazine.',
      deliverables: ['Updated CSS snippet + before/after shots'],
    },
    {
      id: 'gig-greenfork-reel',
      empIdx: 6,
      title: 'Cut a 20-Sec Smoothie Bowl Teaser Reel',
      category: 'Video Editing',
      payPaise: 1000_00,
      mode: GigMode.REMOTE,
      city: 'Chennai',
      beginnerFriendly: true,
      hours: 3,
      skills: ['capcut', 'reel-editing'],
      description: 'Energetic vertical edit from 5 short phone clips we send you.',
      deliverables: ['Vertical MP4 + cover frame'],
    },
    {
      id: 'gig-pixelmint-logo',
      empIdx: 7,
      title: 'Refresh Icons for Our Student Newsletter',
      category: 'Design',
      payPaise: 1400_00,
      mode: GigMode.REMOTE,
      city: 'Bengaluru',
      beginnerFriendly: false,
      teamAllowed: true,
      hours: 5,
      skills: ['logo-design', 'ui-design'],
      description: 'Create a matching set of 6 clean SVG mini-icons for email sections.',
      deliverables: ['6 SVG files + Figma source'],
    },
    {
      id: 'gig-fest-stage',
      empIdx: 2,
      title: 'Backstage Mic & Timer Coordinator',
      category: 'Event Volunteering',
      payPaise: 900_00,
      mode: GigMode.ONSITE,
      city: 'Bengaluru',
      beginnerFriendly: true,
      hours: 6,
      skills: ['stage-coordination', 'crowd-mgmt'],
      description: 'Keep speaker slots running on time and hand off mics smoothly.',
      deliverables: ['Completed 6-hr shift log'],
    },
  ];

  const deadline = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  for (const g of gigsData) {
    const employerId = employerIds[g.empIdx]!;
    await prisma.gig.upsert({
      where: { id: g.id },
      update: {},
      create: {
        id: g.id,
        employerId,
        title: g.title,
        description: g.description,
        category: g.category,
        payPaise: g.payPaise,
        slots: 2,
        deadline,
        mode: g.mode,
        city: g.city,
        estimatedHours: g.hours,
        beginnerFriendly: g.beginnerFriendly,
        teamAllowed: g.teamAllowed ?? false,
        deliverables: g.deliverables,
        status: GigStatus.PUBLISHED,
        escrowStatus: EscrowStatus.FUNDED,
        publishedAt: new Date(Date.now() - Math.floor(Math.random() * 5) * 86400_000),
        skills: {
          create: g.skills
            .map((slug) => skillMap.get(slug))
            .filter((id): id is string => Boolean(id))
            .map((skillId) => ({ skillId })),
        },
        screeningQuestions: {
          create: (g.questions ?? []).map((q, idx) => ({ question: q, order: idx })),
        },
        escrowTransactions: {
          create: {
            amountPaise: g.payPaise * 2,
            status: EscrowStatus.FUNDED,
            provider: 'mock',
            providerRef: `escrow_seed_${g.id}`,
            idempotencyKey: `seed_escrow_${g.id}`,
          },
        },
      },
    });
  }

  // 2 Deliberately scammy gigs caught by rule-based scam detector
  const scamGigs = [
    {
      id: 'gig-scam-fee',
      title: 'Easy Copy Paste Job — Earn ₹25000 Daily!',
      description: 'Guaranteed income! Pay ₹499 registration fee first to start work. Easy money no skill required.',
      payPaise: 25000_00,
    },
    {
      id: 'gig-scam-whatsapp',
      title: 'Instant Promo Task — WhatsApp Only',
      description: 'Skip the platform and WhatsApp only for UPI-only payouts. Send your Aadhaar and share OTP to verify.',
      payPaise: 5000_00,
    },
  ];

  for (const s of scamGigs) {
    const scan = scanGigForScam(s);
    await prisma.gig.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id,
        employerId: employerIds[8]!, // unverified employer
        title: s.title,
        description: s.description,
        category: 'Data Entry',
        payPaise: s.payPaise,
        slots: 10,
        deadline,
        mode: GigMode.REMOTE,
        estimatedHours: 1,
        beginnerFriendly: true,
        deliverables: ['Contact on WhatsApp'],
        status: GigStatus.FLAGGED,
        escrowStatus: EscrowStatus.UNFUNDED,
        scamFlags: {
          create: {
            riskScore: scan.riskScore,
            hits: scan.hits as unknown as object,
            resolved: false,
          },
        },
      },
    });
  }

  // Seed one audit log confirming seed ran
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: 'SYSTEM_SEED',
      entity: 'Database',
      metadata: {
        skills: SKILLS_SEED.length,
        challenges: 3,
        legitimateGigs: gigsData.length,
        flaggedScamGigs: scamGigs.length,
        northStarStudent: freshStudent.email,
      },
    },
  });

  console.log('Seed completed cleanly!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
