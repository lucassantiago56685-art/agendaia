import { addDays, format, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";

export const DAY_LABELS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

export function getWeekStart(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: 1 });
}

export function getWeekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

export function toISODate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function formatDayHeader(date: Date): string {
  return format(date, "dd/MM", { locale: ptBR });
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60)
    .toString()
    .padStart(2, "0");
  const m = (mins % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

export const DEFAULT_COLORS = [
  "#3B82F6", // azul
  "#7C3AED", // roxo
  "#22C55E", // verde
  "#F59E0B", // laranja
  "#EF4444", // vermelho
  "#EAB308", // amarelo
  "#06B6D4", // ciano
];

const KNOWN_SUBJECT_COLORS: Record<string, string> = {
  matemática: "#3B82F6",
  matematica: "#3B82F6",
  português: "#7C3AED",
  portugues: "#7C3AED",
  história: "#22C55E",
  historia: "#22C55E",
  física: "#F59E0B",
  fisica: "#F59E0B",
  química: "#EF4444",
  quimica: "#EF4444",
  biologia: "#EAB308",
  inglês: "#06B6D4",
  ingles: "#06B6D4",
};

export function colorForSubject(subject: string): string {
  const key = subject.trim().toLowerCase();
  if (KNOWN_SUBJECT_COLORS[key]) return KNOWN_SUBJECT_COLORS[key];
  let hash = 0;
  for (let i = 0; i < subject.length; i++) hash = subject.charCodeAt(i) + ((hash << 5) - hash);
  return DEFAULT_COLORS[Math.abs(hash) % DEFAULT_COLORS.length];
}
