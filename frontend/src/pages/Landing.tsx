import { Navigate, Link, useNavigate } from "react-router-dom";
import { Sparkles, Calendar, Clock3, BarChart3, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import RippleButton from "../components/RippleButton";

const FEATURES = [
  {
    icon: Calendar,
    title: "Agenda semanal visual",
    description: "Veja a semana inteira em um calendário claro, com cores por disciplina e horários bem visíveis.",
  },
  {
    icon: Sparkles,
    title: "Cronograma feito por IA",
    description: "Conte sua rotina e disciplinas — a IA monta um cronograma equilibrado e explica o raciocínio.",
  },
  {
    icon: Clock3,
    title: "Escrita rápida na grade",
    description: "Toque em um horário vazio e digite o que vai estudar. Sem formulários longos no dia a dia.",
  },
  {
    icon: BarChart3,
    title: "Estatísticas da semana",
    description: "Acompanhe quantas horas você dedicou a cada disciplina e seu progresso semanal.",
  },
];

export default function Landing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (!loading && user) {
    return <Navigate to="/inicio" replace />;
  }

  return (
    <div className="min-h-screen bg-surface dark:bg-dark-bg text-ink dark:text-dark-text">
      {/* Hero */}
      <div className="bg-brand-gradient text-white">
        <header className="max-w-5xl mx-auto px-4 py-5 flex items-center justify-between">
          <span className="font-heading font-bold text-lg flex items-center gap-2">
            <Sparkles size={20} />
            Agenda de Estudos
          </span>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-white/85 hover:text-white">
              Entrar
            </Link>
            <Link
              to="/register"
              className="text-sm font-medium bg-white/15 hover:bg-white/25 transition-colors rounded-xl px-3.5 py-1.5"
            >
              Criar conta
            </Link>
          </div>
        </header>

        <div className="max-w-3xl mx-auto px-6 pt-10 pb-20 text-center animate-fadeIn">
          <div className="w-16 h-16 rounded-3xl bg-white/15 flex items-center justify-center mx-auto mb-6 animate-floaty">
            <Sparkles size={30} />
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold leading-tight">
            Sua agenda de estudos,
            <br />
            organizada por inteligência artificial
          </h1>
          <p className="text-white/85 mt-4 text-base sm:text-lg max-w-xl mx-auto">
            Monte sua semana de estudos em um calendário bonito e prático — ou deixe a IA criar um cronograma
            equilibrado para você, explicando cada escolha.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
            <RippleButton variant="ai" className="px-6 py-3 text-sm" onClick={() => navigate("/register")}>
              Começar de graça
              <ArrowRight size={16} />
            </RippleButton>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-medium border border-white/40 hover:bg-white/10 transition-colors"
            >
              Já tenho conta
            </Link>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-4 py-14">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-center mb-2">
          Tudo que você precisa para estudar com organização
        </h2>
        <p className="text-muted text-center text-sm mb-10">
          Simples no dia a dia, inteligente quando você precisa de ajuda para planejar.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              style={{ animationDelay: `${i * 90}ms` }}
              className="animate-slideUp rounded-card bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 shadow-soft p-5 hover:-translate-y-1 hover:shadow-soft-lg transition-all duration-200"
            >
              <div className="w-11 h-11 rounded-2xl bg-ai-gradient flex items-center justify-center mb-3">
                <f.icon size={20} className="text-white" />
              </div>
              <h3 className="font-heading font-semibold mb-1">{f.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <RippleButton className="px-6 py-3 text-sm" onClick={() => navigate("/register")}>
            Criar minha agenda gratuita
            <ArrowRight size={16} />
          </RippleButton>
        </div>
      </div>

      <footer className="text-center text-xs text-muted py-6">Agenda de Estudos — feito para focar no que importa.</footer>
    </div>
  );
}
