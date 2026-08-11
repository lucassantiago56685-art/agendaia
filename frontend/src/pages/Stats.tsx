import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { api, StudySession } from "../lib/api";
import { getWeekDays, getWeekStart, timeToMinutes, toISODate } from "../lib/dates";

export default function Stats() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const days = getWeekDays(getWeekStart(new Date()));
    api.listSessions(toISODate(days[0]), toISODate(days[6])).then((res) => {
      setSessions(res.sessions);
      setLoading(false);
    });
  }, []);

  const bySubject = sessions.reduce<Record<string, { minutes: number; color: string }>>((acc, s) => {
    const end = s.endTime ? timeToMinutes(s.endTime) : timeToMinutes(s.startTime) + 60;
    const minutes = end - timeToMinutes(s.startTime);
    if (!acc[s.subject]) acc[s.subject] = { minutes: 0, color: s.color || "#3B82F6" };
    acc[s.subject].minutes += minutes;
    return acc;
  }, {});

  const totalMinutes = Object.values(bySubject).reduce((sum, v) => sum + v.minutes, 0);
  const maxMinutes = Math.max(...Object.values(bySubject).map((v) => v.minutes), 1);
  const entries = Object.entries(bySubject).sort((a, b) => b[1].minutes - a[1].minutes);

  return (
    <div className="space-y-6">
      <h1 className="font-heading font-semibold text-lg flex items-center gap-2">
        <BarChart3 size={20} className="text-royal" />
        Estatísticas da semana
      </h1>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-card bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 shadow-soft p-4 animate-scaleIn">
          <p className="text-xs text-muted">Total de horas</p>
          <p className="font-heading text-2xl font-bold text-royal">{(totalMinutes / 60).toFixed(1)}h</p>
        </div>
        <div
          className="rounded-card bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 shadow-soft p-4 animate-scaleIn"
          style={{ animationDelay: "80ms" }}
        >
          <p className="text-xs text-muted">Sessões</p>
          <p className="font-heading text-2xl font-bold text-violet">{sessions.length}</p>
        </div>
      </div>

      <div className="rounded-card bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 shadow-soft p-5">
        <h2 className="font-medium mb-4">Por disciplina</h2>
        {loading ? (
          <p className="text-muted text-sm">Carregando...</p>
        ) : entries.length === 0 ? (
          <p className="text-muted text-sm">Nenhum estudo registrado ainda essa semana.</p>
        ) : (
          <div className="space-y-3">
            {entries.map(([subject, v], i) => (
              <div key={subject} className="animate-slideUp" style={{ animationDelay: `${i * 70}ms` }}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{subject}</span>
                  <span className="text-muted">{(v.minutes / 60).toFixed(1)}h</span>
                </div>
                <div className="h-2.5 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${(v.minutes / maxMinutes) * 100}%`, backgroundColor: v.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
