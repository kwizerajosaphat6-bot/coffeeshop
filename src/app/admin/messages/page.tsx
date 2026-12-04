"use client";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin-shell";
import { getJson, patchJson, deleteJson } from "@/lib/client";

export default function AdminMessagesPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<number | null>(null);

  const load = () => { setLoading(true); getJson("/api/messages").then(setRows).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  async function toggleRead(m: any) {
    const val = !m.isRead;
    setRows(prev => prev.map(x => x.id === m.id ? { ...x, isRead: val } : x));
    await patchJson(`/api/messages/${m.id}`, { isRead: val }).catch(() => load());
  }
  async function remove(m: any) {
    if (!confirm("Delete this message?")) return;
    try {
      await deleteJson(`/api/messages/${m.id}`);
      setRows(prev => prev.filter(x => x.id !== m.id));
    } catch { }
  }

  const unread = rows.filter(r => !r.isRead).length;

  return (
    <AdminShell title="Inbox" subtitle="Messages from the public Contact page — catering, wholesale, feedback & more">
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <span className="bg-white border border-[#EBDFCC] rounded-full px-4 py-2 text-sm font-semibold">{rows.length} messages · <b className="text-red-600">{unread} unread</b></span>
        <button onClick={load} className="ml-auto px-4 py-2.5 rounded-full bg-[#2B1810] text-white text-sm font-bold">↻ Refresh</button>
      </div>

      {loading ? <div className="h-64 rounded-3xl bg-white animate-pulse border border-[#EBDFCC]" /> : rows.length === 0 ? (
        <div className="bg-white border border-dashed border-[#D9C4A5] rounded-3xl p-12 text-center"><div className="text-5xl mb-3">💌</div><h3 className="font-serif text-2xl font-bold">Inbox zero 🎉</h3><p className="text-sm text-[#8A7260] mt-2">Messages from /contact will land here.</p></div>
      ) : (
        <div className="space-y-3">
          {rows.map(m => (
            <article key={m.id} className={`bg-white border rounded-3xl overflow-hidden ${m.isRead ? "border-[#EBDFCC]" : "border-[#B4652A] shadow-sm"}`}>
              <button onClick={() => setOpenId(openId === m.id ? null : m.id)} className="w-full text-left p-5 flex items-center gap-4">
                <span className={`w-11 h-11 rounded-full grid place-items-center font-bold text-sm shrink-0 ${m.isRead ? "bg-[#EFE3D0] text-[#7A5A40]" : "bg-[#8A4B22] text-white"}`}>{m.name.split(" ").map((w: string) => w[0]).join("")}</span>
                <span className="flex-1 min-w-0">
                  <b className="block truncate">{m.subject} {!m.isRead && <span className="ml-1 bg-red-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full align-middle">NEW</span>}</b>
                  <span className="text-[13px] text-[#9A8471] block truncate">{m.name} · {m.email} · {new Date(m.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
                  {openId !== m.id && <span className="text-[13px] text-[#7A6352] block truncate mt-0.5">{m.message}</span>}
                </span>
                <span className="text-[#B4652A] font-bold shrink-0">{openId === m.id ? "▲" : "▼"}</span>
              </button>
              {openId === m.id && (
                <div className="border-t border-dashed border-[#E8DCC8] bg-[#FAF6EF] px-5 py-4">
                  <p className="text-sm leading-relaxed text-[#5B4030] whitespace-pre-wrap">{m.message}</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <a href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`} className="px-4 py-2 rounded-full bg-[#8A4B22] text-white text-xs font-extrabold">✉️ Reply by email</a>
                    <button onClick={() => toggleRead(m)} className="px-4 py-2 rounded-full border border-[#D9C4A5] bg-white text-xs font-bold">{m.isRead ? "Mark unread" : "✓ Mark as read"}</button>
                    <button onClick={() => remove(m)} className="px-4 py-2 rounded-full border border-red-200 text-red-600 text-xs font-bold ml-auto">Delete</button>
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
