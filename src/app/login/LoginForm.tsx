"use client";
import { useActionState, useRef } from "react";
import { login } from "./actions";

const DEMO = [
  { email: "rh@alnour.demo", role: "RH du client" },
  { email: "chef.oran@alnour.demo", role: "Manager (chef d'agence, SWOT + matrice)" },
  { email: "clientele.alger-centre@alnour.demo", role: "Participant" },
  { email: "operations.annaba@alnour.demo", role: "Participant (n'a pas commencé)" },
  { email: "consultant@evidencia.demo", role: "Consultant EVIDENCIA" },
  { email: "direction@alnour.demo", role: "Direction" },
  { email: "rh@mecanova.demo", role: "RH d'une autre entreprise" },
];

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  const emailRef = useRef<HTMLInputElement>(null);
  const pwdRef = useRef<HTMLInputElement>(null);
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <form action={action} className="card space-y-4">
        <h2 className="text-xl font-bold">Connexion</h2>
        <div><label className="label" htmlFor="email">Adresse e-mail</label><input ref={emailRef} id="email" name="email" type="email" required className="input" /></div>
        <div><label className="label" htmlFor="password">Mot de passe</label><input ref={pwdRef} id="password" name="password" type="password" required className="input" /></div>
        {state?.error && <p className="text-red-700 text-sm">{state.error}</p>}
        <button className="btn-primary w-full" disabled={pending}>{pending ? "Connexion…" : "Se connecter"}</button>
      </form>
      <div className="card">
        <h2 className="text-xl font-bold">Comptes de démonstration</h2>
        <p className="muted mb-3">Mot de passe commun : <code className="font-bold text-nuit">demo2026</code>. Cliquez pour remplir.</p>
        <ul className="space-y-1">
          {DEMO.map((d) => (
            <li key={d.email}>
              <button type="button" className="w-full text-left rounded-lg px-3 py-2 hover:bg-ciel-50"
                onClick={() => { if (emailRef.current) emailRef.current.value = d.email; if (pwdRef.current) pwdRef.current.value = "demo2026"; }}>
                <span className="font-semibold">{d.role}</span><br /><span className="text-xs text-slate-500">{d.email}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
