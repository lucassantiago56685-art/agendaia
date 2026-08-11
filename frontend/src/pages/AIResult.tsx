import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles, CalendarCheck } from "lucide-react";
import { api, GeneratedSession } from "../lib/api";
import { colorForSubject } from "../lib/dates";
import RippleButton from "../components/RippleButton";

interface LocationState {
  sessions: GeneratedSession[];
  explanation: string;
  weekStart: string;
}

const DAY_LABEL: Record<string, string> = {
  MON: "Segunda",
  TUE: "Terça",
  WED: "Quarta",
  THU: "Quinta",
  FRI: "Sexta",
  SAT: "Sábado",
  SUN: "Domingo",
};

function dayNameFromISO(iso: string): string {
  const d = new Date(`${iso}T00:00:00.000Z`);
  const idx = d.getUTCDay(); // 0=Sun
  const order = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  return DAY_LABEL[order[idx]];
}

/** Reveals text letter by letter, like the AI is "typing" the explanation. */
function useTypewriter(fullText: string, speedMs = 12) {
  const [shown, setShown] = useState("");
  const [done, setDone] = useState(false);
  const indexRef = useRef(0);

  useEffect(() => {
    setShown("");
    setDone(false);
    indexRef.current = 0;
    if (!fullText) return;
    const interval = setInterval(() => {
      indexRef.current += 1;
      setShown(fullText.slice(0, indexRef.current));
      if (indexRef.current >= fullText.length) {
        clearInterval(interval);
        setDone(true);
      }
    }, speedMs);
    return () => clearInterval(interval);
  }, [fullText, speedMs]);

  return { shown, done };
}

export default function AIResult() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const data = state as LocationState | null;
  const [accepting, setAccepting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { shown: explanationShown, done: typingDone } = useTypewriter(data?.explanation ?? "");

  if (!data) {
    return (
      <div className="text-center py-16">
        <p className="text-muted">Nenhum cronograma gerado ainda.</p>
        <button onClick={() => navigate("/onboarding")} className="text-royal mt-3 text-sm font-medium">
          Voltar para gerar um cronograma
        </button>
      </div>
    );
  }

  const grouped = data.sessions
    .slice()
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));

  async function handleAccept() {
    setAccepting(true);
    setError(null);
    try {
      await api.acceptSchedule(
        data!.sessions.map((s) => ({ ...s, color: s.color || colorForSubject(s.subject) }))
      );
      setAccepted(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setAccepting(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
        <Sparkles size={20} className="text-ai" />
        Seu cronograma gerado por IA
      </h1>

      <div className="rounded-card bg-cyan-50 dark:bg-slate-800 border border-ai/20 p-4 mb-6 animate-scaleIn">
        <h2 className="text-sm font-semibold text-ai mb-1.5 flex items-center gap-1.5">
          <Sparkles size={14} />
          Como a IA pensou
        </h2>
        <p className="text-sm text-ink dark:text-dark-text whitespace-pre-line leading-relaxed">
          {explanationShown}
          {!typingDone && <span className="typing-caret" />}
        </p>
      </div>

      <ul className="space-y-2.5 mb-6">
        {grouped.map((s, i) => (
          <li
            key={i}
            style={{ animationDelay: `${i * 60}ms` }}
            className="animate-slideUp bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 rounded-card shadow-soft p-3.5 flex items-center gap-3"
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: s.color || colorForSubject(s.subject) }}
            />
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{s.subject}</div>
              <div className="text-xs text-muted">{dayNameFromISO(s.date)}</div>
            </div>
            <div className="text-sm text-muted shrink-0 font-medium">
              {s.startTime}–{s.endTime}
            </div>
          </li>
        ))}
      </ul>

      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

      {accepted ? (
        <div className="text-center animate-scaleIn">
          <CalendarCheck className="mx-auto text-success mb-2" size={32} />
          <p className="text-success font-medium mb-3">Cronograma adicionado à sua agenda!</p>
          <RippleButton onClick={() => navigate("/agenda")} className="px-5 py-2.5 text-sm">
            Ver minha agenda
          </RippleButton>
        </div>
      ) : (
        <div className="flex gap-2">
          <RippleButton
            variant="outline"
            onClick={() => navigate("/onboarding")}
            className="flex-1 py-2.5 text-sm"
          >
            Ajustar e gerar de novo
          </RippleButton>
          <RippleButton variant="ai" onClick={handleAccept} disabled={accepting} className="flex-1 py-2.5 text-sm">
            {accepting ? "Adicionando..." : "Aceitar cronograma"}
          </RippleButton>
        </div>
      )}
      <p className="text-xs text-muted text-center mt-4">
        Isso é só um ponto de partida — você pode editar qualquer horário depois na sua agenda.
      </p>
    </div>
  );
}
