import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Sparkles, Clock, BookOpen } from "lucide-react";
import { api, StudySession } from "../lib/api";
import { getWeekDays, getWeekStart, toISODate } from "../lib/dates";
import { useAuth } from "../context/AuthContext";
import RippleButton from "../components/RippleButton";
import SessionModal from "../components/SessionModal";
import Avatar from "../components/Avatar";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [weekSessions, setWeekSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{ session: StudySession | null } | null>(null);

  const todayIso = toISODate(new Date());
  const weekStart = getWeekStart(new Date());
  const days = getWeekDays(weekStart);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await api.listSessions(toISODate(days[0]), toISODate(days[6]));
    setWeekSessions(res.sessions);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const todaySessions = weekSessions
    .filter((s) => s.date.slice(0, 10) === todayIso)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const doneCount = weekSessions.filter((s) => s.date.slice(0, 10) <= todayIso).length;
  const progress = weekSessions.length > 0 ? Math.round((doneCount / weekSessions.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Greeting + progress card */}
      <section className="rounded-card bg-brand-gradient text-white p-6 shadow-soft-lg animate-scaleIn">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-bold">
              {greeting()}, {user?.name?.split(" ")[0] || "estudante"} 👋
            </h1>
            <p className="text-white/85 text-sm mt-1 capitalize">
              Hoje é {format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })}
            </p>
          </div>
          <button onClick={() => navigate("/perfil")} className="shrink-0 hover:scale-105 transition-transform">
            <Avatar
              name={user?.name}
              email={user?.email}
              avatarUrl={user?.avatarUrl}
              size={44}
              className="ring-2 ring-white/60"
            />
          </button>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-sm mb-1.5">
            <span className="text-white/85">Progresso da semana</span>
            <span className="font-semibold">{progress}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <RippleButton
          variant="ai"
          onClick={() => navigate("/onboarding")}
          className="mt-5 px-5 py-2.5 text-sm animate-floaty"
        >
          <Sparkles size={16} />
          Gerar Cronograma IA
        </RippleButton>
      </section>

      {/* Today */}
      <section>
        <h2 className="font-heading font-semibold text-lg mb-3 flex items-center gap-2">
          <Clock size={18} className="text-royal" />
          Hoje
        </h2>

        {loading ? (
          <p className="text-muted text-sm">Carregando...</p>
        ) : todaySessions.length === 0 ? (
          <div className="rounded-card bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 p-8 text-center shadow-soft animate-fadeIn">
            <BookOpen className="mx-auto mb-2 text-muted" size={28} />
            <p className="text-muted text-sm">Nada programado para hoje.</p>
            <button
              onClick={() => setEditing({ session: null })}
              className="text-royal text-sm font-medium mt-2 hover:underline"
            >
              + Adicionar horário
            </button>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {todaySessions.map((s, i) => (
              <li
                key={s.id}
                onClick={() => setEditing({ session: s })}
                style={{ animationDelay: `${i * 60}ms` }}
                className="animate-slideUp cursor-pointer rounded-card bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 shadow-soft hover:shadow-soft-lg hover:-translate-y-0.5 transition-all duration-200 p-4 flex items-center gap-4"
              >
                <div
                  className="w-1.5 self-stretch rounded-full shrink-0"
                  style={{ backgroundColor: s.color || "#3B82F6" }}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{s.subject}</div>
                  {s.note && <div className="text-xs text-muted truncate">{s.note}</div>}
                </div>
                <div className="text-sm text-muted shrink-0 font-medium">
                  {s.startTime}
                  {s.endTime ? `–${s.endTime}` : ""}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editing && (
        <SessionModal
          date={todayIso}
          startTime="19:00"
          session={editing.session}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}
