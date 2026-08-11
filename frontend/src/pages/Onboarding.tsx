import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { api, Routine, Slot, SubjectPref } from "../lib/api";
import { getWeekStart, toISODate } from "../lib/dates";
import RippleButton from "../components/RippleButton";

const DAY_OPTIONS: { value: Slot["day"]; label: string }[] = [
  { value: "MON", label: "Segunda" },
  { value: "TUE", label: "Terça" },
  { value: "WED", label: "Quarta" },
  { value: "THU", label: "Quinta" },
  { value: "FRI", label: "Sexta" },
  { value: "SAT", label: "Sábado" },
  { value: "SUN", label: "Domingo" },
];

function emptySlot(): Slot {
  return { day: "MON", start: "19:00", end: "21:00" };
}
function emptySubject(): SubjectPref {
  return { name: "", priority: "MEDIUM", weeklyHoursTarget: 3, examDate: "" };
}

export default function Onboarding() {
  const navigate = useNavigate();
  const [slots, setSlots] = useState<Slot[]>([emptySlot()]);
  const [subjects, setSubjects] = useState<SubjectPref[]>([emptySubject()]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getRoutine().then((res) => {
      if (res.routine) {
        setSlots(res.routine.availableSlots.length ? res.routine.availableSlots : [emptySlot()]);
        setSubjects(res.routine.subjects.length ? res.routine.subjects : [emptySubject()]);
      }
    });
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const routine: Routine = { availableSlots: slots, subjects };
      await api.saveRoutine(routine);

      const weekStart = toISODate(getWeekStart(new Date()));

      const result = await api.generateSchedule({ weekStart, ...routine });
      navigate("/onboarding/resultado", { state: { ...result, weekStart } });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="font-heading text-lg font-semibold mb-1 flex items-center gap-2">
        <Sparkles size={20} className="text-ai" />
        Gerar cronograma com IA
      </h1>
      <p className="text-sm text-muted mb-6">
        Conte sua rotina e a IA monta um cronograma inicial — você pode ajustar tudo depois.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 rounded-card p-4 shadow-soft">
          <h2 className="font-medium mb-3">Quando você tem disponibilidade?</h2>
          <div className="space-y-2">
            {slots.map((slot, i) => (
              <div key={i} className="flex gap-2 items-center">
                <select
                  value={slot.day}
                  onChange={(e) =>
                    setSlots((s) => s.map((x, idx) => (idx === i ? { ...x, day: e.target.value as Slot["day"] } : x)))
                  }
                  className="border border-gray-200 dark:border-slate-700 bg-transparent rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                >
                  {DAY_OPTIONS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
                <input
                  type="time"
                  value={slot.start}
                  onChange={(e) =>
                    setSlots((s) => s.map((x, idx) => (idx === i ? { ...x, start: e.target.value } : x)))
                  }
                  className="border border-gray-200 dark:border-slate-700 bg-transparent rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                />
                <span className="text-gray-400 text-sm">até</span>
                <input
                  type="time"
                  value={slot.end}
                  onChange={(e) =>
                    setSlots((s) => s.map((x, idx) => (idx === i ? { ...x, end: e.target.value } : x)))
                  }
                  className="border border-gray-200 dark:border-slate-700 bg-transparent rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                />
                <button
                  type="button"
                  onClick={() => setSlots((s) => s.filter((_, idx) => idx !== i))}
                  className="text-muted hover:text-red-500 text-sm ml-auto"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSlots((s) => [...s, emptySlot()])}
            className="text-sm text-royal font-medium mt-3"
          >
            + Adicionar horário disponível
          </button>
        </section>

        <section className="bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 rounded-card p-4 shadow-soft">
          <h2 className="font-medium mb-3">O que você precisa estudar?</h2>
          <div className="space-y-3">
            {subjects.map((subj, i) => (
              <div key={i} className="border border-gray-200 dark:border-slate-700 rounded-xl p-3 space-y-2">
                <div className="flex gap-2">
                  <input
                    required
                    placeholder="Disciplina"
                    value={subj.name}
                    onChange={(e) =>
                      setSubjects((s) => s.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))
                    }
                    className="flex-1 border border-gray-200 dark:border-slate-700 bg-transparent rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                  />
                  <button
                    type="button"
                    onClick={() => setSubjects((s) => s.filter((_, idx) => idx !== i))}
                    className="text-muted hover:text-red-500 text-sm"
                  >
                    ✕
                  </button>
                </div>
                <div className="flex gap-2 items-center flex-wrap">
                  <select
                    value={subj.priority}
                    onChange={(e) =>
                      setSubjects((s) =>
                        s.map((x, idx) => (idx === i ? { ...x, priority: e.target.value as SubjectPref["priority"] } : x))
                      )
                    }
                    className="border border-gray-200 dark:border-slate-700 bg-transparent rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                  >
                    <option value="LOW">Prioridade baixa</option>
                    <option value="MEDIUM">Prioridade média</option>
                    <option value="HIGH">Prioridade alta</option>
                  </select>
                  <label className="text-sm text-muted flex items-center gap-1">
                    Meta semanal:
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={subj.weeklyHoursTarget}
                      onChange={(e) =>
                        setSubjects((s) =>
                          s.map((x, idx) => (idx === i ? { ...x, weeklyHoursTarget: Number(e.target.value) } : x))
                        )
                      }
                      className="w-16 border border-gray-200 dark:border-slate-700 bg-transparent rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                    />
                    h
                  </label>
                  <label className="text-sm text-muted flex items-center gap-1">
                    Prova em:
                    <input
                      type="date"
                      value={subj.examDate ?? ""}
                      onChange={(e) =>
                        setSubjects((s) => s.map((x, idx) => (idx === i ? { ...x, examDate: e.target.value } : x)))
                      }
                      className="border border-gray-200 dark:border-slate-700 bg-transparent rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSubjects((s) => [...s, emptySubject()])}
            className="text-sm text-royal font-medium mt-3"
          >
            + Adicionar disciplina
          </button>
        </section>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <RippleButton type="submit" variant="ai" disabled={loading} className="w-full py-3 text-sm">
          <Sparkles size={16} className={loading ? "animate-spin" : ""} />
          {loading ? "Gerando cronograma..." : "Gerar meu cronograma com IA"}
        </RippleButton>
      </form>
    </div>
  );
}
