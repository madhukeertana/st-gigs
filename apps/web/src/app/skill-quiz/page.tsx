'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Award, Sparkles } from 'lucide-react';
import { SKILL_QUIZ_QUESTIONS } from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';

export default function SkillQuizPage() {
  const { submitQuiz, quizResult } = useDemoStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(Boolean(quizResult));

  const current = SKILL_QUIZ_QUESTIONS[step]!;
  const progress = Math.round(((step + 1) / SKILL_QUIZ_QUESTIONS.length) * 100);

  const handlePick = (optionId: string) => {
    const nextAnswers = { ...answers, [current.id]: optionId };
    setAnswers(nextAnswers);
    if (step + 1 < SKILL_QUIZ_QUESTIONS.length) {
      setStep((s) => s + 1);
    } else {
      submitQuiz(nextAnswers);
      setShowResults(true);
    }
  };

  if (showResults && quizResult) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="bg-brand-gradient rounded-[20px] p-6 text-white">
          <p className="mb-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" /> Starting skill profile ready
          </p>
          <h1 className="text-2xl font-extrabold">Your suggested starting skills</h1>
          <p className="mt-1 text-xs text-rose-50">
            This is a starting point, not a label. Your real work will refine it.
          </p>
        </div>

        <div className="space-y-3">
          {quizResult.recommendations.map((rec) => (
            <div key={rec.slug} className="rounded-[16px] border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">{rec.name}</h2>
                <span className="rounded-full bg-brand-50 px-3 py-0.5 text-xs font-bold text-brand-700">
                  {rec.confidence} confidence
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-600"
                  style={{ width: `${Math.min(100, rec.score * 12)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-600">{rec.why}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/starter-gigs"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-700"
          >
            <Award className="h-4 w-4" />
            {quizResult.track === 'beginner'
              ? 'Prove it with a Starter Gig →'
              : 'Fast-track with a Skill Challenge →'}
          </Link>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setShowResults(false);
            }}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700"
          >
            Retake Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-500">
          <span>
            Question {step + 1} of {SKILL_QUIZ_QUESTIONS.length} ·{' '}
            {current.phase === 'adaptive' ? 'Tailored to you' : 'Core'}
          </span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-brand-50">
          <div
            className="h-full rounded-full bg-brand-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand-600">
          {current.type.replace('_', ' ')}
        </p>
        <h1 className="text-xl font-extrabold text-slate-900">{current.prompt}</h1>

        <div className="mt-5 space-y-2.5">
          {current.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handlePick(opt.id)}
              className={`w-full rounded-xl border p-4 text-left text-sm font-semibold transition ${
                answers[current.id] === opt.id
                  ? 'border-brand-600 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:bg-brand-50/40'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <span className="text-[11px] text-slate-400">
            This is a starting point, not a label.
          </span>
        </div>
      </div>
    </div>
  );
}
