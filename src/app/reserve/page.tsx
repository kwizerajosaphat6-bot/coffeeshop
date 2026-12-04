"use client";

import { useState } from "react";
import { postJson } from "@/lib/client";

export default function ReservePage() {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setStatus("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await postJson("/api/reservations", Object.fromEntries(form.entries()));
      formElement.reset();
      setStatus("Your request is received. We’ll confirm your table shortly.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not send your request.");
    } finally { setSaving(false); }
  }

  return (
    <main className="container py-14">
      <div className="section-heading"><span className="eyebrow">Save your seat</span><h1 className="font-serif text-5xl font-bold mt-2">Come sit awhile.</h1><p>Send a reservation request and our team will confirm it by phone or email.</p></div>
      <form onSubmit={submit} className="form-card space-y-4">
        {status && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{status}</p>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="form-label">Name<input required name="name" maxLength={160} className="form-control" /></label>
          <label className="form-label">Email<input required type="email" name="email" maxLength={254} className="form-control" /></label>
          <label className="form-label">Phone<input required type="tel" name="phone" maxLength={40} className="form-control" /></label>
          <label className="form-label">Guests<select name="guests" defaultValue="2" className="form-control">{Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</select></label>
          <label className="form-label">Date<input required type="date" name="date" min={new Date().toISOString().slice(0, 10)} className="form-control" /></label>
          <label className="form-label">Time<input required type="time" name="time" min="07:00" max="16:00" step="900" className="form-control" /></label>
        </div>
        <label className="form-label">Notes (optional)<textarea name="notes" maxLength={1000} rows={3} className="form-control" placeholder="High chair, accessibility needs, special occasion…" /></label>
        <button disabled={saving} className="button-primary w-full disabled:opacity-60">{saving ? "Sending…" : "Request a reservation"}</button>
      </form>
    </main>
  );
}
