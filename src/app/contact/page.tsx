"use client";

import { useState } from "react";
import { postJson } from "@/lib/client";

export default function ContactPage() {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setStatus("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await postJson("/api/messages", Object.fromEntries(form.entries()));
      formElement.reset();
      setStatus("Thanks for reaching out. Our team will be in touch.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not send your message.");
    } finally { setSaving(false); }
  }

  return (
    <main className="container py-14">
      <div className="section-heading"><span className="eyebrow">We’d love to hear from you</span><h1 className="font-serif text-5xl font-bold mt-2">Say hello.</h1><p>Questions about catering, wholesale, an event—or just want to tell us what you think?</p></div>
      <div className="grid lg:grid-cols-[1fr_1.5fr] gap-6 items-start">
        <aside className="rounded-3xl bg-[#2B1810] p-7 text-white"><h2 className="font-serif text-2xl font-bold">Visit the cafe</h2><p className="mt-4 leading-7 text-[#EADDC8]">128 Maplewood Avenue<br />Portland, OR 97205<br /><br />Every day · 7:00am–5:00pm<br />(503) 555-0147<br />hello@emberoak.cafe</p></aside>
        <form onSubmit={submit} className="form-card space-y-4">
          {status && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{status}</p>}
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="form-label">Name<input required name="name" maxLength={160} className="form-control" /></label>
            <label className="form-label">Email<input required type="email" name="email" maxLength={254} className="form-control" /></label>
          </div>
          <label className="form-label">Subject<input required name="subject" maxLength={180} className="form-control" /></label>
          <label className="form-label">Message<textarea required name="message" maxLength={5000} rows={6} className="form-control" /></label>
          <button disabled={saving} className="button-primary w-full disabled:opacity-60">{saving ? "Sending…" : "Send message"}</button>
        </form>
      </div>
    </main>
  );
}
