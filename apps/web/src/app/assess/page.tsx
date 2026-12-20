'use client';

import React, { useState } from 'react';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import { RUBRIC_TEMPLATES, scoreRubric } from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';

export default function AssessorPage() {
  const { assessorQueue, gradeAssessorItem } = useDemoStore();
  const [selectedId, setSelectedId] = useState<string>(assessorQueue[0]?.id ?? '');
  const [scores, setScores] = useState<Record<string, number>>({});

  const active = assessorQueue.find((i) => i.id === selectedId);
  const rubric = active ? RUBRIC_TEMPLATES[active.skillSlug] : undefined;
  const pct = rubric ? scoreRubric(rubric.criteria, scores) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Assessor Queue</h1>
        <p className="text-sm text-slate-500">
          Deepa Menon · Senior Content Strategist · Reviews done: 42 · Avg turnaround: 3.4h · Agreement: 94%
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-2.5">
          {assessorQueue.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setScores({});
              }}
              className={`w-full rounded-[16px] border p-4 text-left transition ${
                selectedId === item.id
                  ? 'border-brand-600 bg-brand-50'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-700">{item.skillName}</span>
                <span className="text-[10px] font-semibold text-slate-400">{item.submittedAt}</span>
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900">{item.studentName}</p>
              <p className="text-xs text-slate-500">
                {item.status === 'PENDING' ? 'Awaiting rubric review' : `${item.status} (${item.score}%)`}
              </p>
            </button>
          ))}
        </div>

        <div className="rounded-[16px] border border-slate-200 bg-white p-6 lg:col-span-2">
          {active ? (
            <div className="space-y-5">
              <div>
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                  {active.skillName}
                </span>
                <h2 className="mt-2 text-lg font-extrabold text-slate-900">{active.title}</h2>
                <p className="text-xs text-slate-500">Submitted by {active.studentName} · {active.submittedAt}</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-800">
                {active.submissionText}
              </div>

              {rubric && (
                <div className="space-y-3">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <ClipboardCheck className="h-4 w-4 text-brand-600" /> Score Rubric (1–5)
                  </p>
                  {rubric.criteria.map((c) => (
                    <div key={c.id} className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {c.label} <span className="text-slate-400">({c.weight}%)</span>
                        </p>
                        <p className="text-[11px] text-slate-500">{c.description}</p>
                      </div>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setScores((prev) => ({ ...prev, [c.id]: n }))}
                            className={`h-8 w-8 rounded-lg text-xs font-bold ${
                              scores[c.id] === n
                                ? 'bg-brand-600 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-brand-50'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <p className="text-sm font-bold text-slate-900">Weighted score: {pct}% (Pass ≥ 60%)</p>
                </div>
              )}

              {active.status !== 'PENDING' ? (
                <p className="flex items-center gap-1.5 rounded-xl bg-money-bg px-4 py-3 text-xs font-bold text-money">
                  <CheckCircle2 className="h-4 w-4" /> Reviewed: {active.status} ({active.score}%)
                </p>
              ) : (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => gradeAssessorItem(active.id, Math.max(60, pct), true)}
                    className="rounded-xl bg-money px-5 py-2.5 text-sm font-bold text-white"
                  >
                    Pass & Verify Starter
                  </button>
                  <button
                    type="button"
                    onClick={() => gradeAssessorItem(active.id, pct || 45, false)}
                    className="rounded-xl border border-danger px-5 py-2.5 text-sm font-bold text-danger"
                  >
                    Not yet (feedback)
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Select a submission from the queue.</p>
          )}
        </div>
      </div>
    </div>
  );
}
