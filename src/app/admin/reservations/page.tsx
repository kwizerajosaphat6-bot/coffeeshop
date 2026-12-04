"use client";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin-shell";
import { getJson, patchJson, deleteJson, statusStyles } from "@/lib/client";

export default function AdminReservationsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  const load = () => { setLoading(true); getJson("/api/reservations").then(setRows).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  async function setStatus(id: number, status: string) {
    setRows(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    await patchJson(`/api/reservations/${id}`, { status }).catch(() => load());
  }
  async function remove(id: number) {
    if (!confirm("Delete this reservation?")) return;
    try {
      await deleteJson(`/api/reservations/${id}`);
      setRows(prev => prev.filter(r => r.id !== id));
    } catch { }
  }

  const filtered = useMemo(() => rows.filter(r => filter === "All" || r.status === filter), [rows, filter]);
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = rows.filter(r => r.date === today && r.status !== "Cancelled").length;
  const guestsToday = rows.filter(r => r.date === today && r.status !== "Cancelled").reduce((s, r) => s + (r.guests || 0), 0);

  return (
    <AdminShell title="Reservations" subtitle="Table requests from the public website — confirm or cancel in one click">
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-[#9A8471]">Today&apos;s bookings</span><b className="font-serif text-3xl block mt-1">{todayCount}</b></div>
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-[#9A8471]">Guests expected today</span><b className="font-serif text-3xl block mt-1">{guestsToday}</b></div>
        <div className="bg-amber-50 border border-amber-100 rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-amber-500">Awaiting confirmation</span><b className="font-serif text-3xl block mt-1 text-amber-700">{rows.filter(r => r.status === "Pending").length}</b></div>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {["All", "Pending", "Confirmed", "Cancelled"].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`px-4 py-2 rounded-full text-sm font-bold border ${filter === s ? "bg-[#2B1810] text-white border-[#2B1810]" : "bg-white border-[#E2D5BC] text-[#7A5A40]"}`}>{s} ({s === "All" ? rows.length : rows.filter(r => r.status === s).length})</button>
        ))}
        <button onClick={load} className="ml-auto px-4 py-2 rounded-full bg-white border border-[#D9C4A5] text-sm font-bold">↻ Refresh</button>
      </div>

      {loading ? <div className="h-64 rounded-3xl bg-white animate-pulse border border-[#EBDFCC]" /> : filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-[#D9C4A5] rounded-3xl p-12 text-center"><div className="text-5xl mb-3">📅</div><h3 className="font-serif text-2xl font-bold">No reservations</h3><p className="text-sm text-[#8A7260] mt-2">New requests from /reserve will appear here.</p></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map(r => (
            <article key={r.id} className="bg-white border border-[#EBDFCC] rounded-3xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <b className="font-serif text-lg block leading-tight">{r.name}</b>
                  <span className="text-[13px] text-[#9A8471]">{r.phone}{r.email ? ` · ${r.email}` : ""}</span>
                </div>
                <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${statusStyles[r.status] || ""}`}>{r.status}</span>
              </div>
              <div className="flex flex-wrap gap-2 mt-4 text-[13px]">
                <span className="bg-[#F7EFE0] px-3 py-1.5 rounded-full font-semibold">📅 {r.date === today ? "Today · " : ""}{r.date}</span>
                <span className="bg-[#F7EFE0] px-3 py-1.5 rounded-full font-semibold">🕐 {r.time}</span>
                <span className="bg-[#F7EFE0] px-3 py-1.5 rounded-full font-semibold">👥 {r.guests} guest{r.guests !== 1 ? "s" : ""}</span>
              </div>
              {r.notes && <p className="text-sm text-[#7A6352] italic mt-3 bg-[#FAF6EF] rounded-2xl px-4 py-3">“{r.notes}”</p>}
              <div className="flex flex-wrap gap-2 mt-4">
                {r.status !== "Confirmed" && <button onClick={() => setStatus(r.id, "Confirmed")} className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">✓ Confirm</button>}
                {r.status !== "Pending" && <button onClick={() => setStatus(r.id, "Pending")} className="px-4 py-2 rounded-full border border-[#D9C4A5] text-xs font-bold text-[#7A4A26]">Mark Pending</button>}
                {r.status !== "Cancelled" && <button onClick={() => setStatus(r.id, "Cancelled")} className="px-4 py-2 rounded-full border border-red-200 text-red-600 text-xs font-bold">Cancel</button>}
                <button onClick={() => remove(r.id)} className="ml-auto px-3 py-2 rounded-full text-red-500 text-xs font-bold hover:bg-red-50">Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
