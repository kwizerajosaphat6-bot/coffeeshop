"use client";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin-shell";
import { getJson, patchJson, deleteJson, money, statusStyles } from "@/lib/client";

const STATUSES = ["Pending", "Preparing", "Ready", "Completed", "Cancelled"];
const NEXT: Record<string, string> = { Pending: "Preparing", Preparing: "Ready", Ready: "Completed" };

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = () => { setLoading(true); getJson("/api/orders").then(setOrders).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  async function setStatus(id: number, status: string) {
    try {
      await patchJson(`/api/orders/${id}`, { status });
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    } catch { }
  }
  async function remove(id: number) {
    if (!confirm("Delete this order permanently?")) return;
    try {
      await deleteJson(`/api/orders/${id}`);
      setOrders(prev => prev.filter(o => o.id !== id));
    } catch { }
  }

  const filtered = useMemo(() => orders.filter(o => {
    if (filter !== "All" && o.status !== filter) return false;
    if (query && !(o.orderNumber + o.customerName + (o.customerPhone || "")).toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [orders, filter, query]);

  const liveCount = orders.filter(o => ["Pending", "Preparing", "Ready"].includes(o.status)).length;

  return (
    <AdminShell title="Orders" subtitle={`${liveCount} live orders in the queue · Website checkouts appear here instantly`}>
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm">🔍</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search order #, name, phone…" className="w-full bg-white border border-[#E2D5BC] rounded-full pl-10 pr-4 py-3 text-sm outline-none focus:border-[#B4652A]" />
        </div>
        <button onClick={load} className="px-5 py-3 rounded-full bg-[#2B1810] text-white text-sm font-bold">↻ Refresh</button>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-5 -mx-1 px-1">
        {["All", ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold border ${filter === s ? "bg-[#2B1810] text-white border-[#2B1810]" : "bg-white border-[#E2D5BC] text-[#7A5A40]"}`}>
            {s} <span className="opacity-70 font-semibold">({s === "All" ? orders.length : orders.filter(o => o.status === s).length})</span>
          </button>
        ))}
      </div>

      {loading ? <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 rounded-3xl bg-white animate-pulse border border-[#EBDFCC]" />)}</div>
        : filtered.length === 0 ? (
          <div className="bg-white border border-dashed border-[#D9C4A5] rounded-3xl p-12 text-center">
            <div className="text-5xl mb-3">🧾</div><h3 className="font-serif text-2xl font-bold">No orders here</h3>
            <p className="text-sm text-[#8A7260] mt-2">Try another status, or place a test order from the public menu.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(o => (
              <article key={o.id} className="bg-white border border-[#EBDFCC] rounded-3xl overflow-hidden">
                <div className="p-5 flex flex-wrap items-center gap-3">
                  <div className="min-w-[150px]">
                    <b className="font-mono text-[15px]">{o.orderNumber}</b>
                    <span className="block text-xs text-[#9A8471] mt-0.5">{new Date(o.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
                  </div>
                  <div className="flex-1 min-w-[140px]">
                    <b className="block text-sm">{o.customerName}</b>
                    <span className="text-xs text-[#9A8471]">{o.orderType}{o.customerPhone ? ` · ${o.customerPhone}` : ""}{o.customerEmail ? ` · ${o.customerEmail}` : ""}</span>
                    {o.notes && <span className="block text-xs text-[#B4652A] font-semibold mt-0.5">“{o.notes}”</span>}
                  </div>
                  <span className="text-sm text-[#7A6352]">{(o.items || []).reduce((s: number, i: any) => s + i.quantity, 0)} items</span>
                  <b className="font-serif text-lg">{money(o.totalCents)}</b>
                  <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${statusStyles[o.status] || ""}`}>{o.status}</span>
                  <div className="flex gap-1.5 flex-wrap">
                    {NEXT[o.status] && <button onClick={() => setStatus(o.id, NEXT[o.status])} className="px-3.5 py-2 rounded-full bg-[#8A4B22] hover:bg-[#74401E] text-white text-xs font-extrabold">→ {NEXT[o.status]}</button>}
                    <button onClick={() => setExpanded(expanded === o.id ? null : o.id)} className="px-3.5 py-2 rounded-full border border-[#D9C4A5] text-xs font-bold text-[#7A4A26]">{expanded === o.id ? "Hide items" : "Items"}</button>
                    <button onClick={() => remove(o.id)} className="px-3 py-2 rounded-full border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50">Delete</button>
                  </div>
                </div>
                {expanded === o.id && (
                  <div className="border-t border-dashed border-[#E8DCC8] bg-[#FAF6EF] px-5 py-4">
                    <div className="space-y-1.5 text-sm max-w-lg">
                      {(o.items || []).map((it: any) => (
                        <div key={it.id} className="flex justify-between"><span>{it.quantity} × {it.productName}</span><span className="text-[#7A6352]">{money(it.unitPriceCents * it.quantity)}</span></div>
                      ))}
                      <div className="flex justify-between text-[#7A6352] pt-2 border-t border-[#E8DCC8]"><span>Subtotal</span><span>{money(o.subtotalCents)}</span></div>
                      <div className="flex justify-between text-[#7A6352]"><span>Tax</span><span>{money(o.taxCents)}</span></div>
                      <div className="flex justify-between font-extrabold"><span>Total</span><span>{money(o.totalCents)}</span></div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      <span className="text-xs font-bold text-[#9A8471] py-2 mr-1">SET STATUS:</span>
                      {STATUSES.map(s => <button key={s} onClick={() => setStatus(o.id, s)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${o.status === s ? "bg-[#2B1810] text-white border-[#2B1810]" : "bg-white border-[#D9C4A5] text-[#7A5A40]"}`}>{s}</button>)}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
    </AdminShell>
  );
}
