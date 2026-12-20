'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { formatINR, GIG_CATEGORIES, GigMode, scanGigForScam } from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';

export default function EmployerPage() {
  const { applications, transitionApplication, approveAndPay, createGig } = useDemoStore();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('Content Writing');
  const [payRupees, setPayRupees] = useState(500);
  const [mode, setMode] = useState<GigMode>('REMOTE');
  const [description, setDescription] = useState('');
  const [beginnerFriendly, setBeginnerFriendly] = useState(true);
  const [postResult, setPostResult] = useState<{ status: string; hits: string[] } | null>(null);

  const liveScan = scanGigForScam({
    title,
    description,
    payPaise: payRupees * 100,
  });

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createGig({ title, category, payRupees, description, mode, beginnerFriendly });
    setPostResult(res);
    if (res.status === 'PUBLISHED') {
      setTitle('');
      setDescription('');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Employer Dashboard</h1>
        <p className="text-sm text-slate-500">
          BrewCraft Café · <span className="font-semibold text-[var(--money-green)]">Verified Employer</span> · Escrow enabled
        </p>
      </div>

      {/* Post a Gig with Live Scam Detector Preview */}
      <form
        onSubmit={handlePost}
        className="space-y-4 rounded-[16px] border border-slate-200 bg-white p-6"
      >
        <h2 className="text-lg font-extrabold text-slate-900">Post & Fund a Gig</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Gig title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Write 3 Instagram captions for our launch"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Pay (₹)</label>
              <input
                type="number"
                min={100}
                value={payRupees}
                onChange={(e) => setPayRupees(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as GigMode)}
                className="w-full rounded-xl border border-slate-200 px-2 py-2.5 text-sm"
              >
                <option value="REMOTE">Remote</option>
                <option value="ONSITE">On-site</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-2 py-2.5 text-sm"
              >
                {GIG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">Brief & deliverables</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe clear deliverables. (Try typing 'registration fee' or 'WhatsApp only' to test the live scam detector!)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={beginnerFriendly}
            onChange={(e) => setBeginnerFriendly(e.target.checked)}
            className="accent-[var(--st-red-600)]"
          />
          Beginner-friendly (eligible for First ₹500 rail)
        </label>

        {/* Fair Pay Guide */}
        {(() => {
          const ranges: Record<string, [number, number]> = {
            'Content Writing': [400, 1200],
            'Design': [500, 1500],
            'Video Editing': [1000, 2500],
            'Data Entry': [400, 900],
            'Translation': [500, 1200],
            'Social Media': [500, 1500],
            'Web Dev': [1200, 4000],
            'Photography': [800, 2000],
            'Event Volunteering': [700, 1500],
            'Campus Ambassador': [500, 1500],
          };
          const [minFair, maxFair] = ranges[category] ?? [500, 1500];
          const isLow = payRupees < minFair;
          return (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                isLow
                  ? 'border-pending/40 bg-pending-bg text-amber-900'
                  : 'border-money/30 bg-money-bg text-money'
              }`}
            >
              <strong>Fair Pay Guide ({category}):</strong> Recommended range{' '}
              <strong>
                ₹{minFair.toLocaleString('en-IN')} – ₹{maxFair.toLocaleString('en-IN')}
              </strong>
              {isLow
                ? ` · Your budget (₹${payRupees}) is below the fair student rate.`
                : ' · Your budget meets fair student pay!'}
            </div>
          );
        })()}

        {liveScan.flagged && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <p className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4" /> Scam Detector Warning (Risk: {liveScan.riskScore}/100)
            </p>
            <ul className="mt-1 list-disc pl-5">
              {liveScan.hits.map((h) => (
                <li key={h.code}>{h.message}</li>
              ))}
            </ul>
          </div>
        )}

        {postResult && (
          <div
            className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold ${
              postResult.status === 'FLAGGED'
                ? 'bg-red-50 text-red-700'
                : 'bg-[var(--money-green-bg)] text-[var(--money-green)]'
            }`}
          >
            {postResult.status === 'FLAGGED' ? (
              <>
                <AlertTriangle className="h-4 w-4" /> Blocked & sent to Admin Scam Queue (unpublished).
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" /> Escrow funded (mock) & gig published to students!
              </>
            )}
          </div>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--st-red-600)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--st-red-700)]"
        >
          <ShieldCheck className="h-4 w-4" /> Fund Escrow & Publish Gig
        </button>
      </form>

      {/* Applicant Pipeline */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900">
          Applicant Pipeline ({applications.length})
        </h2>
        {applications.length === 0 ? (
          <p className="rounded-[16px] border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
            No applicants yet. Apply to a gig on the Discover page to test the full pipeline here!
          </p>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-col justify-between gap-3 rounded-[16px] border border-slate-200 bg-white p-5 md:flex-row md:items-center"
              >
                <div>
                  <p className="font-bold text-slate-900">{app.gigTitle}</p>
                  <p className="text-xs text-slate-500">
                    Ananya Reddy · Match {app.matchScore}/100 · {formatINR(app.payPaise)} · Status:{' '}
                    <strong>{app.status}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {app.status === 'APPLIED' && (
                    <button
                      type="button"
                      onClick={() => transitionApplication(app.id, 'SHORTLISTED', 'Shortlisted by employer')}
                      className="rounded-xl border border-[var(--st-red-600)] px-3 py-1.5 text-xs font-bold text-[var(--st-red-600)]"
                    >
                      Shortlist
                    </button>
                  )}
                  {(app.status === 'APPLIED' || app.status === 'SHORTLISTED') && (
                    <button
                      type="button"
                      onClick={() => transitionApplication(app.id, 'HIRED', 'Hired! Please submit your deliverables.')}
                      className="rounded-xl bg-[var(--st-red-600)] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Hire
                    </button>
                  )}
                  {app.status === 'WORK_SUBMITTED' && (
                    <button
                      type="button"
                      onClick={() => approveAndPay(app.id)}
                      className="rounded-xl bg-[var(--money-green)] px-4 py-1.5 text-xs font-bold text-white"
                    >
                      Approve & Pay {formatINR(app.payPaise)}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
