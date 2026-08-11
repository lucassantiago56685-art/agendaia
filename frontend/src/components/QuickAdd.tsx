import { KeyboardEvent, useState } from "react";
import { api } from "../lib/api";
import { colorForSubject, minutesToTime, timeToMinutes } from "../lib/dates";

interface Props {
  date: string;
  startTime: string;
  top: number;
  left: number;
  width: number;
  onClose: () => void;
  onCreated: () => void;
}

export default function QuickAdd({ date, startTime, top, left, width, onClose, onCreated }: Props) {
  const [subject, setSubject] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit() {
    if (!subject.trim() || saving) return;
    setSaving(true);
    try {
      const endTime = minutesToTime(timeToMinutes(startTime) + 60);
      await api.createSession({
        date,
        startTime,
        endTime,
        subject: subject.trim(),
        color: colorForSubject(subject.trim()),
      });
      onCreated();
    } finally {
      setSaving(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "Escape") {
      onClose();
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} />
      <div
        className="absolute z-40 bg-card dark:bg-dark-card border-2 border-royal rounded-xl shadow-soft-lg p-2 animate-scaleIn"
        style={{ top, left, width }}
      >
        <input
          autoFocus
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (!subject.trim()) onClose();
          }}
          placeholder="O que estudar? (Enter)"
          className="w-full text-xs px-2 py-1 border border-gray-200 dark:border-slate-700 bg-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-royal"
        />
        <p className="text-[10px] text-muted mt-1">{startTime} · 1h (edite depois se quiser)</p>
      </div>
    </>
  );
}
