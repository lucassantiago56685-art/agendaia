import { FormEvent, useState } from "react";
import { Trash2 } from "lucide-react";
import { StudySession, api } from "../lib/api";
import { colorForSubject, DEFAULT_COLORS } from "../lib/dates";
import RippleButton from "./RippleButton";

interface Props {
  date: string; // YYYY-MM-DD
  startTime: string;
  session?: StudySession | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function SessionModal({ date, startTime, session, onClose, onSaved }: Props) {
  const [subject, setSubject] = useState(session?.subject ?? "");
  const [start, setStart] = useState(session?.startTime ?? startTime);
  const [end, setEnd] = useState(session?.endTime ?? "");
  const [note, setNote] = useState(session?.note ?? "");
  const [color, setColor] = useState(session?.color ?? colorForSubject(subject || "novo"));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        date,
        startTime: start,
        endTime: end || null,
        subject,
        note: note || null,
        color,
      };
      if (session) {
        await api.updateSession(session.id, payload);
      } else {
        await api.createSession(payload);
      }
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!session) return;
    setSaving(true);
    try {
      await api.deleteSession(session.id);
      onSaved();
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-ink/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-card dark:bg-dark-card rounded-t-card sm:rounded-card w-full sm:max-w-sm p-5 shadow-soft-lg animate-slideUp sm:animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-heading font-semibold text-lg mb-4">
          {session ? "Editar horário de estudo" : "Novo horário de estudo"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-muted">Disciplina</label>
            <input
              autoFocus
              required
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (!session) setColor(colorForSubject(e.target.value || "novo"));
              }}
              placeholder="Ex: Matemática"
              className="w-full border border-gray-200 dark:border-slate-700 bg-transparent rounded-xl px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-royal"
            />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-muted">Início</label>
              <input
                type="time"
                required
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 bg-transparent rounded-xl px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-royal"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-muted">Fim (opcional)</label>
              <input
                type="time"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 bg-transparent rounded-xl px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-royal"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-muted">Observação (opcional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ex: revisar capítulo 3"
              rows={2}
              className="w-full border border-gray-200 dark:border-slate-700 bg-transparent rounded-xl px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-royal"
            />
          </div>
          <div>
            <label className="text-xs text-muted block mb-1.5">Cor</label>
            <div className="flex gap-2">
              {DEFAULT_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110"
                  style={{ backgroundColor: c, borderColor: color === c ? "#111827" : "transparent" }}
                />
              ))}
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex items-center gap-2 pt-2">
            {session && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-sm text-red-600 hover:text-red-700 px-2 py-2 flex items-center gap-1"
              >
                <Trash2 size={14} />
                Excluir
              </button>
            )}
            {session && confirmDelete && (
              <div className="flex-1 flex items-center gap-2 text-sm">
                <span className="text-muted">Confirmar exclusão?</span>
                <button type="button" onClick={handleDelete} className="text-red-600 font-medium">
                  Sim
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="text-muted">
                  Não
                </button>
              </div>
            )}
            <div className="flex-1" />
            <button type="button" onClick={onClose} className="text-sm text-muted px-3 py-2">
              Cancelar
            </button>
            <RippleButton type="submit" disabled={saving} className="px-4 py-2 text-sm">
              {saving ? "Salvando..." : "Salvar"}
            </RippleButton>
          </div>
        </form>
      </div>
    </div>
  );
}
