import Link from "next/link";
import type { PriorityLevel } from "@/lib/calculs";
import { PRIORITY_LABEL } from "@/lib/calculs";

export function PageTitle({ title, subtitle, back }: { title: string; subtitle?: string; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6">
      {back && <Link href={back.href} className="text-sm">← {back.label}</Link>}
      <h1 className="text-2xl md:text-3xl font-extrabold mt-1">{title}</h1>
      {subtitle && <p className="text-slate-600 mt-1 max-w-3xl">{subtitle}</p>}
    </div>
  );
}

const PRIO_STYLE: Record<PriorityLevel, string> = {
  HAUTE: "bg-nuit text-white",
  INTERMEDIAIRE: "bg-gauloise text-white",
  A_EXAMINER: "bg-ciel text-nuit",
  VEILLE: "bg-slate-100 text-slate-600",
  NON_CLASSE: "bg-slate-100 text-slate-400",
};

export function PriorityBadge({ level, provisional }: { level: PriorityLevel; provisional?: boolean }) {
  return (
    <span className={`badge ${PRIO_STYLE[level]}`}>
      {PRIORITY_LABEL[level]}{provisional ? " (provisoire)" : ""}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, [string, string]> = {
    BROUILLON: ["Brouillon", "bg-amber-100 text-amber-800"],
    SOUMIS: ["Soumis", "bg-emerald-100 text-emerald-800"],
    OUVERTE: ["Ouverte", "bg-emerald-100 text-emerald-800"],
    CLOTUREE: ["Clôturée", "bg-slate-200 text-slate-700"],
    APPROUVE: ["Approuvé", "bg-emerald-100 text-emerald-800"],
    REMPLACE: ["Remplacé", "bg-slate-200 text-slate-600"],
    A_FAIRE: ["À faire", "bg-ciel-100 text-gauloise"],
  };
  const [label, cls] = map[status] ?? [status, "bg-slate-100"];
  return <span className={`badge ${cls}`}>{label}</span>;
}

export function Signal({ on }: { on: boolean | null }) {
  if (on === null) return <span className="text-slate-400" title="Source non renseignée">—</span>;
  return on ? <span className="text-gauloise font-extrabold" title="Signal émis">●</span> : <span className="text-slate-300" title="Pas de signal">○</span>;
}

export function Progress({ num, den, label }: { num: number; den: number; label: string }) {
  const v = den ? Math.round((num / den) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1"><span className="font-semibold">{label}</span><span>{num}/{den}</span></div>
      <div className="h-2.5 bg-ciel-100 rounded-full overflow-hidden"><div className="h-full bg-gauloise" style={{ width: `${v}%` }} /></div>
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="card text-center text-slate-500 py-10">{children}</div>;
}
