'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BadgeCheck,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DEMO_ACCOUNTS, useDemoStore } from '@/lib/demo-store';

type RoleTab = 'STUDENT' | 'EMPLOYER' | 'ASSESSOR';

const TAB_COPY: Record<RoleTab, { label: string; tagline: string; home: string; signup: string }> = {
  STUDENT: {
    label: 'Student',
    tagline: 'Earn your first ₹500 safely',
    home: '/',
    signup: 'New student? Create account → OTP → Skill Quiz',
  },
  EMPLOYER: {
    label: 'Employer',
    tagline: 'Hire verified student talent',
    home: '/employer',
    signup: 'Employers are verified before publishing (usually within 24h)',
  },
  ASSESSOR: {
    label: 'Skill Assessor',
    tagline: 'Shape the next generation of skilled students',
    home: '/assess',
    signup: 'Assessors join by invitation. Apply to become an assessor →',
  },
};

export default function LoginPage() {
  const router = useRouter();
  const { loginDemo } = useDemoStore();
  const [tab, setTab] = useState<RoleTab>('STUDENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginDemo(email);
    if (!res.ok || !res.user) {
      setError('Invalid email or password for this account type');
      return;
    }
    if (res.user.role !== tab) {
      setError('Invalid email or password for this account type');
      return;
    }
    router.push(TAB_COPY[tab].home);
  };

  const handleQuickDemo = (demoEmail: string) => {
    setError(null);
    const res = loginDemo(demoEmail);
    if (!res.ok) {
      setError(res.error ?? 'Invalid email or password for this account type');
      return;
    }
    router.push(TAB_COPY[tab].home);
  };

  const copy = TAB_COPY[tab];

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="bg-brand-gradient flex flex-col justify-between p-8 text-white lg:p-14">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm font-black text-brand-600">
            st.
          </span>
          <span className="text-xl">GIGS</span>
        </Link>

        <div className="my-10 space-y-6">
          <h1 className="text-3xl font-extrabold leading-tight lg:text-4xl">
            {copy.tagline}
          </h1>
          <ul className="space-y-3 text-sm text-rose-50">
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              Escrow-secured payouts & automated scam screening
            </li>
            <li className="flex items-center gap-2.5">
              <BadgeCheck className="h-5 w-5 shrink-0" />
              Proof over resume — Starter Gigs & Skill Scores
            </li>
            <li className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 shrink-0" />
              Real-time status tracking from applied to PAID
            </li>
          </ul>
        </div>

        <p className="text-xs text-rose-100/80">
          Student Tribe · Trusted Student Earning Platform
        </p>
      </div>

      {/* Right Form Card */}
      <div className="flex items-center justify-center bg-[#FAFAFA] p-6 lg:p-12">
        <div className="w-full max-w-md space-y-6 rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div role="tablist" aria-label="Account role" className="grid grid-cols-3 rounded-xl bg-slate-100 p-1">
            {(['STUDENT', 'EMPLOYER', 'ASSESSOR'] as RoleTab[]).map((r) => (
              <button
                key={r}
                role="tab"
                type="button"
                aria-selected={tab === r}
                onClick={() => {
                  setTab(r);
                  setError(null);
                }}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  tab === r ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {TAB_COPY[r].label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={DEMO_ACCOUNTS[tab][0]?.email ?? 'you@college.ac.in'}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="accent-brand-600"
                />
                Remember me (30 days)
              </label>
              <span className="font-semibold text-brand-600">Forgot password?</span>
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-danger/30 bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
            >
              Sign in as {copy.label}
            </button>
          </form>

          <p className="text-center text-xs text-slate-500">{copy.signup}</p>

          {/* Demo quick-login panel (DEV/DEMO_MODE only) */}
          <div className="border-t border-slate-100 pt-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Demo quick-login ({copy.label})
            </p>
            <div className="space-y-1.5">
              {DEMO_ACCOUNTS[tab].map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleQuickDemo(acc.email)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-xs transition hover:border-brand-400 hover:bg-brand-50"
                >
                  <div>
                    <p className="font-bold text-slate-900">{acc.name}</p>
                    <p className="text-[10px] text-slate-500">{acc.persona}</p>
                  </div>
                  <span className="font-bold text-brand-600">→</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
