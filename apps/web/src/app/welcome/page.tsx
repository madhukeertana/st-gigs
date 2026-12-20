'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { formatINR } from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';

export default function WelcomeLandingPage() {
  const { gigs } = useDemoStore();
  const featured = gigs.filter((g) => g.status === 'PUBLISHED').slice(0, 3);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900">
      {/* Top Bar */}
      <header className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4">
        <Link href="/welcome" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-black text-white">
            st.
          </span>
          <span className="text-xl">GIGS</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-semibold text-slate-600 hover:text-brand-600">
            Sign in
          </Link>
          <Link
            href="/"
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700"
          >
            Open App
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-20 px-4 pb-20 pt-10">
        {/* Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-bold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" /> Trusted Student Earning Ecosystem · India
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
            Turn your skills into your <span className="text-brand-600">first ₹500.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600">
            Discover your strengths with a 4-minute quiz, prove them through paid Starter Gigs, and get paid safely by verified brands with escrow protection.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
            >
              I&apos;m a student <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-bold text-slate-800 hover:border-brand-600 hover:text-brand-600"
            >
              I&apos;m hiring talent
            </Link>
          </div>
        </section>

        {/* Trust Stats */}
        <section className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Simulated Demo Payouts', value: '₹4.2L+', note: 'Escrow-first model' },
            { label: 'Verified Brands', value: '120+', note: 'GST & domain checked' },
            { label: 'Avg Settlement Time', value: '< 24 hrs', note: '72h auto-approve safeguard' },
          ].map((s) => (
            <div key={s.label} className="rounded-[16px] border border-slate-200 bg-white p-6 text-center shadow-sm">
              <p className="text-3xl font-extrabold text-money">{s.value}</p>
              <p className="mt-1 text-sm font-bold text-slate-900">{s.label}</p>
              <p className="text-xs text-slate-500">{s.note}</p>
            </div>
          ))}
        </section>

        {/* How It Works */}
        <section className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-slate-900">How st. GIGS works</h2>
            <p className="mt-1 text-sm text-slate-500">Zero experience required to get started.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: Sparkles, title: '1. Discover your skills', desc: 'Take the 4-min adaptive Skill Quiz to uncover your starting strengths.' },
              { icon: Award, title: '2. Prove it on a Starter Gig', desc: 'Complete a paid or st.-owned practice brief graded by a real Skill Assessor.' },
              { icon: ShieldCheck, title: '3. Earn & level up safely', desc: 'Apply with your verified badge, track every status live, and build your Skill Score.' },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="rounded-[16px] border border-slate-200 bg-white p-6">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{step.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Featured Gigs */}
        <section className="space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Featured Student Gigs</h2>
              <p className="text-xs text-slate-500">Demo listings · All amounts shown in INR (₹)</p>
            </div>
            <Link href="/" className="text-sm font-bold text-brand-600 hover:underline">
              Explore all →
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {featured.map((g) => (
              <Link
                key={g.id}
                href={`/gigs/${g.id}`}
                className="rounded-[16px] border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
              >
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <span>{g.employerName}</span>
                  <BadgeCheck className="h-3.5 w-3.5 text-brand-600" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">{g.title}</h3>
                <p className="mt-3 text-xl font-extrabold text-money">{formatINR(g.payPaise)}</p>
                <p className="text-xs text-slate-500">{g.mode} · ~{g.estimatedHours} hrs</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Demo Testimonials */}
        <section className="bg-brand-gradient rounded-[20px] p-8 text-white">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-extrabold">Student Stories (Demo)</h2>
            <TrendingUp className="h-5 w-5 text-rose-100" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <blockquote className="rounded-2xl bg-white/10 p-5 text-sm">
              &ldquo;I had zero work experience in first year. The Skill Quiz pointed me to Instagram Captions, I passed BrewCraft&apos;s Starter Gig, and earned my first ₹500 safely!&rdquo;
              <footer className="mt-3 text-xs font-bold text-rose-100">— Ananya Reddy, Osmania University (Demo Persona)</footer>
            </blockquote>
            <blockquote className="rounded-2xl bg-white/10 p-5 text-sm">
              &ldquo;Every status was crystal clear and the escrow badge meant I never worried about getting ghosted after submitting my Google Sheet cleanup.&rdquo;
              <footer className="mt-3 text-xs font-bold text-rose-100">— Priya Sharma, St. Francis College (Demo Persona)</footer>
            </blockquote>
          </div>
        </section>
      </main>
    </div>
  );
}
