"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { postJson } from "@/lib/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    try {
      await postJson("/api/auth/login", { email, password });
      router.push("/admin");
    } catch (err: unknown) { setError(err instanceof Error ? err.message : "Login failed"); } finally { setLoading(false); }
  }

  return (
    <main className="flex-1 grid lg:grid-cols-2 min-h-[70vh]">
      <div className="relative hidden lg:block bg-[#201310]">
        <img src="https://images.pexels.com/photos/16999510/pexels-photo-16999510.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" alt="Cafe counter" className="absolute inset-0 w-full h-full object-cover opacity-50" />
        <div className="relative p-12 flex flex-col h-full justify-end">
          <span className="text-5xl mb-4">☕</span>
          <h2 className="font-serif text-white text-4xl font-bold leading-tight">The back of house,<br />beautifully organised.</h2>
          <p className="text-[#D8C4AB] mt-3 max-w-sm text-sm leading-relaxed">Orders, menu, inventory, staff, reservations and loyalty — everything Ember &amp; Oak runs on, in one portal.</p>
        </div>
      </div>
      <div className="grid place-items-center p-6 bg-[#FAF6EF]">
        <div className="w-full max-w-md bg-white border border-[#EBDFCC] rounded-[28px] p-7 md:p-9 shadow-sm">
          <Link href="/" className="text-xs font-bold text-[#9A8471] hover:text-[#8A4B22]">← Back to website</Link>
          <div className="w-14 h-14 rounded-2xl bg-[#2B1810] grid place-items-center text-2xl mt-4 mb-4">🔐</div>
          <h1 className="font-serif text-3xl font-bold">Admin Portal</h1>
          <p className="text-sm text-[#8A7260] mt-1.5">Staff sign-in for Ember &amp; Oak Coffee House.</p>
          {error && <p className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{error}</p>}
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block"><span className="text-[11px] font-extrabold tracking-wide text-[#7A5A40] uppercase">Email</span><input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1.5 w-full border border-[#E2D5BC] rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#B4652A]" /></label>
            <label className="block"><span className="text-[11px] font-extrabold tracking-wide text-[#7A5A40] uppercase">Password</span><input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-1.5 w-full border border-[#E2D5BC] rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#B4652A]" /></label>
            <button disabled={loading} className="w-full py-3.5 rounded-full bg-[#8A4B22] hover:bg-[#74401E] disabled:opacity-60 text-white font-extrabold text-sm shadow">{loading ? "Signing in…" : "Sign in to Admin Portal →"}</button>
          </form>
          <p className="mt-5 rounded-2xl bg-[#F7EFE0] p-4 text-[13px] text-[#7A6352]">The administrator account is created with the private credentials configured for the database seed. Ask the cafe owner for access.</p>
        </div>
      </div>
    </main>
  );
}
