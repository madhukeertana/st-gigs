'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  APPLICATION_TAB_GROUPS,
  formatINR,
  getNextActionHint,
  STATUS_LABELS,
} from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';
import { EmptyState, StatusTimeline } from '@/components/ui';

type TabKey = keyof typeof APPLICATION_TAB_GROUPS;

export default function MyGigsPage() {
  const { applications, transitionApplication, submitWork, approveAndPay } = useDemoStore();
  const [tab, setTab] = useState<TabKey>('ACTIVE');
  const [note, setNote] = useState('Here are my 3 Instagram captions + hashtag sets!');
  const [link, setLink] = useState('https://docs.google.com/document/d/demo-captions');

  const tabItems = applications.filter((a) =>
    (APPLICATION_TAB_GROUPS[tab] as readonly string[]).includes(a.status),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Gigs</h1>
        <p className="text-sm text-slate-500">
          Every application step is tracked on a tamper-proof status timeline.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(['ACTIVE', 'IN_REVIEW', 'COMPLETED', 'CLOSED'] as TabKey[]).map((key) => {
          const count = applications.filter((a) =>
            (APPLICATION_TAB_GROUPS[key] as readonly string[]).includes(a.status),
          ).length;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === key
                  ? 'bg-[var(--st-red-600)] text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {key.replace('_', ' ')} ({count})
            </button>
          );
        })}
      </div>

      {tabItems.length === 0 ? (
        <EmptyState
          title={`No ${tab.toLowerCase().replace('_', ' ')} gigs yet`}
          description="Try the First ₹500 rail to discover beginner-friendly gigs with escrow-secured pay."
          ctaLabel="Explore First ₹500 Rail →"
          ctaHref="/"
        />
      ) : (
        <div className="space-y-4">
          {tabItems.map((app) => (
            <div
              key={app.id}
              className="rounded-[16px] border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-bold ${
                      app.status === 'PAID'
                        ? 'bg-[var(--money-green-bg)] text-[var(--money-green)]'
                        : 'bg-[var(--st-red-50)] text-[var(--st-red-600)]'
                    }`}
                  >
                    {STATUS_LABELS[app.status]}
                  </span>
                  <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">{app.gigTitle}</h2>
                  <p className="text-xs text-slate-500">
                    {app.employerName} · Match {app.matchScore}/100 · {formatINR(app.payPaise)}
                  </p>
                  <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                    Next action: {getNextActionHint(app.status, app.deadlineLabel)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {app.status === 'APPLIED' && (
                    <button
                      type="button"
                      onClick={() =>
                        transitionApplication(app.id, 'SHORTLISTED', 'Employer shortlisted your verified profile.')
                      }
                      className="rounded-xl border border-[var(--st-red-600)] px-3 py-1.5 text-xs font-bold text-[var(--st-red-600)]"
                    >
                      Simulate: Shortlist
                    </button>
                  )}
                  {app.status === 'SHORTLISTED' && (
                    <button
                      type="button"
                      onClick={() =>
                        transitionApplication(app.id, 'HIRED', 'You are hired! Escrow is locked for your payout.')
                      }
                      className="rounded-xl bg-[var(--st-red-600)] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Simulate: Hire
                    </button>
                  )}
                  {app.status === 'WORK_SUBMITTED' && (
                    <button
                      type="button"
                      onClick={() => approveAndPay(app.id)}
                      className="rounded-xl bg-[var(--money-green)] px-4 py-1.5 text-xs font-bold text-white"
                    >
                      Simulate: Employer Approve & Pay
                    </button>
                  )}
                  {app.status === 'PAID' && (
                    <Link
                      href="/earnings"
                      className="rounded-xl bg-[var(--money-green)] px-4 py-1.5 text-xs font-bold text-white"
                    >
                      View Receipt 🎉
                    </Link>
                  )}
                </div>
              </div>

              {app.status === 'HIRED' && (
                <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold text-slate-800">Submit your deliverable</p>
                  <input
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => submitWork(app.id, note, link)}
                    className="rounded-xl bg-[var(--st-red-600)] px-4 py-2 text-xs font-bold text-white"
                  >
                    Submit Work for Review
                  </button>
                </div>
              )}

              <div className="mt-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Status Timeline
                </p>
                <StatusTimeline events={app.events} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
