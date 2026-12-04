"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getJson, money, postJson, type Category, type Product } from "@/lib/client";

type CartLine = { product: Product; quantity: number };

export default function MenuPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<Record<number, CartLine>>({});
  const [category, setCategory] = useState("All");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderType, setOrderType] = useState<"Pickup" | "Dine-in">("Pickup");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getJson("/api/products"), getJson("/api/categories")])
      .then(([items, groups]) => { setProducts(items); setCategories(groups); })
      .catch((reason) => setError(reason.message || "Menu is temporarily unavailable."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => products.filter((item) => category === "All" || item.categoryName === category), [products, category]);
  const lines = Object.values(cart);
  const total = lines.reduce((sum, line) => sum + line.product.priceCents * line.quantity, 0);

  function add(product: Product) {
    setCart((current) => ({ ...current, [product.id]: { product, quantity: Math.min(20, (current[product.id]?.quantity || 0) + 1) } }));
  }
  function changeQuantity(productId: number, quantity: number) {
    setCart((current) => {
      const next = { ...current };
      if (quantity < 1) delete next[productId];
      else if (next[productId]) next[productId] = { ...next[productId], quantity: Math.min(20, quantity) };
      return next;
    });
  }
  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true); setError(""); setMessage("");
    try {
      const order = await postJson("/api/orders", {
        customerName, customerEmail, customerPhone, orderType, notes,
        items: lines.map(({ product, quantity }) => ({ productId: product.id, quantity })),
      });
      setMessage(`Thanks, ${customerName}! Your order ${order.orderNumber} is in the queue. Total: ${money(order.totalCents)}.`);
      setCart({}); setNotes("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not place the order.");
    } finally { setSubmitting(false); }
  }

  return (
    <main className="container py-12">
      <div className="section-heading">
        <span className="eyebrow">Roasted here. Made fresh.</span>
        <h1 className="font-serif text-5xl font-bold mt-2">The menu</h1>
        <p>Order ahead for pickup or dine in. Prices are in USD; Portland has no sales tax.</p>
      </div>
      {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
      <div className="flex flex-wrap justify-center gap-2 mb-7">
        {["All", ...categories.map((item) => item.name)].map((name) => (
          <button key={name} onClick={() => setCategory(name)} className={`rounded-full border px-4 py-2 text-sm font-bold ${category === name ? "border-[#2B1810] bg-[#2B1810] text-white" : "border-[#D9C4A5] bg-white text-[#7A5A40]"}`}>{name}</button>
        ))}
      </div>
      {loading ? <p className="py-16 text-center text-[#8A7260]">Brewing the menu…</p> : filtered.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((product) => (
            <article key={product.id} className="coffee-card">
              {product.imageUrl ? <img src={product.imageUrl} alt={product.name} /> : <div className="h-[180px] grid place-items-center bg-[#EFE3D0] text-5xl">☕</div>}
              <div className="coffee-card-body">
                <div className="flex items-start justify-between gap-3"><h2>{product.name}</h2><span className="font-extrabold text-[#8A4B22]">{money(product.priceCents)}</span></div>
                <p>{product.description || product.categoryName}</p>
                {product.tags && <span className="text-xs text-[#9A8471]">{product.tags}</span>}
                <div className="coffee-card-foot mt-3">
                  {cart[product.id] ? <div className="flex items-center gap-3"><button onClick={() => changeQuantity(product.id, cart[product.id].quantity - 1)} aria-label={`Remove one ${product.name}`} className="h-8 w-8 rounded-full border">−</button><b>{cart[product.id].quantity}</b><button onClick={() => add(product)} aria-label={`Add one ${product.name}`} className="h-8 w-8 rounded-full border">+</button></div>
                    : <button onClick={() => add(product)} className="button-primary py-2.5">Add to order</button>}
                  <span className="text-xs text-[#9A8471]">{product.prepTime} min</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : <p className="py-16 text-center text-[#8A7260]">No menu items are available right now. <Link className="underline" href="/contact">Contact us</Link> for today&apos;s specials.</p>}

      {lines.length > 0 && (
        <section className="form-card mt-10">
          <div className="flex items-center justify-between gap-4 mb-5"><h2 className="font-serif text-2xl font-bold">Your order</h2><span className="font-extrabold text-[#8A4B22]">{money(total)}</span></div>
          <ul className="divide-y divide-[#F0E4CC] mb-6">
            {lines.map(({ product, quantity }) => <li key={product.id} className="flex items-center gap-3 py-3 text-sm"><span className="flex-1">{product.name}</span><button onClick={() => changeQuantity(product.id, quantity - 1)} aria-label={`Remove one ${product.name}`} className="h-7 w-7 rounded-full border">−</button><span className="w-5 text-center">{quantity}</span><button onClick={() => add(product)} aria-label={`Add one ${product.name}`} className="h-7 w-7 rounded-full border">+</button><b className="w-16 text-right">{money(product.priceCents * quantity)}</b></li>)}
          </ul>
          <form onSubmit={submitOrder} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="form-label">Your name<input required maxLength={160} value={customerName} onChange={(event) => setCustomerName(event.target.value)} className="form-control" /></label>
              <label className="form-label">Email for Ember Points (optional)<input type="email" maxLength={254} value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} className="form-control" /></label>
              <label className="form-label">Phone (optional)<input maxLength={40} value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} className="form-control" /></label>
              <label className="form-label">Order type<select value={orderType} onChange={(event) => setOrderType(event.target.value as "Pickup" | "Dine-in")} className="form-control"><option>Pickup</option><option>Dine-in</option></select></label>
            </div>
            <label className="form-label">Notes for the barista (optional)<textarea maxLength={1000} value={notes} onChange={(event) => setNotes(event.target.value)} className="form-control" rows={2} /></label>
            <button disabled={submitting} className="button-primary w-full disabled:opacity-60">{submitting ? "Placing order…" : `Place order · ${money(total)}`}</button>
            <p className="text-xs text-[#9A8471] text-center">This demo accepts pay-at-counter orders; no payment details are collected online.</p>
          </form>
        </section>
      )}
    </main>
  );
}
