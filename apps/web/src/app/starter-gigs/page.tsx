'use client';

import React, { useState } from 'react';
import { Award, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { formatINR, RUBRIC_TEMPLATES } from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';

export default function StarterGigsPage() {
  const { starterGigs, submitStarterAttempt } = useDemoStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Starter Gigs (First Job = First Assessment)</h1>
        <p className="text-sm text-slate-500">
          Every Starter Gig is either <strong>paid via st. escrow</strong> or clearly labelled <strong>Practice (st.-owned)</strong>. Employers can never collect free real work.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {starterGigs.map((sg) => {
          const rubric = RUBRIC_TEMPLATES[sg.skillSlug];
          const isOpen = activeId === sg.id;
          return (
            <div key={sg.id} className="flex flex-col justify-between rounded-[16px] border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                    {sg.skillName}
                  </span>
                  {sg.isPractice ? (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      Practice (unpaid)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-money-bg px-2.5 py-0.5 text-[11px] font-bold text-money">
                      <ShieldCheck className="h-3 w-3" /> {formatINR(sg.payPaise ?? 0)}
                    </span>
                  )}
                </div>

                <h2 className="text-base font-bold text-slate-900">{sg.title}</h2>
                <p className="mt-1 text-xs text-slate-600">{sg.brief}</p>
                <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <Clock className="h-3 w-3" /> {sg.durationLabel} · Pass ≥ 60%
                </p>

                {rubric && (
                  <div className="mt-3 rounded-xl bg-slate-50 p-3">
                    <p className="mb-1 text-[11px] font-bold text-slate-700">Published Rubric</p>
                    <div className="flex flex-wrap gap-1.5">
                      {rubric.criteria.map((c) => (
                        <span key={c.id} className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 border border-slate-200">
                          {c.label} {c.weight}%
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {sg.feedback && (
                  <p
                    className={`mt-3 rounded-xl px-3 py-2 text-xs font-semibold ${
                      sg.status === 'PASSED'
                        ? 'bg-money-bg text-money'
                        : 'bg-pending-bg text-amber-800'
                    }`}
                  >
                    {sg.status === 'PASSED' ? '✓ ' : 'Not yet — '}
                    {sg.lastScore ? `${sg.lastScore}% · ` : ''}
                    {sg.feedback}
                  </p>
                )}

                {isOpen && (
                  <div className="mt-3 space-y-2">
                    <textarea
                      rows={3}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Paste your work or link (min 25 chars to pass demo rubric)..."
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        submitStarterAttempt(sg.id, draft);
                        setDraft('');
                        setActiveId(null);
                      }}
                      className="w-full rounded-xl bg-brand-600 py-2 text-xs font-bold text-white hover:bg-brand-700"
                    >
                      Submit for Rubric Evaluation
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-4">
                {sg.status === 'PASSED' ? (
                  <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-money-bg py-2.5 text-xs font-bold text-money">
                    <CheckCircle2 className="h-4 w-4" /> Verified · Starter Unlocked
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveId(isOpen ? null : sg.id)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    <Award className="h-4 w-4" />
                    {sg.status === 'NOT_YET' ? 'Retry Starter Gig' : isOpen ? 'Close' : 'Start Assessment Gig'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
