'use client';

import React from 'react';
import { CheckCircle2, PartyPopper, Wallet } from 'lucide-react';
import { formatINR } from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';
import { EmptyState } from '@/components/ui';

export default function EarningsPage() {
  const { applications, celebrateFirstPaid, clearCelebration } = useDemoStore();
  const paidApps = applications.filter((a) => a.status === 'PAID');
  const pendingApps = applications.filter((a) =>
    ['WORK_SUBMITTED', 'APPROVED', 'PAYMENT_PROCESSING'].includes(a.status),
  );

  const totalPaid = paidApps.reduce((sum, a) => sum + a.payPaise, 0);
  const totalPending = pendingApps.reduce((sum, a) => sum + a.payPaise, 0);

  return (
    <div className="space-y-6">
      {celebrateFirstPaid && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-[16px] bg-gradient-to-r from-[var(--money-green)] to-[var(--money-green)] p-5 text-white shadow-md sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <PartyPopper className="h-8 w-8 shrink-0" />
            <div>
              <h2 className="text-lg font-extrabold">You earned your first ₹500! 🎉</h2>
              <p className="text-xs text-emerald-50">
                Your escrow payout settled safely with a verifiable receipt ID.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearCelebration}
            className="rounded-xl bg-white/20 px-4 py-1.5 text-xs font-bold hover:bg-white/30"
          >
            Dismiss
          </button>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Earnings</h1>
        <p className="text-sm text-slate-500">
          Transparent escrow-backed payouts and downloadable receipts.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[16px] border border-emerald-200 bg-[var(--money-green-bg)] p-5">
          <p className="text-xs font-bold uppercase text-emerald-700">Total Paid</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--money-green)]">{formatINR(totalPaid)}</p>
        </div>
        <div className="rounded-[16px] border border-amber-200 bg-amber-50 p-5">
          <p className="text-xs font-bold uppercase text-amber-700">Pending / In Review</p>
          <p className="mt-1 text-3xl font-extrabold text-amber-600">{formatINR(totalPending)}</p>
        </div>
        <div className="rounded-[16px] border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Completed Gigs</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{paidApps.length}</p>
        </div>
      </div>

      {paidApps.length === 0 ? (
        <EmptyState
          title="No payouts yet"
          description="Complete your first gig from the First ₹500 rail and see your escrow payout settle right here."
          ctaLabel="Find your first ₹500 gig →"
          ctaHref="/"
        />
      ) : (
        <div className="space-y-3">
          <h2 className="text-base font-extrabold text-slate-900">Payment Receipts</h2>
          {paidApps.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between gap-3 rounded-[16px] border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--money-green-bg)] text-[var(--money-green)]">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">{app.gigTitle}</p>
                  <p className="text-xs text-slate-500">
                    {app.employerName} · Ref: <code>{app.payoutRef ?? 'pay_mock_verified'}</code>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--money-green-bg)] px-3 py-1 text-xs font-bold text-[var(--money-green)]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> PAID
                </span>
                <span className="text-xl font-extrabold text-[var(--money-green)]">
                  {formatINR(app.payPaise)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
