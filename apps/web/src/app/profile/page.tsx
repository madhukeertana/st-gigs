'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, BadgeCheck, Eye, Lock, TrendingUp } from 'lucide-react';
import { useDemoStore } from '@/lib/demo-store';
import { SkillBadge } from '@/components/ui';

export default function ProfilePage() {
  const { studentName, studentCollege, studentCity, skills, skillHistory, applications, portfolio, addPortfolioItem } = useDemoStore();
  const [publicView, setPublicView] = useState(false);
  const [showAddPf, setShowAddPf] = useState(false);
  const [pfTitle, setPfTitle] = useState('');
  const [pfSkill, setPfSkill] = useState('Instagram Captions');
  const [pfUrl, setPfUrl] = useState('');
  const [pfDesc, setPfDesc] = useState('');

  const verifiedCount = skills.filter((s) => s.verified).length;
  const completedCount = applications.filter((a) => a.status === 'PAID').length;
  const completeness = Math.min(100, 45 + verifiedCount * 18 + completedCount * 15);
  const reviewedApps = applications.filter((a) => a.reviewStars);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Student Profile</h1>
          <p className="text-sm text-slate-500">Proof over resume. Verified skills and real reviews unlock better gigs.</p>
        </div>
        <button
          type="button"
          onClick={() => setPublicView((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700"
        >
          <Eye className="h-4 w-4" />
          {publicView ? 'Switch to Private View' : 'Preview Public Share Link'}
        </button>
      </div>

      <div className="rounded-[16px] border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-slate-900">{studentName}</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                <BadgeCheck className="h-3.5 w-3.5" /> Student verified
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              {studentCollege} · {studentCity}
            </p>
            {publicView ? (
              <p className="mt-2 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                <Lock className="h-3 w-3" /> Email & phone hidden on public profile
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500">ananya.student@demo.st (hidden until hired)</p>
            )}
          </div>
          <div className="w-full sm:w-64">
            <div className="mb-1 flex justify-between text-xs font-bold">
              <span>Profile completeness</span>
              <span className="text-brand-600">{completeness}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-all"
                style={{ width: `${completeness}%` }}
              />
            </div>
            {completeness < 100 && (
              <Link href="/skill-quiz" className="mt-1.5 inline-block text-[11px] font-bold text-brand-600 hover:underline">
                Next action: Take the Skill Quiz +15% →
              </Link>
            )}
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Skills & Verified Levels</h3>
            <Link href="/starter-gigs" className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline">
              <Award className="h-3.5 w-3.5" /> Unlock more via Starter Gigs →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <SkillBadge
                key={s.skillId}
                name={s.name}
                verified={s.verified}
                level={s.level}
                score={s.score}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Portfolio Builder */}
      <div className="rounded-[16px] border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Portfolio & Proof of Work ({portfolio.length})</h3>
          <button
            type="button"
            onClick={() => setShowAddPf((v) => !v)}
            className="rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-100"
          >
            {showAddPf ? 'Cancel' : '+ Add Project'}
          </button>
        </div>

        {showAddPf && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!pfTitle.trim()) return;
              addPortfolioItem({
                title: pfTitle,
                skill: pfSkill,
                url: pfUrl || 'https://example.com',
                description: pfDesc || 'Student project sample.',
              });
              setPfTitle('');
              setPfUrl('');
              setPfDesc('');
              setShowAddPf(false);
            }}
            className="mb-4 grid gap-2 rounded-xl bg-slate-50 p-4 sm:grid-cols-2"
          >
            <input
              required
              value={pfTitle}
              onChange={(e) => setPfTitle(e.target.value)}
              placeholder="Project title"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <input
              value={pfSkill}
              onChange={(e) => setPfSkill(e.target.value)}
              placeholder="Skill used"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <input
              value={pfUrl}
              onChange={(e) => setPfUrl(e.target.value)}
              placeholder="Link (GitHub / Canva / Docs)"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <input
              value={pfDesc}
              onChange={(e) => setPfDesc(e.target.value)}
              placeholder="Short 1-line description"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-bold text-white sm:col-span-2">
              Save Project to Portfolio
            </button>
          </form>
        )}

        <div className="grid gap-3 md:grid-cols-2">
          {portfolio.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                  {item.skill}
                </span>
                <span className="text-[10px] text-slate-400">{item.createdAt}</span>
              </div>
              <p className="mt-2 font-bold text-slate-900">{item.title}</p>
              <p className="mt-0.5 text-slate-600">{item.description}</p>
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block font-bold text-brand-600 hover:underline"
              >
                View sample →
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Growth & Skill Score History */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[16px] border border-slate-200 bg-white p-5">
          <h3 className="mb-3 flex items-center justify-between text-sm font-bold text-slate-900">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-brand-600" /> Skill Score History
            </span>
            <Link href="/growth" className="text-xs font-semibold text-brand-600 hover:underline">
              Live Analysis →
            </Link>
          </h3>
          {skillHistory.length === 0 ? (
            <p className="text-xs text-slate-500">Complete your first gig to see your growth.</p>
          ) : (
            <div className="space-y-2.5">
              {skillHistory.map((h, i) => (
                <div key={i} className="rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-900">{h.skillName}</span>
                    <span className="text-money">
                      {h.after >= h.before ? '+' : ''}
                      {h.after - h.before} ({h.before} → {h.after})
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {h.gigTitle} · {h.factors.join(', ')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[16px] border border-slate-200 bg-white p-5">
          <h3 className="mb-3 text-sm font-bold text-slate-900">Verified Employer Reviews</h3>
          {reviewedApps.length === 0 ? (
            <p className="text-xs text-slate-500">No reviews yet. Reviews appear after PAID gigs.</p>
          ) : (
            <div className="space-y-2.5">
              {reviewedApps.map((a) => (
                <div key={a.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between font-bold">
                    <span>{a.employerName}</span>
                    <span className="text-pending">{'★'.repeat(a.reviewStars ?? 5)}</span>
                  </div>
                  <p className="mt-1 text-slate-600">&ldquo;{a.reviewComment}&rdquo;</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
