import { useCallback, useEffect, useRef, useState } from "react";
import { addDays } from "date-fns";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { api, StudySession } from "../lib/api";
import {
  DAY_LABELS,
  formatDayHeader,
  getWeekDays,
  getWeekStart,
  minutesToTime,
  timeToMinutes,
  toISODate,
} from "../lib/dates";
import SessionModal from "../components/SessionModal";
import QuickAdd from "../components/QuickAdd";

const DAY_START_HOUR = 0;
const DAY_END_HOUR = 23;
const HOUR_HEIGHT = 96;
const HOUR_COL_WIDTH = 68;
const DAY_COL_WIDTH = 132;

function nowOffsetMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export default function WeekView() {
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{ session: StudySession | null; date: string; startTime: string } | null>(
    null
  );
  const [quickAdd, setQuickAdd] = useState<{
    date: string;
    startTime: string;
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const [nowMinutes, setNowMinutes] = useState(nowOffsetMinutes());

  const gridRef = useRef<HTMLDivElement>(null);
  const days = getWeekDays(weekStart);
  const todayIso = toISODate(new Date());

  const load = useCallback(async () => {
    setLoading(true);
    const start = toISODate(days[0]);
    const end = toISODate(days[6]);
    const res = await api.listSessions(start, end);
    setSessions(res.sessions);
    setLoading(false);
  }, [weekStart]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart]);

  useEffect(() => {
    const id = setInterval(() => setNowMinutes(nowOffsetMinutes()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    // Scroll the grid so the current time is nicely in view on first load.
    if (!gridRef.current) return;
    const target = Math.max(0, ((nowMinutes - DAY_START_HOUR * 60) / 60) * HOUR_HEIGHT - 140);
    gridRef.current.parentElement?.scrollTo({ top: target, behavior: "auto" });
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  const hours = Array.from({ length: DAY_END_HOUR - DAY_START_HOUR + 1 }, (_, i) => DAY_START_HOUR + i);

  function sessionsForDay(dayIso: string) {
    return sessions.filter((s) => s.date.slice(0, 10) === dayIso);
  }

  function handleColumnClick(e: React.MouseEvent<HTMLDivElement>, dayIso: string) {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const rawMinutes = DAY_START_HOUR * 60 + (y / HOUR_HEIGHT) * 60;
    const snapped = Math.round(rawMinutes / 15) * 15;
    const startTime = minutesToTime(snapped);
    setQuickAdd({
      date: dayIso,
      startTime,
      top: rect.top + window.scrollY + ((snapped - DAY_START_HOUR * 60) / 60) * HOUR_HEIGHT,
      left: rect.left + window.scrollX,
      width: rect.width,
    });
  }

  const gridHeight = (DAY_END_HOUR - DAY_START_HOUR + 1) * HOUR_HEIGHT;
  const nowTop = ((nowMinutes - DAY_START_HOUR * 60) / 60) * HOUR_HEIGHT;
  const showNowLine = nowMinutes >= DAY_START_HOUR * 60 && nowMinutes <= DAY_END_HOUR * 60 + 60;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setWeekStart((w) => addDays(w, -7))}
          className="p-2 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors active:scale-95"
          aria-label="Semana anterior"
        >
          <ChevronLeft size={18} />
        </button>
        <h1 className="font-heading text-sm sm:text-base font-semibold flex items-center gap-2">
          <Clock size={16} className="text-royal" />
          {formatDayHeader(days[0])} – {formatDayHeader(days[6])}
        </h1>
        <button
          onClick={() => setWeekStart((w) => addDays(w, 7))}
          className="p-2 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors active:scale-95"
          aria-label="Próxima semana"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-royal border-t-transparent animate-spin" />
        </div>
      ) : (
        <div className="rounded-card bg-card dark:bg-dark-card border border-gray-100 dark:border-slate-800 shadow-soft animate-fadeIn overflow-hidden">
          {/* Day header row (not part of the scroll area) */}
          <div
            className="grid border-b border-gray-100 dark:border-slate-800 bg-card dark:bg-dark-card"
            style={{ gridTemplateColumns: `${HOUR_COL_WIDTH}px repeat(7,${DAY_COL_WIDTH}px)` }}
          >
            <div />
            {days.map((d, i) => {
              const isToday = toISODate(d) === todayIso;
              return (
                <div
                  key={i}
                  className={`text-center py-3.5 border-l border-gray-100 dark:border-slate-800 ${
                    isToday ? "bg-royal-50 dark:bg-slate-800" : ""
                  }`}
                >
                  <div className="text-xs font-semibold text-muted uppercase tracking-wide">{DAY_LABELS[i]}</div>
                  <div
                    className={`text-base font-heading font-bold mt-1.5 inline-flex w-9 h-9 items-center justify-center rounded-full transition-colors ${
                      isToday ? "bg-brand-gradient text-white shadow-soft" : ""
                    }`}
                  >
                    {formatDayHeader(d).slice(0, 2)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Scrollable grid body */}
          <div className="overflow-auto" style={{ maxHeight: "calc(100vh - 260px)" }}>
            <div className="overflow-x-auto">
              <div className="min-w-fit relative" ref={gridRef}>
                <div className="grid relative" style={{ gridTemplateColumns: `${HOUR_COL_WIDTH}px repeat(7,${DAY_COL_WIDTH}px)` }}>
                  {/* Hour labels column */}
                  <div className="relative">
                    {hours.map((h) => (
                      <div key={h} style={{ height: HOUR_HEIGHT }} className="relative">
                        <span className="absolute -top-3 right-2.5 text-sm font-semibold text-ink dark:text-dark-text bg-card dark:bg-dark-card px-1.5">
                          {h}:00
                        </span>
                      </div>
                    ))}
                  </div>

                  {days.map((d, dayIdx) => {
                    const dayIso = toISODate(d);
                    const isToday = dayIso === todayIso;
                    const daySessions = sessionsForDay(dayIso);
                    return (
                      <div
                        key={dayIdx}
                        className={`relative border-l border-gray-100 dark:border-slate-800 cursor-pointer ${
                          isToday ? "bg-royal-50/40 dark:bg-slate-800/40" : ""
                        }`}
                        style={{ height: gridHeight }}
                        onClick={(e) => handleColumnClick(e, dayIso)}
                      >
                        {hours.map((h, hi) => (
                          <div
                            key={h}
                            className={`border-t ${
                              hi % 2 === 0
                                ? "border-gray-100 dark:border-slate-800"
                                : "border-gray-50 dark:border-slate-800/50"
                            }`}
                            style={{ height: HOUR_HEIGHT }}
                          />
                        ))}

                        {isToday && showNowLine && (
                          <div
                            className="absolute left-0 right-0 z-10 flex items-center pointer-events-none"
                            style={{ top: nowTop }}
                          >
                            <span className="w-2 h-2 rounded-full bg-red-500 -ml-1 shadow" />
                            <span className="flex-1 h-[2px] bg-red-500" />
                          </div>
                        )}

                        {daySessions.map((s) => {
                          const startMin = timeToMinutes(s.startTime);
                          const endMin = s.endTime ? timeToMinutes(s.endTime) : startMin + 60;
                          const top = ((startMin - DAY_START_HOUR * 60) / 60) * HOUR_HEIGHT;
                          const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 30);
                          return (
                            <button
                              key={s.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditing({ session: s, date: dayIso, startTime: s.startTime });
                              }}
                              className="absolute left-1.5 right-1.5 rounded-xl px-2.5 py-1.5 text-left text-white overflow-hidden shadow-md hover:brightness-110 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-150 z-[5]"
                              style={{
                                top,
                                height,
                                background: `linear-gradient(135deg, ${s.color || "#3B82F6"}, ${
                                  s.color || "#3B82F6"
                                }cc)`,
                              }}
                            >
                              <div className="font-semibold text-sm leading-tight truncate">{s.subject}</div>
                              {height > 40 && (
                                <div className="opacity-90 text-xs font-medium truncate mt-0.5">
                                  {s.startTime}
                                  {s.endTime ? `–${s.endTime}` : ""}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-muted text-center mt-3">
        Toque em um espaço vazio para criar rapidamente, ou em um horário existente para editar.
      </p>

      {quickAdd && (
        <QuickAdd
          {...quickAdd}
          onClose={() => setQuickAdd(null)}
          onCreated={() => {
            setQuickAdd(null);
            load();
          }}
        />
      )}

      {editing && (
        <SessionModal
          date={editing.date}
          startTime={editing.startTime}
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
