"use client";
import { useEffect, useState } from "react";
import { AdminShell, inputCls, labelCls } from "@/components/admin-shell";
import { getJson, postJson, patchJson, deleteJson, money, statusStyles } from "@/lib/client";

const blank = { name: "", role: "Barista", email: "", phone: "", hourlyRateCents: 1950, status: "Active", hireDate: "" };
const ROLES = ["Owner / Manager", "Head Barista", "Barista", "Head Baker", "Baker", "Shift Lead", "Kitchen", "Front of House"];

export default function AdminStaffPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({ ...blank });

  const load = () => { setLoading(true); getJson("/api/staff").then(setRows).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...form, hourlyRateCents: Number(form.hourlyRateCents) };
    try {
      if (editing === "new") await postJson("/api/staff", payload); else await patchJson(`/api/staff/${editing.id}`, payload);
      setEditing(null); load();
    } catch (err: any) { alert(err.message); }
  }
  async function remove(s: any) {
    if (!confirm(`Remove ${s.name} from the team?`)) return;
    try {
      await deleteJson(`/api/staff/${s.id}`);
      setRows(prev => prev.filter(x => x.id !== s.id));
    } catch { }
  }

  const payroll = rows.filter(s => s.status === "Active").reduce((sum, s) => sum + (s.hourlyRateCents || 0), 0);

  return (
    <AdminShell title="Staff" subtitle="The team behind the bar — also shown on the public Our Story page">
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-[#9A8471]">Team members</span><b className="font-serif text-3xl block mt-1">{rows.length}</b></div>
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-[#9A8471]">Active now</span><b className="font-serif text-3xl block mt-1">{rows.filter(s => s.status === "Active").length}</b></div>
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-[#9A8471]">Combined hourly rate</span><b className="font-serif text-3xl block mt-1">{money(payroll)}<span className="text-base text-[#9A8471]">/hr</span></b></div>
      </div>

      <div className="flex justify-end mb-5"><button onClick={() => { setForm({ ...blank, hireDate: new Date().toISOString().slice(0, 10) }); setEditing("new"); }} className="px-5 py-2.5 rounded-full bg-[#8A4B22] text-white text-sm font-extrabold">+ Add Team Member</button></div>

      {editing && (
        <form onSubmit={save} className="bg-white border-2 border-[#B4652A] rounded-3xl p-6 mb-6">
          <div className="flex items-center justify-between mb-5"><h2 className="font-serif text-2xl font-bold">{editing === "new" ? "➕ New team member" : `✏️ Edit: ${editing.name}`}</h2><button type="button" onClick={() => setEditing(null)} className="w-9 h-9 rounded-full bg-[#F7EFE0] font-bold">✕</button></div>
          <div className="grid md:grid-cols-3 gap-4">
            <label><span className={labelCls}>Full name *</span><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Role</span><select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className={inputCls}>{ROLES.map(r => <option key={r}>{r}</option>)}</select></label>
            <label><span className={labelCls}>Status</span><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className={inputCls}><option>Active</option><option>On Leave</option></select></label>
            <label><span className={labelCls}>Email</span><input type="email" value={form.email || ""} onChange={e => setForm({ ...form, email: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Phone</span><input value={form.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Hourly rate (cents)</span><input type="number" min={0} value={form.hourlyRateCents} onChange={e => setForm({ ...form, hourlyRateCents: e.target.value })} className={inputCls} /><span className="text-xs text-[#9A8471]">= {money(Number(form.hourlyRateCents) || 0)}/hr</span></label>
            <label><span className={labelCls}>Hire date</span><input type="date" value={form.hireDate || ""} onChange={e => setForm({ ...form, hireDate: e.target.value })} className={inputCls} /></label>
          </div>
          <div className="flex gap-2 mt-5"><button className="px-6 py-3 rounded-full bg-[#8A4B22] text-white text-sm font-extrabold">{editing === "new" ? "Add Member" : "Save Changes"}</button><button type="button" onClick={() => setEditing(null)} className="px-5 py-3 rounded-full border border-[#D9C4A5] text-sm font-bold">Cancel</button></div>
        </form>
      )}

      {loading ? <div className="h-64 rounded-3xl bg-white animate-pulse border border-[#EBDFCC]" /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rows.map(s => (
            <article key={s.id} className="bg-white border border-[#EBDFCC] rounded-3xl p-5">
              <div className="flex items-center gap-3.5">
                <span className="w-14 h-14 rounded-full bg-[#8A4B22] text-white grid place-items-center font-serif font-bold text-lg shrink-0">{s.name.split(" ").map((w: string) => w[0]).join("")}</span>
                <div className="min-w-0 flex-1"><b className="block truncate">{s.name}</b><span className="text-sm text-[#B4652A] font-semibold">{s.role}</span></div>
                <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${statusStyles[s.status] || ""}`}>{s.status}</span>
              </div>
              <div className="text-sm text-[#7A6352] space-y-1 mt-4">
                {s.email && <p>✉️ {s.email}</p>}
                {s.phone && <p>📞 {s.phone}</p>}
                <p>💵 {money(s.hourlyRateCents)}/hr {s.hireDate && <span className="text-[#9A8471]">· since {s.hireDate}</span>}</p>
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => { setForm({ ...s }); setEditing(s); }} className="flex-1 py-2 rounded-full bg-[#2B1810] text-white text-xs font-extrabold">✏️ Edit</button>
                <button onClick={() => remove(s)} className="px-3.5 py-2 rounded-full border border-red-200 text-red-600 text-xs font-bold">Remove</button>
              </div>
            </article>
          ))}
          {rows.length === 0 && <p className="text-[#8A7260]">No team members yet.</p>}
        </div>
      )}
    </AdminShell>
  );
}
