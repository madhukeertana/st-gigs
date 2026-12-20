'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { useDemoStore } from '@/lib/demo-store';

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginDemo } = useDemoStore();
  const [email, setEmail] = useState('admin@demo.st');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginDemo(email);
    if (!res.ok || res.user?.role !== 'ADMIN') {
      setError('Invalid admin credentials');
      return;
    }
    router.push('/admin');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-[20px] border border-slate-200 bg-white p-8 shadow-sm"
      >
        <div className="flex items-center gap-2 text-danger">
          <ShieldAlert className="h-5 w-5" />
          <h1 className="text-lg font-extrabold text-slate-900">st. Admin Portal</h1>
        </div>
        <p className="text-xs text-slate-500">Restricted to Trust & Safety staff.</p>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
        />
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
        />
        {error && <p className="text-xs font-semibold text-danger">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
        >
          Sign in to Admin
        </button>
      </form>
    </div>
  );
}
