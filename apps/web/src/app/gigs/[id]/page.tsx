'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Flag, ShieldCheck, Sparkles } from 'lucide-react';
import { formatINR } from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';
import { MatchRing, TrustPanel, EmptyState } from '@/components/ui';

export default function GigDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { gigs, getMatchForGig, applyToGig, applications, reportGig, skills } = useDemoStore();
  const gig = gigs.find((g) => g.id === params.id);

  const [mode, setMode] = useState<'quick' | 'guided'>('quick');
  const [step, setStep] = useState(1);
  const [pitch, setPitch] = useState(
    'Hi! I am a first-year student ready to follow your brief closely and deliver clean work ahead of the deadline.',
  );
  const [availability, setAvailability] = useState('Available 8 hrs/week, can start today.');
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reported, setReported] = useState(false);

  if (!gig) {
    return (
      <EmptyState
        title="Gig not found"
        description="This listing may have been removed or closed."
        ctaLabel="Back to Discover"
        ctaHref="/"
      />
    );
  }

  const match = getMatchForGig(gig);
  const existingApp = applications.find((a) => a.gigId === gig.id);
  const verifiedSkills = skills.filter((s) => s.verified);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    applyToGig(gig.id, `${pitch} (${availability})`);
    router.push('/my-gigs');
  };

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[var(--st-red-600)]">
        <ArrowLeft className="h-4 w-4" /> Back to Discover
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-[16px] border border-slate-200 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--st-red-50)] px-3 py-0.5 text-xs font-bold text-[var(--st-red-600)]">
                    {gig.category}
                  </span>
                  {gig.beginnerFriendly && (
                    <span className="rounded-full bg-amber-50 px-3 py-0.5 text-xs font-bold text-amber-700">
                      Beginner-friendly
                    </span>
                  )}
                  {gig.escrowFunded && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--money-green-bg)] px-3 py-0.5 text-xs font-bold text-[var(--money-green)]">
                      <ShieldCheck className="h-3.5 w-3.5" /> Payment secured in escrow
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900">{gig.title}</h1>
                <p className="mt-1 text-sm text-slate-500">
                  {gig.employerName} · {gig.mode} · {gig.city} · Due {gig.deadlineLabel}
                </p>
              </div>
              <MatchRing score={match.score} />
            </div>

            <div className="mt-5 flex items-baseline gap-2 border-y border-slate-100 py-4">
              <span className="text-3xl font-extrabold text-[var(--money-green)]">
                {formatINR(gig.payPaise)}
              </span>
              <span className="text-sm text-slate-500">
                fixed payout · ~{gig.estimatedHours} hrs effort
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Brief</h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">{gig.description}</p>
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Deliverables Checklist</h2>
                <ul className="mt-2 space-y-1.5">
                  {gig.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-[var(--money-green)]" /> {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Application Card */}
          <div className="rounded-[16px] border border-slate-200 bg-white p-6">
            {existingApp ? (
              <div className="space-y-3 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--money-green)]" />
                <h2 className="text-lg font-extrabold text-slate-900">You already applied!</h2>
                <p className="text-sm text-slate-600">
                  Current status: <strong>{existingApp.status}</strong>
                </p>
                <Link
                  href="/my-gigs"
                  className="inline-block rounded-xl bg-[var(--st-red-600)] px-5 py-2.5 text-sm font-bold text-white"
                >
                  Track in My Gigs →
                </Link>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900">Apply for this gig</h2>
                  <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setMode('quick')}
                      className={`rounded-lg px-3 py-1.5 ${mode === 'quick' ? 'bg-white text-[var(--st-red-600)] shadow-sm' : 'text-slate-600'}`}
                    >
                      Quick Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('guided');
                        setStep(1);
                      }}
                      className={`rounded-lg px-3 py-1.5 ${mode === 'guided' ? 'bg-white text-[var(--st-red-600)] shadow-sm' : 'text-slate-600'}`}
                    >
                      Guided 3-Step
                    </button>
                  </div>
                </div>

                {verifiedSkills.length > 0 && (
                  <p className="flex items-center gap-1.5 rounded-xl bg-[var(--money-green-bg)] px-3 py-2 text-xs font-semibold text-[var(--money-green)]">
                    <Sparkles className="h-4 w-4" />
                    Auto-attaching {verifiedSkills.length} verified badge(s):{' '}
                    {verifiedSkills.map((s) => s.name).join(', ')}
                  </p>
                )}

                {mode === 'quick' ? (
                  <>
                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label className="block text-xs font-bold text-slate-700">
                          Short pitch (pre-filled from profile)
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const facts = verifiedSkills.map((s) => `${s.name} (${s.level})`).join(', ');
                            setPitch(
                              `Hi ${gig.employerName}! I'm interested in "${gig.title}". ` +
                                (facts
                                  ? `From my verified st. profile: ${facts}. `
                                  : `I'm a motivated beginner ready to follow your brief closely. `) +
                                `I can deliver all ${gig.deliverables.length} deliverables before ${gig.deadlineLabel}.`,
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 hover:bg-brand-100"
                        >
                          <Sparkles className="h-3 w-3" /> Write with AI (Demo · Profile facts only)
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        required
                        minLength={10}
                        value={pitch}
                        onChange={(e) => setPitch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-[var(--st-red-600)] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-[var(--st-red-600)] py-3 text-sm font-bold text-white transition hover:bg-[var(--st-red-700)]"
                    >
                      Submit Quick Application
                    </button>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="flex gap-2 text-xs font-bold">
                      {[1, 2, 3].map((n) => (
                        <span
                          key={n}
                          className={`rounded-full px-3 py-1 ${step >= n ? 'bg-[var(--st-red-50)] text-[var(--st-red-600)]' : 'bg-slate-100 text-slate-400'}`}
                        >
                          {n}. {n === 1 ? 'Why you' : n === 2 ? 'Proof' : 'Availability'}
                        </span>
                      ))}
                    </div>

                    {step === 1 && (
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Why are you excited for this gig?
                        </label>
                        <textarea
                          rows={3}
                          value={pitch}
                          onChange={(e) => setPitch(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="mt-3 rounded-xl bg-[var(--st-red-600)] px-5 py-2.5 text-sm font-bold text-white"
                        >
                          Next: Proof →
                        </button>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="space-y-3">
                        <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                          Tip: Zero experience? Earn a verified skill badge in 10 minutes to jump to the top of the employer&apos;s match-ranked list!
                        </p>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setStep(1)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold">
                            Back
                          </button>
                          <button type="button" onClick={() => setStep(3)} className="rounded-xl bg-[var(--st-red-600)] px-5 py-2 text-sm font-bold text-white">
                            Next: Availability →
                          </button>
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div className="space-y-3">
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Confirm your availability
                        </label>
                        <input
                          value={availability}
                          onChange={(e) => setAvailability(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                        />
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setStep(2)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold">
                            Back
                          </button>
                          <button type="submit" className="rounded-xl bg-[var(--st-red-600)] px-6 py-2.5 text-sm font-bold text-white">
                            Submit Application
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </form>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <TrustPanel gig={gig} />

          <div className="rounded-[16px] border border-slate-200 bg-white p-5">
            {reported ? (
              <p className="text-xs font-semibold text-[var(--money-green)]">
                Thank you. Our Trust & Safety team received your report.
              </p>
            ) : !showReport ? (
              <button
                type="button"
                onClick={() => setShowReport(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-600"
              >
                <Flag className="h-3.5 w-3.5" /> Report this gig
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-800">Why are you reporting this?</p>
                <input
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="e.g. Asked for upfront fee or WhatsApp"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (reportReason.trim()) {
                      reportGig(gig.id, reportReason);
                      setReported(true);
                    }
                  }}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Submit Report
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
