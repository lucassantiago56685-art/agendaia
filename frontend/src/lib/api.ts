const BASE = `${import.meta.env.VITE_API_URL || ""}/api`;

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Erro na requisição.");
  }
  return data as T;
}

export const api = {
  register: (email: string, password: string, name?: string, profession?: string) =>
    request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name, profession }),
    }),
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ user: User }>("/auth/me"),
  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append("avatar", file);
    return request<{ user: User }>("/auth/avatar", { method: "POST", body: form });
  },

  listSessions: (start: string, end: string) =>
    request<{ sessions: StudySession[] }>(`/sessions?start=${start}&end=${end}`),
  createSession: (payload: Partial<StudySession> & { date: string; startTime: string; subject: string }) =>
    request<{ session: StudySession }>("/sessions", { method: "POST", body: JSON.stringify(payload) }),
  updateSession: (id: string, payload: Partial<StudySession>) =>
    request<{ session: StudySession }>(`/sessions/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteSession: (id: string) => request<void>(`/sessions/${id}`, { method: "DELETE" }),

  getRoutine: () => request<{ routine: Routine | null }>("/ai/routine"),
  saveRoutine: (routine: Routine) =>
    request<{ routine: Routine }>("/ai/routine", { method: "PUT", body: JSON.stringify(routine) }),
  generateSchedule: (payload: { weekStart: string } & Routine) =>
    request<{ sessions: GeneratedSession[]; explanation: string }>("/ai/generate-schedule", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  acceptSchedule: (sessions: GeneratedSession[]) =>
    request<{ sessions: StudySession[] }>("/ai/accept-schedule", {
      method: "POST",
      body: JSON.stringify({ sessions }),
    }),
};

export interface User {
  id: string;
  email: string;
  name?: string | null;
  avatarUrl?: string | null;
  profession?: string | null;
}

export interface StudySession {
  id: string;
  date: string; // ISO
  startTime: string;
  endTime: string | null;
  subject: string;
  note: string | null;
  color: string | null;
  generatedByAI: boolean;
}

export interface Slot {
  day: "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";
  start: string;
  end: string;
}

export interface SubjectPref {
  name: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  weeklyHoursTarget: number;
  examDate?: string | null;
}

export interface Routine {
  availableSlots: Slot[];
  subjects: SubjectPref[];
}

export interface GeneratedSession {
  date: string;
  startTime: string;
  endTime: string;
  subject: string;
  color?: string;
}
