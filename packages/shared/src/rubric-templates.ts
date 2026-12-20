export interface RubricCriterion {
  id: string;
  label: string;
  weight: number; // sums to 100
  description: string;
}

export interface RubricTemplateDef {
  skillSlug: string;
  title: string;
  criteria: RubricCriterion[];
}

export const RUBRIC_TEMPLATES: Record<string, RubricTemplateDef> = {
  'instagram-captions': {
    skillSlug: 'instagram-captions',
    title: 'Instagram Captions Rubric',
    criteria: [
      { id: 'hook', label: 'Hook', weight: 30, description: 'Stops the scroll in the first line.' },
      { id: 'voice', label: 'Brand voice', weight: 25, description: 'Fits student/café tone naturally.' },
      { id: 'clarity', label: 'Clarity', weight: 20, description: 'Easy to read, crisp phrasing.' },
      { id: 'cta', label: 'Call to action', weight: 20, description: 'Drives saves, comments, or visits.' },
      { id: 'format', label: 'Format', weight: 5, description: 'Line breaks & relevant hashtags.' },
    ],
  },
  'canva-design': {
    skillSlug: 'canva-design',
    title: 'Canva Design Rubric',
    criteria: [
      { id: 'hierarchy', label: 'Visual hierarchy', weight: 35, description: 'Clear focal point and readable titles.' },
      { id: 'brand', label: 'Brand consistency', weight: 25, description: 'Palette, fonts, and spacing match brief.' },
      { id: 'creativity', label: 'Creativity', weight: 20, description: 'Original layout, not generic clutter.' },
      { id: 'export', label: 'Export quality', weight: 20, description: 'Correct dimensions and editable link.' },
    ],
  },
  'sheets-data-cleaning': {
    skillSlug: 'sheets-data-cleaning',
    title: 'Sheets Data Cleaning Rubric',
    criteria: [
      { id: 'accuracy', label: 'Accuracy', weight: 40, description: 'Duplicates and typos caught accurately.' },
      { id: 'formulas', label: 'Formulas', weight: 30, description: 'Uses clean functions like TRIM/UNIQUE.' },
      { id: 'consistency', label: 'Formatting', weight: 30, description: 'Uniform phone, email, and city columns.' },
    ],
  },
  'reel-editing': {
    skillSlug: 'reel-editing',
    title: 'Reel Editing Rubric',
    criteria: [
      { id: 'pacing', label: 'Pacing & hook', weight: 35, description: 'Strong first 3 seconds and tight cuts.' },
      { id: 'captions', label: 'Captions & audio', weight: 35, description: 'Readable subtitles synced with beat.' },
      { id: 'export', label: 'Export specs', weight: 30, description: '1080×1920 vertical, clean framing.' },
    ],
  },
  'translation-telugu-english': {
    skillSlug: 'translation-telugu-english',
    title: 'Telugu→English Translation Rubric',
    criteria: [
      { id: 'meaning', label: 'Meaning accuracy', weight: 40, description: 'Preserves intent and idioms.' },
      { id: 'naturalness', label: 'Natural English', weight: 35, description: 'Reads smoothly for students.' },
      { id: 'grammar', label: 'Grammar & tone', weight: 25, description: 'No awkward literal phrasing.' },
    ],
  },
  'event-volunteering': {
    skillSlug: 'event-volunteering',
    title: 'Event Volunteering Readiness Rubric',
    criteria: [
      { id: 'punctuality', label: 'Reliability plan', weight: 35, description: 'Clear shift prep and escalation steps.' },
      { id: 'comms', label: 'Attendee comms', weight: 35, description: 'Warm, calm handling of queues.' },
      { id: 'coordination', label: 'Team coordination', weight: 30, description: 'Follows organizer SOP clearly.' },
    ],
  },
};

export function scoreRubric(
  criteria: RubricCriterion[],
  scores: Record<string, number>, // 1–5 per criterion id
): number {
  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);
  if (totalWeight <= 0) return 0;
  const weighted = criteria.reduce((sum, c) => {
    const val = Math.max(0, Math.min(5, scores[c.id] ?? 0));
    return sum + (val / 5) * c.weight;
  }, 0);
  return Math.round((weighted / totalWeight) * 100);
}
