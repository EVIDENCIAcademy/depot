"use client";
import { useEffect, useRef, useState, useTransition } from "react";

type Result = { ok: boolean; error?: string; savedAt?: string; submitted?: boolean };

/** Sauvegarde automatique du brouillon 1,2 s après la dernière modification. */
export function useAutosave<T>(value: T, save: (v: T, submit: boolean) => Promise<Result>, enabled: boolean) {
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, start] = useTransition();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!enabled || submitted) return;
    setStatus("Modifications non enregistrées…");
    const t = setTimeout(async () => {
      const r = await save(value, false);
      if (r.ok) { setStatus(`Brouillon enregistré à ${new Date(r.savedAt!).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`); setError(""); }
      else setError(r.error ?? "Erreur d'enregistrement");
    }, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(value)]);

  const submit = () => start(async () => {
    const r = await save(value, true);
    if (r.ok) { setSubmitted(true); setError(""); setStatus("Soumis. Merci !"); }
    else setError(r.error ?? "Erreur");
  });
  return { status, error, submitted, submit, pending };
}

export function SaveBar({ status, error, onSubmit, pending, disabled, label = "Soumettre" }: { status: string; error: string; onSubmit: () => void; pending: boolean; disabled: boolean; label?: string }) {
  return (
    <div className="sticky bottom-0 bg-white/95 backdrop-blur border-t border-ciel-100 -mx-4 px-4 py-3 mt-6 flex flex-wrap items-center gap-3">
      <span className="text-sm text-slate-600 flex-1">{error ? <span className="text-red-700 font-semibold">{error}</span> : status}</span>
      <button onClick={onSubmit} disabled={disabled || pending} className="btn-primary">{pending ? "Envoi…" : label}</button>
    </div>
  );
}
