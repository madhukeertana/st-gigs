export interface QuizOption {
  id: string;
  label: string;
  weights: Record<string, number>; // skill slug -> weight
}

export interface QuizQuestion {
  id: string;
  type: 'interest' | 'scenario' | 'tool_rating' | 'experience';
  prompt: string;
  skillSlug?: string;
  options: QuizOption[];
  phase: 'core' | 'adaptive';
  category?: string;
}

export const SKILL_QUIZ_VERSION = '2026.2';

export const QUIZ_SKILL_LABELS: Record<string, string> = {
  'instagram-captions': 'Instagram Captions',
  'canva-design': 'Canva Design',
  'social-media': 'Social Media',
  'sheets-data-cleaning': 'Sheets Data Cleaning',
  'data-entry': 'Data Entry',
  'content-writing': 'Content Writing',
  'reel-editing': 'Reel Editing',
  photography: 'Photography',
  'event-volunteering': 'Event Volunteering',
  'translation-telugu-english': 'Telugu→English Translation',
};

export const SKILL_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    phase: 'core',
    type: 'interest',
    prompt: 'Which would you rather spend a Saturday doing?',
    options: [
      { id: 'a', label: 'Writing catchy captions or stories for a brand', weights: { 'instagram-captions': 3, 'content-writing': 2 } },
      { id: 'b', label: 'Designing a poster or carousel in Canva', weights: { 'canva-design': 3, 'social-media': 1 } },
      { id: 'c', label: 'Organizing spreadsheets & spotting neat patterns', weights: { 'sheets-data-cleaning': 3, 'data-entry': 2 } },
      { id: 'd', label: 'Helping run a college fest desk & taking photos', weights: { 'event-volunteering': 3, photography: 2 } },
    ],
  },
  {
    id: 'q2',
    phase: 'core',
    type: 'scenario',
    prompt: "A campus café's Instagram post got only 3 likes. What do you do first?",
    options: [
      { id: 'a', label: 'Rewrite the opening hook line & add a relatable question', weights: { 'instagram-captions': 3, 'social-media': 2 } },
      { id: 'b', label: 'Turn it into a punchy 15-sec Reel with trending audio', weights: { 'reel-editing': 3, 'social-media': 2 } },
      { id: 'c', label: 'Redesign the visual with cleaner colors & readable text', weights: { 'canva-design': 3 } },
      { id: 'd', label: 'Check posting time & audience stats in a sheet', weights: { 'sheets-data-cleaning': 2, 'social-media': 2 } },
    ],
  },
  {
    id: 'q3',
    phase: 'core',
    type: 'experience',
    prompt: 'Have you ever run a college club page, blog, or edited a reel for friends?',
    options: [
      { id: 'yes-social', label: 'Yes — club page or social content', weights: { 'social-media': 3, 'instagram-captions': 2 } },
      { id: 'yes-video', label: 'Yes — edited reels or shot event photos', weights: { 'reel-editing': 3, photography: 2 } },
      { id: 'yes-event', label: 'Yes — volunteered at a college event', weights: { 'event-volunteering': 3 } },
      { id: 'no', label: 'Not yet — starting fresh!', weights: {} },
    ],
  },
  {
    id: 'q4',
    phase: 'core',
    type: 'interest',
    prompt: 'Are you comfortable translating casually between Telugu & English?',
    options: [
      { id: 'fluent', label: 'Yes, fluent in both!', weights: { 'translation-telugu-english': 4, 'content-writing': 1 } },
      { id: 'basic', label: 'I understand well, writing takes a bit', weights: { 'translation-telugu-english': 2 } },
      { id: 'no', label: 'Not my main strength', weights: {} },
    ],
  },
  {
    id: 'q5',
    phase: 'core',
    type: 'tool_rating',
    prompt: 'How comfortable are you with Canva?',
    options: [
      { id: '1', label: '1 · Never tried', weights: {} },
      { id: '2', label: '2 · Used a template once', weights: { 'canva-design': 1 } },
      { id: '3', label: '3 · Make clean posters easily', weights: { 'canva-design': 2 } },
      { id: '4', label: '4 · Very comfortable', weights: { 'canva-design': 3 } },
    ],
  },
  {
    id: 'q6',
    phase: 'adaptive',
    type: 'tool_rating',
    prompt: 'How comfortable are you with Google Sheets / Excel?',
    options: [
      { id: '1', label: '1 · Never tried', weights: {} },
      { id: '2', label: '2 · Basic typing & sorting', weights: { 'data-entry': 2 } },
      { id: '3', label: '3 · Filters & simple formulas', weights: { 'sheets-data-cleaning': 2, 'data-entry': 1 } },
      { id: '4', label: '4 · Very comfortable', weights: { 'sheets-data-cleaning': 3 } },
    ],
  },
  {
    id: 'q7',
    phase: 'adaptive',
    type: 'tool_rating',
    prompt: 'How comfortable are you with CapCut / Reel editing apps?',
    options: [
      { id: '1', label: '1 · Never tried', weights: {} },
      { id: '2', label: '2 · Basic trims', weights: { 'reel-editing': 1 } },
      { id: '3', label: '3 · Cuts + captions + music', weights: { 'reel-editing': 2 } },
      { id: '4', label: '4 · Very comfortable', weights: { 'reel-editing': 3 } },
    ],
  },
  {
    id: 'q8',
    phase: 'adaptive',
    type: 'scenario',
    prompt: 'You have 100 messy event registration rows. What feels most satisfying?',
    options: [
      { id: 'a', label: 'Fixing every duplicate & typo cleanly', weights: { 'sheets-data-cleaning': 3, 'data-entry': 2 } },
      { id: 'b', label: 'Writing a crisp reminder message for attendees', weights: { 'content-writing': 2, 'instagram-captions': 1 } },
      { id: 'c', label: 'Greeting people smoothly at the desk', weights: { 'event-volunteering': 3 } },
      { id: 'd', label: 'Designing the event check-in banner', weights: { 'canva-design': 2 } },
    ],
  },
];

export interface QuizSkillRecommendation {
  slug: string;
  name: string;
  score: number;
  confidence: 'Low' | 'Medium' | 'High';
  why: string;
}

export interface QuizResult {
  version: string;
  track: 'beginner' | 'experienced';
  recommendations: QuizSkillRecommendation[];
}

export function scoreSkillQuiz(answers: Record<string, string>): QuizResult {
  const totals: Record<string, number> = {};
  const reasons: Record<string, string[]> = {};
  let hasExperience = false;

  for (const q of SKILL_QUIZ_QUESTIONS) {
    const pickedId = answers[q.id];
    if (!pickedId) continue;
    const option = q.options.find((o) => o.id === pickedId);
    if (!option) continue;

    if (q.type === 'experience' && pickedId.startsWith('yes-')) {
      hasExperience = true;
    }

    for (const [slug, w] of Object.entries(option.weights)) {
      totals[slug] = (totals[slug] ?? 0) + w;
      if (w >= 2) {
        if (!reasons[slug]) reasons[slug] = [];
        reasons[slug].push(option.label);
      }
    }
  }

  const ranked = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([slug, score]) => {
      const confidence: 'Low' | 'Medium' | 'High' =
        score >= 6 ? 'High' : score >= 3 ? 'Medium' : 'Low';
      const whyList = reasons[slug]?.slice(0, 2) ?? [];
      return {
        slug,
        name: QUIZ_SKILL_LABELS[slug] ?? slug,
        score,
        confidence,
        why:
          whyList.length > 0
            ? `Based on: ${whyList.join(' & ')}.`
            : 'Good starting match from your quiz answers.',
      };
    });

  if (ranked.length === 0) {
    ranked.push({
      slug: 'instagram-captions',
      name: 'Instagram Captions',
      score: 2,
      confidence: 'Low',
      why: 'Popular beginner-friendly starting skill on st. Gigs.',
    });
  }

  return {
    version: SKILL_QUIZ_VERSION,
    track: hasExperience ? 'experienced' : 'beginner',
    recommendations: ranked,
  };
}
