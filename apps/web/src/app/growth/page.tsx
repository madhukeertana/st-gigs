'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { formatINR } from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';

export default function GrowthAnalysisPage() {
  const { skills, skillHistory, applications, gigs, quizResult } = useDemoStore();

  const paidApps = applications.filter((a) => a.status === 'PAID');
  const totalEarned = paidApps.reduce((s, a) => s + a.payPaise, 0);
  const avgSkillScore = skills.length
    ? Math.round(skills.reduce((s, sk) => s + sk.score, 0) / skills.length)
    : 0;
  const openGigsCount = gigs.filter((g) => g.status === 'PUBLISHED').length;

  const marketDemand = [
    { skill: 'Instagram Captions', open: 14, avgPay: 650_00 },
    { skill: 'Sheets Data Cleaning', open: 11, avgPay: 600_00 },
    { skill: 'Canva Design', open: 9, avgPay: 750_00 },
    { skill: 'Reel Editing', open: 8, avgPay: 1450_00 },
    { skill: 'Telugu→English', open: 6, avgPay: 800_00 },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-10 py-4">
      <section className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-brand-600">
            Live Analysis
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Your skill & earning growth.
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Updates live as you take quizzes, finish Starter Gigs, complete jobs, and receive reviews.
          </p>
        </div>
        <Link
          href="/starter-gigs"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
        >
          Level up a skill <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* Clean KPI Row */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Average Skill Score</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-slate-900">
            {avgSkillScore}
            <span className="text-sm font-normal text-slate-400"> / 100</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Verified Earnings</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-money">
            {formatINR(totalEarned)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Open Verified Gigs</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-slate-900">
            {openGigsCount}
          </p>
        </div>
      </section>

      {/* Skill Levels vs Quiz */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">Skill Scores</h2>
            <span className="text-[11px] text-slate-400">
              {quizResult ? `Quiz track: ${quizResult.track}` : 'Take quiz to seed'}
            </span>
          </div>
          <div className="space-y-4">
            {skills.map((sk) => (
              <div key={sk.skillId}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{sk.name}</span>
                  <span className="tabular-nums text-slate-500">
                    {sk.score}/100 · {sk.level}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      sk.level === 'PROVEN' || sk.level === 'PRO'
                        ? 'bg-money'
                        : sk.score > 0
                          ? 'bg-brand-600'
                          : 'bg-slate-300'
                    }`}
                    style={{ width: `${Math.max(4, sk.score)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Market Demand */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-display text-base font-bold text-slate-900">
              <TrendingUp className="h-4 w-4 text-brand-600" /> Live Market Demand
            </h2>
            <span className="text-[11px] text-slate-400">Demo snapshot</span>
          </div>
          <div className="space-y-3">
            {marketDemand.map((m) => (
              <div
                key={m.skill}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">{m.skill}</p>
                  <p className="text-[11px] text-slate-500">{m.open} open gigs this week</p>
                </div>
                <span className="font-bold tabular-nums text-money">
                  Avg {formatINR(m.avgPay)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Score Events */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 font-display text-base font-bold text-slate-900">
          Recent Evaluation History
        </h2>
        {skillHistory.length === 0 ? (
          <p className="text-xs text-slate-500">Complete your first gig to see evaluation updates.</p>
        ) : (
          <div className="space-y-2.5">
            {skillHistory.map((h, i) => (
              <div
                key={i}
                className="flex flex-col justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-slate-900">{h.skillName}</p>
                  <p className="text-[11px] text-slate-500">
                    {h.gigTitle} · {h.factors.join(', ')}
                  </p>
                </div>
                <span className="font-bold tabular-nums text-money">
                  {h.before} → {h.after} (+{h.after - h.before})
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
