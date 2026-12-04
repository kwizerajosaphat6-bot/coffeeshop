"use client";

import { useEffect, useState } from "react";

export function ApiErrorNotice() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const onError = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setMessage(typeof detail === "string" ? detail : "The request could not be completed.");
    };
    window.addEventListener("ember:api-error", onError);
    return () => window.removeEventListener("ember:api-error", onError);
  }, []);

  if (!message) return null;
  return (
    <div role="alert" className="fixed bottom-4 right-4 z-[60] flex max-w-lg items-start gap-4 rounded-2xl border border-red-200 bg-white p-4 text-sm text-red-800 shadow-xl">
      <span>{message}</span>
      <button onClick={() => setMessage("")} aria-label="Dismiss error message" className="shrink-0 font-bold">✕</button>
    </div>
  );
}
