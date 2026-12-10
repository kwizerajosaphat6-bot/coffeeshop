"use client";
import { useEffect, useMemo, useState } from "react";
import { AdminShell, inputCls, labelCls } from "@/components/admin-shell";
import { getJson, postJson, patchJson, deleteJson, money } from "@/lib/client";

const blank = { name: "", email: "", phone: "", points: 0, visits: 0, totalSpentCents: 0 };

function tier(points: number) {
  if (points >= 1500) return { label: "☕ Gold Regular", cls: "bg-amber-100 text-amber-800 border-amber-200" };
  if (points >= 600) return { label: "🥈 Silver", cls: "bg-stone-200 text-stone-700 border-stone-300" };
  return { label: "🌱 Starter", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" };
}

export default function AdminCustomersPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({ ...blank });
  const [query, setQuery] = useState("");

  const load = () => { setLoading(true); getJson("/api/customers").then(setRows).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...form, points: Number(form.points), visits: Number(form.visits), totalSpentCents: Number(form.totalSpentCents) };
    try {
      if (editing === "new") await postJson("/api/customers", payload); else await patchJson(`/api/customers/${editing.id}`, payload);
      setEditing(null); load();
    } catch (err: any) { alert(err.message); }
  }
  async function addPoints(c: any, pts: number) {
    const updated = { ...c, points: Math.max(0, (c.points || 0) + pts) };
    setRows(prev => prev.map(x => x.id === c.id ? updated : x));
    await patchJson(`/api/customers/${c.id}`, { points: updated.points }).catch(() => load());
  }
  async function remove(c: any) {
    if (!confirm(`Remove ${c.name} from loyalty?`)) return;
    try {
      await deleteJson(`/api/customers/${c.id}`);
      setRows(prev => prev.filter(x => x.id !== c.id));
    } catch { }
  }

  const filtered = useMemo(() => rows.filter(c => !query || (c.name + (c.email || "") + (c.phone || "")).toLowerCase().includes(query.toLowerCase())), [rows, query]);
  const totalSpent = rows.reduce((s, c) => s + (c.totalSpentCents || 0), 0);
  const totalVisits = rows.reduce((s, c) => s + (c.visits || 0), 0);

  return (
    <AdminShell title="Customers & Loyalty" subtitle="Coffee Delicious rewards members — points auto-credit when guests order online with their email">
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-[#9A8471]">Members</span><b className="font-serif text-3xl block mt-1">{rows.length}</b></div>
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-[#9A8471]">Total visits</span><b className="font-serif text-3xl block mt-1">{totalVisits}</b></div>
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-[#9A8471]">Lifetime spend tracked</span><b className="font-serif text-3xl block mt-1">{money(totalSpent)}</b></div>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1"><span className="absolute left-3.5 top-1/2 -translate-y-1/2">🔍</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name, email, phone…" className="w-full bg-white border border-[#E2D5BC] rounded-full pl-10 pr-4 py-3 text-sm outline-none focus:border-[#B4652A]" /></div>
        <button onClick={() => { setForm({ ...blank }); setEditing("new"); }} className="px-5 py-3 rounded-full bg-[#8A4B22] text-white text-sm font-extrabold">+ Add Customer</button>
      </div>

      {editing && (
        <form onSubmit={save} className="bg-white border-2 border-[#B4652A] rounded-3xl p-6 mb-6">
          <div className="flex items-center justify-between mb-5"><h2 className="font-serif text-2xl font-bold">{editing === "new" ? "➕ New customer" : `✏️ Edit: ${editing.name}`}</h2><button type="button" onClick={() => setEditing(null)} className="w-9 h-9 rounded-full bg-[#F7EFE0] font-bold">✕</button></div>
          <div className="grid md:grid-cols-3 gap-4">
            <label><span className={labelCls}>Name *</span><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Email</span><input type="email" value={form.email || ""} onChange={e => setForm({ ...form, email: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Phone</span><input value={form.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Points</span><input type="number" min={0} value={form.points} onChange={e => setForm({ ...form, points: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Visits</span><input type="number" min={0} value={form.visits} onChange={e => setForm({ ...form, visits: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Total spent (cents)</span><input type="number" min={0} value={form.totalSpentCents} onChange={e => setForm({ ...form, totalSpentCents: e.target.value })} className={inputCls} /></label>
          </div>
          <div className="flex gap-2 mt-5"><button className="px-6 py-3 rounded-full bg-[#8A4B22] text-white text-sm font-extrabold">{editing === "new" ? "Add Customer" : "Save Changes"}</button><button type="button" onClick={() => setEditing(null)} className="px-5 py-3 rounded-full border border-[#D9C4A5] text-sm font-bold">Cancel</button></div>
        </form>
      )}

      {loading ? <div className="h-64 rounded-3xl bg-white animate-pulse border border-[#EBDFCC]" /> : (
        <div className="space-y-3">
          {filtered.map((c, idx) => {
            const t = tier(c.points || 0);
            return (
              <article key={c.id} className="bg-white border border-[#EBDFCC] rounded-3xl p-5 flex flex-wrap items-center gap-4">
                <span className="w-12 h-12 rounded-full bg-[#8A4B22] text-white grid place-items-center font-serif font-bold shrink-0">{c.name.split(" ").map((w: string) => w[0]).join("")}</span>
                <div className="flex-1 min-w-[180px]">
                  <b className="block">{idx < 3 ? ["🥇", "🥈", "🥉"][idx] + " " : ""}{c.name} <span className={`ml-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full border ${t.cls}`}>{t.label}</span></b>
                  <span className="text-[13px] text-[#9A8471]">{c.email || "—"}{c.phone ? ` · ${c.phone}` : ""}</span>
                </div>
                <div className="text-center px-2"><b className="font-serif text-xl block text-[#8A4B22]">{c.points}</b><span className="text-[11px] text-[#9A8471]">POINTS</span></div>
                <div className="text-center px-2"><b className="font-serif text-xl block">{c.visits}</b><span className="text-[11px] text-[#9A8471]">VISITS</span></div>
                <div className="text-center px-2"><b className="font-serif text-xl block">{money(c.totalSpentCents)}</b><span className="text-[11px] text-[#9A8471]">SPENT</span></div>
                <div className="flex gap-1.5 flex-wrap">
                  <button onClick={() => addPoints(c, 50)} className="px-2.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">+50 pts</button>
                  <button onClick={() => addPoints(c, -50)} className="px-2.5 py-1.5 rounded-full bg-stone-100 text-stone-600 text-[11px] font-extrabold">−50</button>
                  <button onClick={() => { setForm({ ...c }); setEditing(c); }} className="px-3 py-1.5 rounded-full bg-[#2B1810] text-white text-[11px] font-extrabold">Edit</button>
                  <button onClick={() => remove(c)} className="px-2.5 py-1.5 rounded-full border border-red-200 text-red-600 text-[11px] font-bold">Delete</button>
                </div>
              </article>
            );
          })}
          {filtered.length === 0 && <div className="bg-white border border-dashed border-[#D9C4A5] rounded-3xl p-10 text-center text-[#8A7260]">No customers match your search.</div>}
        </div>
      )}
      <p className="text-xs text-[#9A8471] mt-4">Tiers: 🌱 Starter &lt;600 pts · 🥈 Silver 600+ · ☕ Gold Regular 1,500+. Sorted by points.</p>
    </AdminShell>
  );
}
