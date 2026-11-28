import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen">
      <div className="bg-nuit text-white">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <p className="text-ciel font-bold tracking-widest text-sm">EVIDENCIA BUSINESS ACADEMY</p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-2">Du diagnostic des compétences au plan de formation</h1>
          <p className="text-ciel-100 mt-3 max-w-2xl">Référentiel sur mesure, trois outils de diagnostic, priorisation transparente et plan chiffré, traçable jusqu&apos;à chaque réponse.</p>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 -mt-6 pb-12"><LoginForm /></div>
      <p className="text-center muted pb-8">Démonstration : toutes les entreprises et réponses sont fictives.</p>
    </div>
  );
}
