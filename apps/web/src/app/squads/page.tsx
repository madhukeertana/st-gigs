'use client';

import React, { useState } from 'react';
import { CheckCircle2, Sparkles, Users } from 'lucide-react';
import { formatINR } from '@st-gigs/shared';

interface SquadMember {
  id: string;
  name: string;
  role: string;
  skillScore: number;
  splitPercent: number;
}

const SUGGESTED_TEAM: SquadMember[] = [
  { id: 'm1', name: 'Karthik Rao', role: 'Lead Event Volunteer', skillScore: 61, splitPercent: 20 },
  { id: 'm2', name: 'Ananya Reddy', role: 'Event Volunteer', skillScore: 42, splitPercent: 20 },
  { id: 'm3', name: 'Priya Sharma', role: 'Event Volunteer', skillScore: 48, splitPercent: 20 },
  { id: 'm4', name: 'Rahul Varma', role: 'Event Volunteer', skillScore: 40, splitPercent: 20 },
  { id: 'm5', name: 'Sneha Iyer', role: 'Event Photographer', skillScore: 63, splitPercent: 20 },
];

export default function SquadsPage() {
  const [mode, setMode] = useState<'STUDENT' | 'EMPLOYER'>('STUDENT');
  const [members, setMembers] = useState<SquadMember[]>(SUGGESTED_TEAM);
  const [submitted, setSubmitted] = useState(false);

  const totalSplit = members.reduce((sum, m) => sum + m.splitPercent, 0);
  const gigPayPaise = 4000_00; // Techfest Hyderabad 2027 — ₹4,000 total

  const updateSplit = (id: string, value: number) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, splitPercent: Math.max(0, Math.min(100, value)) } : m)),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Team & Squad Gigs</h1>
          <p className="text-sm text-slate-500">
            Collaborate on larger gigs with transparent payout splits agreed in-app (must total 100%).
          </p>
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('STUDENT')}
            className={`rounded-lg px-3 py-1.5 ${mode === 'STUDENT' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-600'}`}
          >
            Student Squad
          </button>
          <button
            type="button"
            onClick={() => setMode('EMPLOYER')}
            className={`rounded-lg px-3 py-1.5 ${mode === 'EMPLOYER' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-600'}`}
          >
            Employer Team Builder
          </button>
        </div>
      </div>

      {/* Featured Team Gig */}
      <div className="rounded-[16px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
              <Users className="h-3 w-3" /> Techfest Hyderabad 2027
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-slate-900">
              Event Squad (4× Volunteer + 1× Photographer)
            </h2>
            <p className="text-xs text-slate-500">
              On-site Hyderabad · Escrow funded · Combined team score: {Math.round(members.reduce((s, m) => s + m.skillScore, 0) / members.length)}/100
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-extrabold text-money">{formatINR(gigPayPaise)}</p>
            <p className="text-[11px] text-slate-500">Total squad pool</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-slate-900">
            {mode === 'EMPLOYER' ? 'Suggested Team (Greedy Match by Skill Score)' : 'Squad Members & Payout Split'}
          </p>
          <button
            type="button"
            onClick={() => setMembers(SUGGESTED_TEAM)}
            className="inline-flex items-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700"
          >
            <Sparkles className="h-3.5 w-3.5" /> Reset Equal Split (20% each)
          </button>
        </div>

        <div className="mt-3 space-y-2.5">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{m.name}</p>
                <p className="text-xs text-slate-500">
                  {m.role} · Skill Score {m.skillScore}/100
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-slate-500">Split %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={m.splitPercent}
                  onChange={(e) => updateSplit(m.id, Number(e.target.value))}
                  className="w-20 rounded-lg border border-slate-200 px-2.5 py-1 text-center text-xs font-bold"
                />
                <span className="w-20 text-right text-sm font-extrabold text-money">
                  {formatINR(Math.round((gigPayPaise * m.splitPercent) / 100))}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
          <p className={`text-xs font-bold ${totalSplit === 100 ? 'text-money' : 'text-danger'}`}>
            Total split: {totalSplit}% {totalSplit === 100 ? '✓ Valid' : '(Must equal exactly 100%)'}
          </p>

          {submitted ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-money-bg px-4 py-2 text-xs font-bold text-money">
              <CheckCircle2 className="h-4 w-4" />
              {mode === 'EMPLOYER' ? 'Team offers sent!' : 'Squad application submitted!'}
            </span>
          ) : (
            <button
              type="button"
              disabled={totalSplit !== 100}
              onClick={() => setSubmitted(true)}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-40"
            >
              {mode === 'EMPLOYER' ? 'Send Offers to Squad' : 'Apply as Squad'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
