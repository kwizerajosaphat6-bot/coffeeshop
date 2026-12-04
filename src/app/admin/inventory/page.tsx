"use client";
import { useEffect, useMemo, useState } from "react";
import { AdminShell, inputCls, labelCls } from "@/components/admin-shell";
import { getJson, postJson, patchJson, deleteJson, money } from "@/lib/client";

const blank = { name: "", sku: "", unit: "unit", quantity: 0, lowThreshold: 10, costCents: 0, supplier: "" };

export default function AdminInventoryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({ ...blank });
  const [query, setQuery] = useState("");
  const [onlyLow, setOnlyLow] = useState(false);

  const load = () => { setLoading(true); getJson("/api/inventory").then(setItems).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...form, quantity: Number(form.quantity), lowThreshold: Number(form.lowThreshold), costCents: Number(form.costCents) };
    try {
      if (editing === "new") await postJson("/api/inventory", payload); else await patchJson(`/api/inventory/${editing.id}`, payload);
      setEditing(null); load();
    } catch (err: any) { alert(err.message); }
  }
  async function adjust(item: any, delta: number) {
    const qty = Math.max(0, (item.quantity || 0) + delta);
    setItems(prev => prev.map(x => x.id === item.id ? { ...x, quantity: qty } : x));
    await patchJson(`/api/inventory/${item.id}`, { quantity: qty }).catch(() => load());
  }
  async function remove(item: any) {
    if (!confirm(`Remove "${item.name}" from inventory?`)) return;
    try {
      await deleteJson(`/api/inventory/${item.id}`);
      setItems(prev => prev.filter(x => x.id !== item.id));
    } catch { }
  }

  const filtered = useMemo(() => items.filter(i => {
    if (onlyLow && (i.quantity || 0) > (i.lowThreshold || 0)) return false;
    if (query && !(i.name + i.sku + (i.supplier || "")).toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [items, query, onlyLow]);

  const lowCount = items.filter(i => (i.quantity || 0) <= (i.lowThreshold || 0)).length;
  const totalValue = items.reduce((s, i) => s + (i.quantity || 0) * (i.costCents || 0), 0);

  return (
    <AdminShell title="Inventory" subtitle="Stock levels, suppliers and low-stock alerts for the bar, bakery and kitchen">
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-[#9A8471]">Tracked items</span><b className="font-serif text-3xl block mt-1">{items.length}</b></div>
        <div className="bg-red-50 border border-red-100 rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-red-400">Low stock</span><b className="font-serif text-3xl block mt-1 text-red-700">{lowCount}</b><span className="text-xs text-red-400">at or below threshold</span></div>
        <div className="bg-white border border-[#EBDFCC] rounded-3xl p-5"><span className="text-[11px] font-extrabold tracking-widest uppercase text-[#9A8471]">Stock value (cost)</span><b className="font-serif text-3xl block mt-1">{money(totalValue)}</b></div>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1"><span className="absolute left-3.5 top-1/2 -translate-y-1/2">🔍</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name, SKU, supplier…" className="w-full bg-white border border-[#E2D5BC] rounded-full pl-10 pr-4 py-3 text-sm outline-none focus:border-[#B4652A]" /></div>
        <label className="flex items-center gap-2 bg-white border border-[#E2D5BC] rounded-full px-4 py-3 text-sm font-semibold cursor-pointer"><input type="checkbox" checked={onlyLow} onChange={e => setOnlyLow(e.target.checked)} className="accent-red-600 w-4 h-4" /> Low stock only</label>
        <button onClick={() => { setForm({ ...blank }); setEditing("new"); }} className="px-5 py-3 rounded-full bg-[#8A4B22] text-white text-sm font-extrabold">+ Add Item</button>
      </div>

      {editing && (
        <form onSubmit={save} className="bg-white border-2 border-[#B4652A] rounded-3xl p-6 mb-6">
          <div className="flex items-center justify-between mb-5"><h2 className="font-serif text-2xl font-bold">{editing === "new" ? "➕ New inventory item" : `✏️ Edit: ${editing.name}`}</h2><button type="button" onClick={() => setEditing(null)} className="w-9 h-9 rounded-full bg-[#F7EFE0] font-bold">✕</button></div>
          <div className="grid md:grid-cols-3 gap-4">
            <label><span className={labelCls}>Item name *</span><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>SKU *</span><input required value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} className={inputCls} placeholder="BEAN-003" /></label>
            <label><span className={labelCls}>Supplier</span><input value={form.supplier || ""} onChange={e => setForm({ ...form, supplier: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Quantity</span><input type="number" min={0} value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Unit</span><input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className={inputCls} placeholder="kg / L / pcs" /></label>
            <label><span className={labelCls}>Low-stock threshold</span><input type="number" min={0} value={form.lowThreshold} onChange={e => setForm({ ...form, lowThreshold: e.target.value })} className={inputCls} /></label>
            <label><span className={labelCls}>Cost per unit (cents)</span><input type="number" min={0} value={form.costCents} onChange={e => setForm({ ...form, costCents: e.target.value })} className={inputCls} /></label>
          </div>
          <div className="flex gap-2 mt-5"><button className="px-6 py-3 rounded-full bg-[#8A4B22] text-white text-sm font-extrabold">{editing === "new" ? "Create Item" : "Save Changes"}</button><button type="button" onClick={() => setEditing(null)} className="px-5 py-3 rounded-full border border-[#D9C4A5] text-sm font-bold">Cancel</button></div>
        </form>
      )}

      {loading ? <div className="h-64 rounded-3xl bg-white animate-pulse border border-[#EBDFCC]" /> : (
        <div className="bg-white border border-[#EBDFCC] rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead><tr className="bg-[#F7EFE0] text-left text-[11px] uppercase tracking-wider text-[#7A5A40]">
                <th className="px-5 py-3.5">Item</th><th className="px-4 py-3.5">SKU / Supplier</th><th className="px-4 py-3.5">Quantity</th><th className="px-4 py-3.5">Level</th><th className="px-4 py-3.5">Cost</th><th className="px-4 py-3.5 text-right">Actions</th>
              </tr></thead>
              <tbody>
                {filtered.map(i => {
                  const low = (i.quantity || 0) <= (i.lowThreshold || 0);
                  const pct = Math.min(100, ((i.quantity || 0) / Math.max(1, (i.lowThreshold || 0) * 3)) * 100);
                  return (
                    <tr key={i.id} className={`border-t border-[#F0E4CC] ${low ? "bg-red-50/60" : ""}`}>
                      <td className="px-5 py-3.5"><b className="block">{i.name}</b>{low && <span className="text-[11px] font-extrabold text-red-600">⚠ LOW STOCK</span>}</td>
                      <td className="px-4 py-3.5"><span className="font-mono text-xs bg-[#F7EFE0] px-2 py-0.5 rounded">{i.sku}</span><span className="block text-xs text-[#9A8471] mt-1">{i.supplier}</span></td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => adjust(i, -1)} className="w-7 h-7 rounded-full border border-[#D9C4A5] bg-white font-bold text-xs">−</button>
                          <b className={`w-14 text-center ${low ? "text-red-700" : ""}`}>{i.quantity} <span className="font-normal text-xs text-[#9A8471]">{i.unit}</span></b>
                          <button onClick={() => adjust(i, 1)} className="w-7 h-7 rounded-full border border-[#D9C4A5] bg-white font-bold text-xs">+</button>
                          <button onClick={() => adjust(i, 10)} className="ml-1 px-2 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">+10</button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5"><div className="w-28 h-2.5 rounded-full bg-[#F0E4CC] overflow-hidden"><div className={`h-full rounded-full ${low ? "bg-red-500" : "bg-[#B4652A]"}`} style={{ width: `${pct}%` }} /></div><span className="text-[11px] text-[#9A8471]">alert ≤ {i.lowThreshold}</span></td>
                      <td className="px-4 py-3.5">{money(i.costCents)}<span className="block text-[11px] text-[#9A8471]">per {i.unit}</span></td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button onClick={() => { setForm({ ...i }); setEditing(i); }} className="px-3 py-1.5 rounded-full bg-[#2B1810] text-white text-xs font-bold mr-1.5">Edit</button>
                        <button onClick={() => remove(i)} className="px-3 py-1.5 rounded-full border border-red-200 text-red-600 text-xs font-bold">Delete</button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && <tr><td colSpan={6} className="px-5 py-10 text-center text-[#8A7260]">No inventory items match.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="text-xs text-[#9A8471] mt-3">Tip: use − / + for daily counts, +10 when a delivery lands. Items at/below threshold flag red here and on the Dashboard.</p>
    </AdminShell>
  );
}
