"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { getJson, money, statusStyles } from "@/lib/client";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = () => { setLoading(true); getJson("/api/stats").then(setStats).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const maxRev = stats ? Math.max(...stats.days.map((d: any) => d.revenue), 1) : 1;

  const cards = stats ? [
    { label: "Revenue Today", value: money(stats.revenueToday), sub: `${stats.ordersToday} orders today`, icon: "💰", href: "/admin/orders" },
    { label: "Needs Attention", value: stats.pendingCount, sub: "Pending / Preparing / Ready", icon: "🔔", href: "/admin/orders" },
    { label: "Reservations Today", value: stats.reservationsToday, sub: "Tables booked for today", icon: "📅", href: "/admin/reservations" },
    { label: "Low Stock Alerts", value: stats.lowStockCount, sub: "Items at/below threshold", icon: "⚠️", href: "/admin/inventory" },
  ] : [];

  return (
    <AdminShell title="Dashboard" subtitle="Good morning — here's Coffee Delicious at a glance. All numbers live from PostgreSQL.">
      {loading && !stats ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{[1,2,3,4].map(i => <div key={i} className="h-32 rounded-3xl bg-white animate-pulse border border-[#EBDFCC]" />)}</div>
      ) : stats ? (
        <>
          <div className="flex flex-wrap gap-2 mb-5">
            <Link href="/admin/orders" className="px-4 py-2.5 rounded-full bg-[#8A4B22] text-white text-sm font-bold shadow-sm">🧾 View Live Orders</Link>
            <Link href="/admin/products" className="px-4 py-2.5 rounded-full bg-white border border-[#D9C4A5] text-sm font-bold text-[#7A4A26]">☕ Manage Menu</Link>
            <Link href="/admin/inventory" className="px-4 py-2.5 rounded-full bg-white border border-[#D9C4A5] text-sm font-bold text-[#7A4A26]">📦 Inventory</Link>
            <button onClick={load} className="px-4 py-2.5 rounded-full bg-[#2B1810] text-white text-sm font-bold ml-auto">↻ Refresh</button>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {cards.map(c => (
              <Link key={c.label} href={c.href} className="bg-white border border-[#EBDFCC] rounded-3xl p-5 hover:shadow-md hover:-translate-y-0.5 transition block">
                <div className="flex items-start justify-between"><span className="text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#9A8471]">{c.label}</span><span className="w-10 h-10 rounded-2xl bg-[#F7EFE0] grid place-items-center text-lg">{c.icon}</span></div>
                <b className="font-serif text-[32px] leading-none block mt-2">{c.value}</b>
                <span className="text-[13px] text-[#8A7260] block mt-1.5">{c.sub}</span>
              </Link>
            ))}
          </div>

          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4 mt-4">
            <section className="bg-white border border-[#EBDFCC] rounded-3xl p-6">
              <div className="flex items-center justify-between mb-5">
                <div><h2 className="font-serif font-bold text-xl">Revenue — last 7 days</h2><p className="text-xs text-[#9A8471] mt-0.5">Total completed: {money(stats.totalRevenue)} · Avg order {money(stats.avgOrder)}</p></div>
                <span className="bg-[#F3E9D7] text-[#8A5A33] text-xs font-bold px-3 py-1.5 rounded-full">{stats.totalOrders} orders all-time</span>
              </div>
              <div className="flex items-end gap-3 h-44 px-1">
                {stats.days.map((d: any, i: number) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[11px] font-bold text-[#8A5A33]">{d.revenue ? money(d.revenue) : ""}</span>
                    <div className="w-full max-w-[44px] rounded-t-xl bg-[#B4652A] hover:bg-[#8A4B22] transition-all" style={{ height: `${Math.max(4, (d.revenue / maxRev) * 100)}%` }} title={`${d.label}: ${money(d.revenue)} · ${d.orders} orders`} />
                    <span className="text-xs font-semibold text-[#8A7260]">{d.label}</span>
                    <span className="text-[10px] text-[#B9A58C] -mt-1">{d.orders} ord</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border border-[#EBDFCC] rounded-3xl p-6">
              <h2 className="font-serif font-bold text-xl mb-1">🏆 Top sellers</h2>
              <p className="text-xs text-[#9A8471] mb-4">By units sold, all orders</p>
              <div className="space-y-3">
                {stats.topItems.length ? stats.topItems.map((t: any, i: number) => (
                  <div key={t.name} className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-[#2B1810] text-white grid place-items-center text-xs font-extrabold shrink-0">{i + 1}</span>
                    <span className="flex-1 min-w-0"><b className="block text-sm truncate">{t.name}</b><span className="text-xs text-[#9A8471]">{t.qty} sold · {money(t.revenue)}</span></span>
                    <div className="w-20 h-2 rounded-full bg-[#F0E4CC] overflow-hidden shrink-0"><div className="h-full bg-[#B4652A] rounded-full" style={{ width: `${(t.qty / Math.max(...stats.topItems.map((x: any) => x.qty), 1)) * 100}%` }} /></div>
                  </div>
                )) : <p className="text-sm text-[#8A7260]">No sales yet — place an order from the website!</p>}
              </div>
              <div className="grid grid-cols-3 gap-3 mt-6 text-center border-t border-dashed border-[#E8DCC8] pt-4">
                <div><b className="font-serif text-xl block">{stats.productCount}</b><span className="text-[11px] text-[#9A8471]">Menu items</span></div>
                <div><b className="font-serif text-xl block">{stats.customerCount}</b><span className="text-[11px] text-[#9A8471]">Customers</span></div>
                <div><b className="font-serif text-xl block">{stats.unreadMessages}</b><span className="text-[11px] text-[#9A8471]">Unread msgs</span></div>
              </div>
            </section>
          </div>

          <div className="grid lg:grid-cols-2 gap-4 mt-4">
            <section className="bg-white border border-[#EBDFCC] rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4"><h2 className="font-serif font-bold text-xl">🔔 Orders needing attention</h2><Link href="/admin/orders" className="text-xs font-bold text-[#8A4B22] underline">View all →</Link></div>
              {stats.pendingOrders.length ? (
                <div className="space-y-2.5">
                  {stats.pendingOrders.map((o: any) => (
                    <div key={o.id} className="flex items-center gap-3 bg-[#FAF6EF] border border-[#EBDFCC] rounded-2xl px-4 py-3">
                      <span className="font-mono font-bold text-sm">{o.orderNumber}</span>
                      <span className="flex-1 min-w-0"><b className="block text-sm truncate">{o.customerName}</b><span className="text-xs text-[#9A8471]">{o.orderType} · {money(o.totalCents)}</span></span>
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${statusStyles[o.status] || ""}`}>{o.status}</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-[#8A7260] bg-[#FAF6EF] rounded-2xl p-4">🎉 All caught up — no pending orders.</p>}
            </section>

            <section className="bg-white border border-[#EBDFCC] rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4"><h2 className="font-serif font-bold text-xl">⚠️ Low stock</h2><Link href="/admin/inventory" className="text-xs font-bold text-[#8A4B22] underline">Manage →</Link></div>
              {stats.lowStock.length ? (
                <div className="space-y-2.5">
                  {stats.lowStock.map((it: any) => (
                    <div key={it.id} className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-2xl px-4 py-3">
                      <span className="flex-1 min-w-0"><b className="block text-sm truncate">{it.name}</b><span className="text-xs text-[#9A7B6B]">{it.supplier}</span></span>
                      <span className="text-right"><b className="block text-red-700">{it.quantity} {it.unit}</b><span className="text-[11px] text-[#9A7B6B]">threshold {it.lowThreshold}</span></span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-[#8A7260] bg-[#FAF6EF] rounded-2xl p-4">✅ Stock levels healthy across the board.</p>}
            </section>
          </div>
        </>
      ) : (
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-8 text-center">
          <p className="font-serif text-xl font-bold">Could not load dashboard</p>
          <p className="text-sm text-[#8A7260] mt-2">The database may still be seeding. Refresh in a moment.</p>
          <button onClick={load} className="mt-4 px-5 py-2.5 rounded-full bg-[#8A4B22] text-white text-sm font-bold">Retry</button>
        </div>
      )}
    </AdminShell>
  );
}
