'use client';

import React from 'react';
import {
  Award,
  BadgeCheck,
  Bell,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Compass,
  Lock,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { formatINR, STATUS_LABELS, ApplicationStatus, SkillLevel } from '@st-gigs/shared';
import type { DemoApplicationEvent, DemoGig } from '@/lib/demo-store';
import { useDemoStore } from '@/lib/demo-store';

export function NavShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout, notifications, markAllNotificationsRead, resetDemo } = useDemoStore();
  const [bellOpen, setBellOpen] = React.useState(false);
  const [dark, setDark] = React.useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem('st-gigs-theme');
      const isDark =
        saved === 'dark' ||
        (!saved && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
      setDark(isDark);
      document.documentElement.classList.toggle('dark', isDark);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      window.localStorage.setItem('st-gigs-theme', next ? 'dark' : 'light');
    } catch {
      // ignore
    }
  };

  // Hide chrome on login and landing screens for clean presentation
  if (pathname === '/login' || pathname === '/admin/login' || pathname === '/welcome') {
    return <>{children}</>;
  }

  const navItems = [
    { href: '/', label: 'Discover', icon: Compass },
    { href: '/first-500', label: 'First ₹500', icon: Sparkles },
    { href: '/challenges', label: 'Skills', icon: Award },
    { href: '/my-gigs', label: 'My Gigs', icon: Briefcase },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen pb-20 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" className="flex shrink-0 items-center gap-2 font-display font-extrabold tracking-tight text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-brand-600 text-[13px] font-black text-white shadow-sm">
              st.
            </span>
            <span className="text-[17px] tracking-tight">GIGS</span>
          </Link>

          <nav className="hidden items-center gap-0.5 md:flex" aria-label="Primary">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                    active
                      ? 'bg-brand-50 font-semibold text-brand-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="relative flex items-center gap-2">
            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-brand-600 hover:text-brand-600"
            >
              {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications Bell */}
            <button
              type="button"
              onClick={() => {
                setBellOpen((v) => !v);
                if (!bellOpen && unreadCount > 0) markAllNotificationsRead();
              }}
              aria-label="Notifications"
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:border-brand-600 hover:text-brand-600"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {bellOpen && (
              <div className="absolute right-0 top-12 z-40 w-80 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl">
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <p className="text-xs font-semibold text-slate-900">Notifications</p>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemo();
                      setBellOpen(false);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-brand-600"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset demo
                  </button>
                </div>
                <div className="max-h-64 space-y-1.5 overflow-y-auto">
                  {notifications.map((n) => (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => setBellOpen(false)}
                      className="block rounded-xl bg-slate-50 p-3 text-xs transition hover:bg-brand-50"
                    >
                      <p className="font-semibold text-slate-900">{n.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{n.body}</p>
                      <p className="mt-1 text-[10px] text-slate-400">{n.at}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {currentUser ? (
              <>
                <Link
                  href={
                    currentUser.role === 'EMPLOYER'
                      ? '/employer'
                      : currentUser.role === 'ASSESSOR'
                        ? '/assess'
                        : currentUser.role === 'ADMIN'
                          ? '/admin'
                          : '/profile'
                  }
                  className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-600 hover:text-brand-600 sm:inline-flex"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700">
                    {currentUser.name.charAt(0)}
                  </span>
                  <span>{currentUser.name.split(' ')[0]}</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-500">
                    {currentUser.role}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-danger hover:text-danger"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Log out</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>

      {/* Mobile bottom navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white py-2 md:hidden"
        aria-label="Mobile navigation"
      >
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 text-[10px] font-semibold ${
                active ? 'text-brand-600' : 'text-slate-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/**
 * Match Score Ring: Brand Red (>= 80), Amber (50–79), Grey (< 50).
 */
export function MatchRing({ score }: { score: number }) {
  const color =
    score >= 80
      ? 'text-brand-600 border-brand-600/80 bg-brand-50'
      : score >= 50
        ? 'text-pending border-pending/70 bg-pending-bg'
        : 'text-slate-500 border-slate-300 bg-slate-50';
  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-bold tabular-nums ${color}`}
      title={`Match score ${score}/100`}
      aria-label={`Match score ${score} out of 100`}
    >
      {score}%
    </div>
  );
}

/**
 * SkillBadge with distinct visual states:
 * Self-identified (grey outline), Starter (red tint), Proven (green), Pro (gold).
 */
export function SkillBadge({
  name,
  verified,
  level,
  score,
}: {
  name: string;
  verified: boolean;
  level: SkillLevel | string;
  score?: number;
}) {
  const style =
    !verified || level === 'NONE'
      ? 'border-slate-300 bg-white text-slate-600'
      : level === 'PRO'
        ? 'border-amber-400 bg-amber-50 text-amber-800'
        : level === 'PROVEN'
          ? 'border-money/40 bg-money-bg text-money'
          : 'border-brand-200 bg-brand-50 text-brand-700';

  const label =
    !verified || level === 'NONE' ? 'Self-identified' : `Verified · ${level}`;

  return (
    <span
      title={score !== undefined ? `${label} · Skill Score ${score}/100` : label}
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${style}`}
    >
      {verified && level !== 'NONE' && <BadgeCheck className="h-3.5 w-3.5" />}
      <span>{name}</span>
      <span className="text-[10px] opacity-80">
        · {label}
        {score && score > 0 ? ` (${score})` : ''}
      </span>
    </span>
  );
}

export function GigCard({
  gig,
  score,
  reasons,
  bookmarked,
  onToggleBookmark,
  lockedLabel,
}: {
  gig: DemoGig;
  score: number;
  reasons: string[];
  bookmarked: boolean;
  onToggleBookmark: () => void;
  lockedLabel?: string;
}) {
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card-hover">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs text-slate-500">
              <span className="truncate font-medium">{gig.employerName}</span>
              {gig.employerVerified && (
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-brand-600" aria-label="Verified employer" />
              )}
            </div>
            <Link
              href={`/gigs/${gig.id}`}
              className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-slate-900 transition-colors group-hover:text-brand-600"
            >
              {gig.title}
            </Link>
          </div>
          <MatchRing score={score} />
        </div>

        <p className="mt-2.5 text-xs text-slate-500">
          {lockedLabel ? (
            <Link href="/starter-gigs" className="inline-flex items-center gap-1 font-medium text-pending hover:underline">
              <Lock className="h-3 w-3" /> {lockedLabel}
            </Link>
          ) : (
            reasons.slice(0, 2).join(' · ')
          )}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-lg font-bold tabular-nums text-money">
            {formatINR(gig.payPaise)}
          </span>
          <span className="text-xs text-slate-400">
            {gig.mode.toLowerCase()} · {gig.estimatedHours}h
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark gig'}
            className={`rounded-lg p-2 transition ${
              bookmarked
                ? 'bg-brand-50 text-brand-600'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
          <Link
            href={`/gigs/${gig.id}`}
            className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600 dark:bg-white dark:text-slate-900 dark:hover:bg-brand-600 dark:hover:text-white"
          >
            View
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TrustPanel({ gig }: { gig: DemoGig }) {
  return (
    <div className="rounded-[16px] border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-money" />
        <h3 className="text-sm font-bold text-slate-900">Employer Trust Panel</h3>
      </div>
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-lg font-extrabold text-slate-900">{gig.trustScore}/100</p>
          <p className="text-[11px] text-slate-500">Trust score</p>
        </div>
        <div className="rounded-xl bg-money-bg p-3">
          <p className="text-lg font-extrabold text-money">{gig.paymentOnTimePct}%</p>
          <p className="text-[11px] text-emerald-700">Paid on time</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-lg font-extrabold text-slate-900">{gig.gigsPosted}</p>
          <p className="text-[11px] text-slate-500">Gigs posted</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-lg font-extrabold text-slate-900">{gig.avgRating} ★</p>
          <p className="text-[11px] text-slate-500">Student rating</p>
        </div>
      </div>
      {gig.escrowFunded && (
        <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-money-bg px-3 py-2 text-xs font-semibold text-money">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Payment is secured in escrow before work starts.
        </p>
      )}
    </div>
  );
}

export function StatusTimeline({ events }: { events: DemoApplicationEvent[] }) {
  return (
    <ol className="space-y-3 border-l-2 border-brand-100 pl-4">
      {events.map((evt, idx) => (
        <li key={idx} className="relative">
          <span
            className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ${
              evt.toStatus === 'PAID' ? 'bg-money' : 'bg-brand-600'
            }`}
          />
          <p className="text-xs font-bold text-slate-900">
            {STATUS_LABELS[evt.toStatus as ApplicationStatus] ?? evt.toStatus}{' '}
            <span className="font-normal text-slate-400">· {evt.at}</span>
          </p>
          <p className="text-xs text-slate-600">{evt.note}</p>
        </li>
      ))}
    </ol>
  );
}

export function EmptyState({
  title,
  description,
  ctaLabel,
  ctaHref,
}: {
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-slate-300 bg-white p-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <Compass className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      <Link
        href={ctaHref}
        className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-[16px] border border-slate-200 bg-white p-5">
      <div className="mb-3 h-4 w-1/3 rounded bg-slate-200" />
      <div className="mb-4 h-5 w-4/5 rounded bg-slate-200" />
      <div className="flex gap-2">
        <div className="h-6 w-20 rounded bg-slate-100" />
        <div className="h-6 w-24 rounded bg-slate-100" />
      </div>
    </div>
  );
}
