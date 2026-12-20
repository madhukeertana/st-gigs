'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { GIG_CATEGORIES } from '@st-gigs/shared';
import { useDemoStore } from '@/lib/demo-store';
import { GigCard, EmptyState } from '@/components/ui';

export default function DiscoverPage() {
  const { gigs, bookmarks, toggleBookmark, getMatchForGig, skills } = useDemoStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('ALL');
  const [mode, setMode] = useState<string>('ALL');
  const [beginnerOnly, setBeginnerOnly] = useState(false);

  const hasProven = skills.some((s) => s.level === 'PROVEN' || s.level === 'PRO');
  const publishedGigs = useMemo(
    () => gigs.filter((g) => g.status === 'PUBLISHED'),
    [gigs],
  );

  const first500Gigs = useMemo(
    () =>
      publishedGigs.filter(
        (g) => g.beginnerFriendly && g.escrowFunded && g.payPaise <= 1000_00,
      ),
    [publishedGigs],
  );

  const filteredGigs = useMemo(() => {
    return publishedGigs
      .filter((g) => {
        if (category !== 'ALL' && g.category !== category) return false;
        if (mode !== 'ALL' && g.mode !== mode) return false;
        if (beginnerOnly && !g.beginnerFriendly) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          return (
            g.title.toLowerCase().includes(q) ||
            g.employerName.toLowerCase().includes(q) ||
            g.category.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .map((g) => ({ gig: g, match: getMatchForGig(g) }))
      .sort((a, b) => b.match.score - a.match.score);
  }, [publishedGigs, category, mode, beginnerOnly, query, getMatchForGig]);

  return (
    <div className="mx-auto max-w-5xl space-y-12 py-4">
      {/* Calm editorial header */}
      <section className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-600">
            Student Tribe Gigs
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Earn your first ₹500 safely.
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
            Curated, verified gigs with escrow-secured payouts — designed for students with or without experience.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/skill-quiz"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300"
          >
            Take Skill Quiz
          </Link>
          <Link
            href="/first-500"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            First ₹500 Quest <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* First ₹500 Rail */}
      <section aria-labelledby="first-500-heading" className="space-y-4">
        <div className="flex items-baseline justify-between">
          <div>
            <h2 id="first-500-heading" className="font-display text-lg font-bold text-slate-900">
              First ₹500
            </h2>
            <p className="text-xs text-slate-500">Beginner-friendly · Verified employers · Escrow funded</p>
          </div>
          <Link href="/starter-gigs" className="text-xs font-semibold text-brand-600 hover:underline">
            Starter gigs →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {first500Gigs.slice(0, 2).map((g) => {
            const match = getMatchForGig(g);
            return (
              <GigCard
                key={g.id}
                gig={g}
                score={match.score}
                reasons={match.reasons}
                bookmarked={bookmarks.includes(g.id)}
                onToggleBookmark={() => toggleBookmark(g.id)}
              />
            );
          })}
        </div>
      </section>

      {/* Search & Clean Filters */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            All gigs <span className="text-sm font-normal text-slate-400">({filteredGigs.length})</span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="w-48 rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs focus:border-brand-600 focus:outline-none sm:w-56"
              />
            </div>
            <select
              aria-label="Category filter"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
            >
              <option value="ALL">All categories</option>
              {GIG_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              aria-label="Mode filter"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
            >
              <option value="ALL">Any mode</option>
              <option value="REMOTE">Remote</option>
              <option value="ONSITE">On-site</option>
              <option value="HYBRID">Hybrid</option>
            </select>
            <button
              type="button"
              onClick={() => setBeginnerOnly((v) => !v)}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                beginnerOnly
                  ? 'border-brand-600 bg-brand-50 text-brand-600'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              Beginner
            </button>
          </div>
        </div>

        {filteredGigs.length === 0 ? (
          <EmptyState
            title="No matching gigs"
            description="Try clearing your filters to explore all verified opportunities."
            ctaLabel="Reset filters"
            ctaHref="/"
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredGigs.map(({ gig, match }) => (
              <GigCard
                key={gig.id}
                gig={gig}
                score={match.score}
                reasons={match.reasons}
                bookmarked={bookmarks.includes(gig.id)}
                onToggleBookmark={() => toggleBookmark(gig.id)}
                lockedLabel={
                  gig.minSkillLevel === 'PROVEN' && !hasProven
                    ? 'Requires: Proven'
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
