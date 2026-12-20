'use client';

import React from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Circle, Sparkles, UserCheck } from 'lucide-react';
import { formatINR } from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';
import { GigCard } from '@/components/ui';

export default function First500QuestPage() {
  const { skills, portfolio, applications, gigs, bookmarks, toggleBookmark, getMatchForGig, quizResult } = useDemoStore();

  const totalEarned = applications
    .filter((a) => a.status === 'PAID')
    .reduce((sum, a) => sum + a.payPaise, 0);
  const targetPaise = 500_00;
  const pct = Math.min(100, Math.round((totalEarned / targetPaise) * 100));

  const steps = [
    { label: 'Complete student profile', done: true, href: '/profile' },
    { label: 'Take the 4-min Skill Quiz', done: Boolean(quizResult), href: '/skill-quiz' },
    { label: 'Add 1 portfolio sample', done: portfolio.length > 0, href: '/profile' },
    { label: 'Earn your first Verified badge', done: skills.some((s) => s.verified), href: '/starter-gigs' },
    { label: 'Apply to a beginner ₹500 gig', done: applications.length > 0, href: '/' },
    { label: 'Reach ₹500 verified earnings', done: totalEarned >= targetPaise, href: '/earnings' },
  ];

  const beginnerGigs = gigs.filter(
    (g) => g.status === 'PUBLISHED' && g.beginnerFriendly && g.payPaise <= 1000_00,
  );

  return (
    <div className="space-y-8">
      {/* Progress Banner */}
      <section className="bg-brand-gradient rounded-[20px] p-6 text-white md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="mb-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" /> Your First ₹500 Quest
            </p>
            <h1 className="text-2xl font-extrabold md:text-3xl">
              {totalEarned >= targetPaise
                ? 'Quest Complete! You crossed ₹500 🎉'
                : `${formatINR(totalEarned)} / ₹500 earned`}
            </h1>
            <p className="mt-1 text-sm text-rose-50">
              A step-by-step path built for first-year students with zero professional experience.
            </p>
          </div>
          <div className="w-full max-w-xs rounded-2xl bg-white/15 p-4">
            <div className="mb-1 flex justify-between text-xs font-bold">
              <span>Quest Progress</span>
              <span>{pct}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-white transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Checklist */}
        <div className="space-y-3 rounded-[16px] border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-extrabold text-slate-900">Quest Steps</h2>
          <div className="space-y-2.5">
            {steps.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 transition hover:border-brand-400 hover:bg-brand-50/40"
              >
                <div className="flex items-center gap-3">
                  {s.done ? (
                    <CheckCircle2 className="h-5 w-5 text-money" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-300" />
                  )}
                  <span className={`text-sm font-semibold ${s.done ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                    {s.label}
                  </span>
                </div>
                <span className="text-xs font-bold text-brand-600">{s.done ? 'Done' : 'Start →'}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Senior Buddy Card */}
        <aside className="space-y-4">
          <div className="rounded-[16px] border border-slate-200 bg-white p-5">
            <div className="mb-2 flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-brand-600" />
              <h3 className="text-sm font-bold text-slate-900">Your Student Buddy</h3>
            </div>
            <p className="text-sm font-bold text-slate-900">Arjun Nair · Year 3</p>
            <p className="text-xs text-slate-500">Proven in Instagram Captions · 4 completed gigs</p>
            <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
              &ldquo;Tip: Pick one Starter Gig today and write a crisp hook in the first line. That alone doubles your shortlist rate!&rdquo;
            </p>
          </div>
          <div className="rounded-[16px] border border-brand-200 bg-brand-50 p-5">
            <Award className="mb-2 h-5 w-5 text-brand-600" />
            <h3 className="text-sm font-bold text-brand-900">Note on Fairness</h3>
            <p className="mt-1 text-xs text-slate-700">
              Earnings are never guaranteed, but every gig in this quest is escrow-funded and verified so legitimate effort is paid fairly.
            </p>
          </div>
        </aside>
      </div>

      {/* Curated Gigs */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">Achievable Beginner Gigs</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {beginnerGigs.map((g) => {
            const match = getMatchForGig(g);
            return (
              <GigCard
                key={g.id}
                gig={g}
                score={match.score}
                reasons={match.reasons}
                bookmarked={bookmarks.includes(g.id)}
                onToggleBookmark={() => toggleBookmark(g.id)}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
