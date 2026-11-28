"use client";
import { useActionState } from "react";
import { importExcel } from "../actions";

export function ImportForm() {
  const [state, action, pending] = useActionState(importExcel, null);
  return (
    <form action={action} className="space-y-3">
      <input type="text" name="name" placeholder="Nom du référentiel (facultatif)" className="input" />
      <input type="file" name="file" accept=".xlsx" required className="block text-sm" />
      {state?.error && <p className="text-red-700 text-sm">{state.error}</p>}
      <div className="flex flex-wrap gap-2">
        <button className="btn-secondary" disabled={pending}>{pending ? "Import…" : "Importer"}</button>
        <a href="/api/referentiel-modele" className="btn text-gauloise">Télécharger le modèle Excel</a>
      </div>
    </form>
  );
}
