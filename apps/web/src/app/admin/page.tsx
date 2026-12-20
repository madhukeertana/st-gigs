'use client';

import React from 'react';
import { AlertTriangle, BadgeCheck, Flag, ShieldAlert } from 'lucide-react';
import { useDemoStore } from '@/lib/demo-store';

export default function AdminPage() {
  const { gigs, pendingEmployers, reports, verifyEmployer } = useDemoStore();
  const flaggedGigs = gigs.filter((g) => g.status === 'FLAGGED');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Trust & Safety Admin Panel</h1>
        <p className="text-sm text-slate-500">
          Verify employers, review scam-flagged gigs, and inspect student reports. All actions are audit-logged.
        </p>
      </div>

      {/* Employer Verification Queue */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <BadgeCheck className="h-5 w-5 text-brand-600" /> Employer Verification Queue
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {pendingEmployers.map((emp) => (
            <div
              key={emp.id}
              className="flex items-center justify-between rounded-[16px] border border-slate-200 bg-white p-5"
            >
              <div>
                <p className="font-bold text-slate-900">{emp.businessName}</p>
                <p className="text-xs text-slate-500">
                  {emp.city} · Status: <strong>{emp.status}</strong>
                </p>
              </div>
              {emp.status === 'PENDING_VERIFICATION' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => verifyEmployer(emp.id, 'VERIFIED')}
                    className="rounded-xl bg-money px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => verifyEmployer(emp.id, 'REJECTED')}
                    className="rounded-xl border border-danger px-3 py-1.5 text-xs font-bold text-danger"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Scam Flagged Gigs */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-danger">
          <ShieldAlert className="h-5 w-5 text-danger" /> Auto-Flagged Scam Gigs ({flaggedGigs.length})
        </h2>
        <div className="space-y-3">
          {flaggedGigs.map((g) => (
            <div
              key={g.id}
              className="rounded-[16px] border border-danger/30 bg-danger-bg p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-danger border border-danger/30">
                    <AlertTriangle className="h-3 w-3" /> UNPUBLISHED · FLAGGED
                  </span>
                  <h3 className="mt-1 font-bold text-slate-900">{g.title}</h3>
                  <p className="text-xs text-slate-700">{g.employerName} — {g.description}</p>
                </div>
              </div>
              {g.scamHits && (
                <ul className="mt-2 list-disc pl-5 text-xs font-semibold text-danger">
                  {g.scamHits.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Student Reports */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <Flag className="h-5 w-5 text-amber-600" /> Open Reports ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <p className="rounded-[16px] border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
            No open reports right now.
          </p>
        ) : (
          reports.map((r) => (
            <div key={r.id} className="rounded-[16px] border border-slate-200 bg-white p-4">
              <p className="text-sm font-bold text-slate-900">{r.targetTitle}</p>
              <p className="text-xs text-slate-600">{r.reason} · {r.at}</p>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
