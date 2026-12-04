"use client";
import { useEffect, useState } from "react";
import { AdminShell, inputCls, labelCls } from "@/components/admin-shell";
import { getJson, postJson, patchJson, deleteJson, money, type Product, type Category } from "@/lib/client";

const blank = { name: "", description: "", priceCents: 495, categoryId: 1, imageUrl: "", tags: "", calories: 120, prepTime: 5, isAvailable: true, isFeatured: false };

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null); // null | 'new' | product
  const [form, setForm] = useState<any>({ ...blank });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getJson("/api/products").catch(() => []), getJson("/api/categories").catch(() => [])])
      .then(([p, c]) => { setProducts(p); setCats(c); if (c[0]) setForm((f: any) => ({ ...f, categoryId: c[0].id })); })
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  function openNew() { setForm({ ...blank, categoryId: cats[0]?.id || 1 }); setEditing("new"); }
  function openEdit(p: Product) { setForm({ ...p }); setEditing(p); }

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const payload = { ...form, priceCents: Number(form.priceCents), categoryId: Number(form.categoryId), calories: Number(form.calories), prepTime: Number(form.prepTime) };
    try {
      if (editing === "new") await postJson("/api/products", payload);
      else await patchJson(`/api/products/${editing.id}`, payload);
      setEditing(null); load();
    } catch (err: any) { alert(err.message); } finally { setSaving(false); }
  }
  async function toggle(p: Product, field: "isAvailable" | "isFeatured") {
    const updated = { ...p, [field]: !p[field] };
    setProducts(prev => prev.map(x => x.id === p.id ? updated : x));
    await patchJson(`/api/products/${p.id}`, { isAvailable: updated.isAvailable, isFeatured: updated.isFeatured }).catch(() => load());
  }
  async function remove(p: Product) {
    if (!confirm(`Delete "${p.name}" from the menu?`)) return;
    try {
      await deleteJson(`/api/products/${p.id}`);
      setProducts(prev => prev.filter(x => x.id !== p.id));
    } catch { }
  }

  return (
    <AdminShell title="Menu Manager" subtitle="Add, edit, feature or hide items — changes go live on the public menu instantly">
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <span className="bg-white border border-[#EBDFCC] rounded-full px-4 py-2 text-sm font-semibold">{products.length} items · {products.filter(p => p.isAvailable).length} available · {products.filter(p => p.isFeatured).length} featured</span>
        <button onClick={openNew} className="ml-auto px-5 py-2.5 rounded-full bg-[#8A4B22] hover:bg-[#74401E] text-white text-sm font-extrabold shadow-sm">+ Add Menu Item</button>
      </div>

      {editing && (
        <form onSubmit={save} className="bg-white border-2 border-[#B4652A] rounded-3xl p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-2xl font-bold">{editing === "new" ? "➕ New menu item" : `✏️ Edit: ${editing.name}`}</h2>
            <button type="button" onClick={() => setEditing(null)} className="w-9 h-9 rounded-full bg-[#F7EFE0] font-bold">✕</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <label><span className={labelCls}>Name *</span><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputCls} placeholder="e.g. Honey Lavender Latte" /></label>
            <label><span className={labelCls}>Price (cents) *</span><input required type="number" min={0} step={5} value={form.priceCents} onChange={e => setForm({ ...form, priceCents: e.target.value })} className={inputCls} /><span className="text-xs text-[#9A8471]">= {money(Number(form.priceCents) || 0)}</span></label>
            <label className="md:col-span-2"><span className={labelCls}>Description</span><textarea rows={2} value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} className={inputCls} placeholder="Short, appetising description shown on the menu…" /></label>
            <label><span className={labelCls}>Category</span><select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} className={inputCls}>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label><span className={labelCls}>Image URL</span><input value={form.imageUrl || ""} onChange={e => setForm({ ...form, imageUrl: e.target.value })} className={inputCls} placeholder="https://…" /></label>
            <label><span className={labelCls}>Tags (comma separated)</span><input value={form.tags || ""} onChange={e => setForm({ ...form, tags: e.target.value })} className={inputCls} placeholder="hot, popular, vegan" /></label>
            <div className="grid grid-cols-2 gap-4">
              <label><span className={labelCls}>Calories</span><input type="number" min={0} value={form.calories} onChange={e => setForm({ ...form, calories: e.target.value })} className={inputCls} /></label>
              <label><span className={labelCls}>Prep (min)</span><input type="number" min={1} value={form.prepTime} onChange={e => setForm({ ...form, prepTime: e.target.value })} className={inputCls} /></label>
            </div>
          </div>
          <div className="flex flex-wrap gap-5 mt-5">
            <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer"><input type="checkbox" checked={!!form.isAvailable} onChange={e => setForm({ ...form, isAvailable: e.target.checked })} className="accent-[#8A4B22] w-4 h-4" /> Available for sale</label>
            <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer"><input type="checkbox" checked={!!form.isFeatured} onChange={e => setForm({ ...form, isFeatured: e.target.checked })} className="accent-[#8A4B22] w-4 h-4" /> ★ Featured (homepage)</label>
          </div>
          {form.imageUrl && <img src={form.imageUrl} alt="preview" className="mt-4 h-36 w-full max-w-sm object-cover rounded-2xl border border-[#EBDFCC]" onError={(e: any) => e.currentTarget.style.display = "none"} />}
          <div className="flex gap-2 mt-6">
            <button disabled={saving} className="px-6 py-3 rounded-full bg-[#8A4B22] text-white text-sm font-extrabold disabled:opacity-60">{saving ? "Saving…" : editing === "new" ? "Create Item" : "Save Changes"}</button>
            <button type="button" onClick={() => setEditing(null)} className="px-5 py-3 rounded-full border border-[#D9C4A5] text-sm font-bold">Cancel</button>
          </div>
        </form>
      )}

      {loading ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[1,2,3].map(i => <div key={i} className="h-44 rounded-3xl bg-white animate-pulse border border-[#EBDFCC]" />)}</div>
        : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map(p => (
              <article key={p.id} className={`bg-white border rounded-3xl overflow-hidden ${p.isAvailable ? "border-[#EBDFCC]" : "border-red-200 opacity-80"}`}>
                <div className="relative h-32 bg-[#EFE3D0]">{p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-4xl">☕</div>}
                  <span className="absolute top-2.5 right-2.5 bg-white/95 text-xs font-extrabold px-2 py-1 rounded-full shadow">{money(p.priceCents)}</span>
                  {p.isFeatured && <span className="absolute top-2.5 left-2.5 bg-[#B4652A] text-white text-[10px] font-extrabold px-2 py-1 rounded-full">★ FEATURED</span>}
                </div>
                <div className="p-4">
                  <b className="block leading-tight">{p.name}</b>
                  <span className="text-xs text-[#9A8471]">{p.categoryName} · {p.calories} cal · ~{p.prepTime} min</span>
                  <p className="text-[13px] text-[#7A6352] mt-1.5 line-clamp-2 min-h-[36px]">{p.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    <button onClick={() => toggle(p, "isAvailable")} className={`px-2.5 py-1.5 rounded-full text-[11px] font-extrabold border ${p.isAvailable ? "bg-emerald-100 text-emerald-800 border-emerald-200" : "bg-stone-100 text-stone-500 border-stone-200"}`}>{p.isAvailable ? "● Available" : "○ Sold out"} — toggle</button>
                    <button onClick={() => toggle(p, "isFeatured")} className={`px-2.5 py-1.5 rounded-full text-[11px] font-extrabold border ${p.isFeatured ? "bg-amber-100 text-amber-800 border-amber-200" : "bg-white text-stone-500 border-stone-200"}`}>★ Feature</button>
                  </div>
                  <div className="flex gap-2 mt-3.5">
                    <button onClick={() => openEdit(p)} className="flex-1 py-2 rounded-full bg-[#2B1810] text-white text-xs font-extrabold">✏️ Edit</button>
                    <button onClick={() => remove(p)} className="px-3.5 py-2 rounded-full border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50">Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
    </AdminShell>
  );
}
