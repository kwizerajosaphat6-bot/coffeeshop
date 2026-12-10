"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getJson, postJson } from "@/lib/client";

const links = [
  ["/admin", "Dashboard"],
  ["/admin/orders", "Orders"],
  ["/admin/products", "Menu"],
  ["/admin/reservations", "Reservations"],
  ["/admin/inventory", "Inventory"],
  ["/admin/customers", "Customers"],
  ["/admin/staff", "Staff"],
  ["/admin/messages", "Inbox"],
];

export const inputCls = "mt-1.5 w-full border border-[#E2D5BC] rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#B4652A]";
export const labelCls = "text-[11px] font-extrabold tracking-wide text-[#7A5A40] uppercase";

export function AdminShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    getJson("/api/auth/session")
      .catch(() => router.replace("/admin/login"))
      .finally(() => setCheckingSession(false));
  }, [router]);

  async function signOut() {
    await postJson("/api/auth/logout", {}).catch(() => undefined);
    router.replace("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#FAF6EF] text-[#2B1810]">
      {checkingSession && <div className="fixed inset-0 z-50 grid place-items-center bg-[#FAF6EF] text-sm font-semibold text-[#7A5A40]">Checking staff session…</div>}
      <header className="bg-[#2B1810] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Link href="/admin" className="font-serif font-bold text-xl">Coffee Delicious <span className="text-[#D6A36B]">Admin</span></Link>
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden ml-auto rounded-lg border border-white/30 px-3 py-1.5 text-sm">Menu</button>
          <button onClick={signOut} className="hidden md:block ml-auto text-sm text-[#EADDC8] hover:text-white">Sign out</button>
        </div>
        <nav className={`${menuOpen ? "flex" : "hidden"} md:flex max-w-7xl mx-auto px-4 sm:px-6 pb-3 gap-2 overflow-x-auto`}>
          {links.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)} className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold ${pathname === href ? "bg-[#B4652A] text-white" : "text-[#EADDC8] hover:bg-white/10"}`}>{label}</Link>
          ))}
          <Link href="/" className="shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold text-[#EADDC8] hover:bg-white/10">Public site ↗</Link>
        </nav>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-bold">{title}</h1>
          <p className="text-sm text-[#8A7260] mt-1">{subtitle}</p>
        </div>
        {children}
      </main>
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-5 text-xs text-[#9A8471]">Coffee Delicious · Admin portal</footer>
    </div>
  );
}
