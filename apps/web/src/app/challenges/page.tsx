'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { useDemoStore } from '@/lib/demo-store';

interface ChallengeQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface ChallengeDef {
  id: string;
  skillId: string;
  title: string;
  questions: ChallengeQuestion[];
}

const CHALLENGES: ChallengeDef[] = [
  {
    id: 'chal-captions',
    skillId: 'instagram-captions',
    title: 'Instagram Captions for BrewCraft Café',
    questions: [
      {
        prompt: 'Which opening hook works best for an Iced Filter Coffee launch Reel?',
        options: [
          'Today we are happy to announce a new drink item.',
          'POV: Your 11 PM assignment just met its match ☕',
          'Coffee is available in our store starting Monday.',
        ],
        correctIndex: 1,
        explanation: 'Relatable POV hooks stop students from scrolling in the first second.',
      },
      {
        prompt: 'How many focused hashtags usually perform best on a local café post?',
        options: ['0 hashtags', '5–10 local & niche hashtags', '30 random hashtags'],
        correctIndex: 1,
        explanation: 'Targeted local hashtags reach real Hyderabad students better than spam tags.',
      },
      {
        prompt: 'What belongs at the end of a student-focused promo caption?',
        options: ['A clear CTA ("Tag your study buddy")', 'No ending', 'A legal disclaimer'],
        correctIndex: 0,
        explanation: 'A friendly call to action boosts comments, shares, and footfall.',
      },
      {
        prompt: 'Which tone best fits a campus café brand?',
        options: ['Warm, witty, conversational', 'Overly corporate jargon', 'All caps shouting'],
        correctIndex: 0,
        explanation: 'Authentic conversational voice builds trust with Gen-Z audiences.',
      },
    ],
  },
  {
    id: 'chal-excel',
    skillId: 'sheets-data-cleaning',
    title: 'Spot Data Errors in a Fest Sheet',
    questions: [
      {
        prompt: 'Which formula removes extra leading and trailing spaces?',
        options: ['=SUM(A2)', '=NOW()', '=TRIM(A2)'],
        correctIndex: 2,
        explanation: 'TRIM() strips accidental whitespace before/after text entries.',
      },
      {
        prompt: 'Which email entry has a formatting error that would bounce?',
        options: ['riya@osmania.ac.in', 'arjun@gmail,com', 'meera@bits.edu.in'],
        correctIndex: 1,
        explanation: 'Commas are invalid in email domain names — it should be a dot.',
      },
      {
        prompt: 'Which phone number is missing a digit for India (+91)?',
        options: ['9876543210', '912345678', '7012345678'],
        correctIndex: 1,
        explanation: 'Indian mobile numbers contain exactly 10 digits.',
      },
      {
        prompt: 'Best quick way to list unique college names from column B?',
        options: ['=UNIQUE(B2:B100)', '=LEN(B2)', '=TODAY()'],
        correctIndex: 0,
        explanation: 'UNIQUE() instantly removes duplicate entries.',
      },
    ],
  },
  {
    id: 'chal-social',
    skillId: 'social-media',
    title: 'Read Social Media Metrics',
    questions: [
      {
        prompt: 'Which metric best signals that students want to revisit a carousel tips post?',
        options: ['Saves', 'Font size', 'Bio length'],
        correctIndex: 0,
        explanation: 'Saves show high practical value and boost algorithmic reach.',
      },
      {
        prompt: 'If a Reel has high views but 0 profile visits, what likely needs fixing?',
        options: ['Clearer CTA / value proposition', 'Lower video resolution', 'More emojis'],
        correctIndex: 0,
        explanation: 'Viewers watched but had no compelling reason to click through.',
      },
      {
        prompt: 'Which metric shows how many unique people saw your post?',
        options: ['Reach', 'Font weight', 'Hashtag count'],
        correctIndex: 0,
        explanation: 'Reach counts unique accounts; impressions counts total views.',
      },
      {
        prompt: 'Best story sticker to gather quick audience opinions?',
        options: ['Poll sticker', 'Mute button', 'Blank slide'],
        correctIndex: 0,
        explanation: 'Polls are low-friction and encourage immediate tapping.',
      },
    ],
  },
];

export default function SkillChallengesPage() {
  const { skills, awardSkillBadge } = useDemoStore();
  const [answers, setAnswers] = useState<Record<string, Record<number, number>>>({});
  const [results, setResults] = useState<Record<string, { score: number; passed: boolean }>>({});

  const handleCheck = (c: ChallengeDef) => {
    const picked = answers[c.id] ?? {};
    const correct = c.questions.filter((q, idx) => picked[idx] === q.correctIndex).length;
    const score = Math.round((correct / c.questions.length) * 100);
    const passed = score >= 75;
    setResults((prev) => ({ ...prev, [c.id]: { score, passed } }));
    if (passed) {
      awardSkillBadge(c.skillId, 'PROVEN');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Skill Challenges</h1>
          <p className="text-sm text-slate-500">
            Fast-track your skills with 4-question challenges, or prove them in a paid Starter Gig.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/skill-quiz"
            className="inline-flex items-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-bold text-brand-700"
          >
            <Sparkles className="h-3.5 w-3.5" /> Skill Quiz
          </Link>
          <Link
            href="/starter-gigs"
            className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white"
          >
            <Award className="h-3.5 w-3.5" /> Starter Gigs →
          </Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {CHALLENGES.map((c) => {
          const isEarned = skills.find((s) => s.skillId === c.skillId)?.verified ?? false;
          const res = results[c.id];
          return (
            <div key={c.id} className="flex flex-col justify-between rounded-[16px] border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                    <Clock className="h-3 w-3" /> 4 questions · 5 min
                  </span>
                  {isEarned && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-money-bg px-2.5 py-1 text-[11px] font-bold text-money">
                      <CheckCircle2 className="h-3 w-3" /> Verified
                    </span>
                  )}
                </div>
                <h2 className="text-base font-bold text-slate-900">{c.title}</h2>

                <div className="mt-4 space-y-4">
                  {c.questions.map((q, qIdx) => (
                    <div key={q.prompt} className="space-y-1.5">
                      <p className="text-xs font-bold text-slate-800">
                        {qIdx + 1}. {q.prompt}
                      </p>
                      {q.options.map((opt, optIdx) => (
                        <label
                          key={opt}
                          className={`flex cursor-pointer items-start gap-2 rounded-xl border p-2 text-xs transition ${
                            answers[c.id]?.[qIdx] === optIdx
                              ? 'border-brand-600 bg-brand-50 font-semibold text-slate-900'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`${c.id}-${qIdx}`}
                            checked={answers[c.id]?.[qIdx] === optIdx}
                            onChange={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [c.id]: { ...(prev[c.id] ?? {}), [qIdx]: optIdx },
                              }))
                            }
                            className="mt-0.5 accent-brand-600"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                      {res && (
                        <p className="text-[11px] text-slate-500">
                          {answers[c.id]?.[qIdx] === q.correctIndex ? '✓ ' : 'Tip: '}
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 space-y-2">
                {res && (
                  <p
                    className={`rounded-xl px-3 py-2 text-xs font-bold ${
                      res.passed ? 'bg-money-bg text-money' : 'bg-pending-bg text-amber-800'
                    }`}
                  >
                    Score: {res.score}% —{' '}
                    {res.passed
                      ? 'Passed! Verified PROVEN badge added.'
                      : 'Not yet — review the tips above and retry!'}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => handleCheck(c)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                >
                  <Award className="h-4 w-4" /> Check & Earn Badge
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
