import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { getGroqClient, GROQ_MODEL } from "../lib/groq";

const router = Router();
router.use(requireAuth);

const DAY_ORDER = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;
type Day = (typeof DAY_ORDER)[number];

const slotSchema = z.object({
  day: z.enum(DAY_ORDER),
  start: z.string().regex(/^\d{2}:\d{2}$/),
  end: z.string().regex(/^\d{2}:\d{2}$/),
});

const subjectSchema = z.object({
  name: z.string().min(1),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  weeklyHoursTarget: z.number().positive(),
  examDate: z.string().optional().nullable(),
});

const generateSchema = z.object({
  weekStart: z.string(), // "YYYY-MM-DD", must be a Monday
  availableSlots: z.array(slotSchema).min(1),
  subjects: z.array(subjectSchema).min(1),
});

function dateForDay(weekStartMonday: string, day: Day): string {
  const idx = DAY_ORDER.indexOf(day);
  const d = new Date(`${weekStartMonday}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + idx);
  return d.toISOString().slice(0, 10);
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Safety net: some models occasionally emit overlapping sessions for the same day
 * despite prompt instructions. Keep sessions in generation order, dropping any
 * later session whose interval overlaps one already kept for that day. */
function dropOverlaps<T extends { day: Day; startTime: string; endTime: string }>(sessions: T[]): T[] {
  const keptByDay = new Map<Day, { start: number; end: number }[]>();
  const result: T[] = [];
  for (const s of sessions) {
    const start = toMinutes(s.startTime);
    const end = toMinutes(s.endTime);
    const kept = keptByDay.get(s.day) ?? [];
    const overlaps = kept.some((k) => start < k.end && end > k.start);
    if (overlaps) continue;
    kept.push({ start, end });
    keptByDay.set(s.day, kept);
    result.push(s);
  }
  return result;
}

// GET routine preferences
router.get("/routine", async (req: AuthedRequest, res) => {
  const pref = await prisma.routinePreference.findUnique({ where: { userId: req.userId } });
  if (!pref) return res.json({ routine: null });
  res.json({
    routine: {
      availableSlots: JSON.parse(pref.availableSlots),
      subjects: JSON.parse(pref.subjects),
    },
  });
});

// PUT routine preferences
router.put("/routine", async (req: AuthedRequest, res) => {
  const parsed = z
    .object({ availableSlots: z.array(slotSchema), subjects: z.array(subjectSchema) })
    .safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Dados inválidos.", details: parsed.error.flatten() });
  }
  const { availableSlots, subjects } = parsed.data;
  const pref = await prisma.routinePreference.upsert({
    where: { userId: req.userId as string },
    create: {
      userId: req.userId as string,
      availableSlots: JSON.stringify(availableSlots),
      subjects: JSON.stringify(subjects),
    },
    update: {
      availableSlots: JSON.stringify(availableSlots),
      subjects: JSON.stringify(subjects),
    },
  });
  res.json({
    routine: { availableSlots: JSON.parse(pref.availableSlots), subjects: JSON.parse(pref.subjects) },
  });
});

const generatedResultSchema = z.object({
  sessions: z.array(
    z.object({
      day: z.enum(DAY_ORDER),
      startTime: z.string().regex(/^\d{2}:\d{2}$/),
      endTime: z.string().regex(/^\d{2}:\d{2}$/),
      subject: z.string().min(1),
      color: z.string().min(1),
    })
  ),
  explanation: z.string().min(1),
});

router.post("/generate-schedule", async (req: AuthedRequest, res) => {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Dados inválidos.", details: parsed.error.flatten() });
  }
  const { weekStart, availableSlots, subjects } = parsed.data;

  let client;
  try {
    client = getGroqClient();
  } catch (e) {
    return res.status(503).json({ error: (e as Error).message });
  }

  const prompt = `Você é um assistente que monta cronogramas de estudo personalizados.

Dados do usuário:
- Horários disponíveis para estudar (dia da semana + intervalo):
${availableSlots.map((s) => `  - ${s.day}: ${s.start} às ${s.end}`).join("\n")}

- Disciplinas que precisa estudar:
${subjects
  .map(
    (s) =>
      `  - ${s.name} | prioridade: ${s.priority} | meta semanal: ${s.weeklyHoursTarget}h${
        s.examDate ? ` | prova em: ${s.examDate}` : ""
      }`
  )
  .join("\n")}

Monte um cronograma semanal distribuindo as disciplinas dentro dos horários disponíveis informados, respeitando:
- As metas de horas semanais de cada disciplina (aproxime o total de horas alocadas ao valor pedido).
- A prioridade: disciplinas HIGH devem receber mais tempo e/ou horários melhores que MEDIUM e LOW.
- Se houver data de prova próxima, priorize essa disciplina nos dias mais próximos da prova.
- Prefira sessões de 1 a 2 horas; evite sessões maiores que 3 horas seguidas da mesma disciplina.
- Não crie horários fora dos intervalos disponíveis informados.
- CRÍTICO: cada minuto de cada dia pode pertencer a NO MÁXIMO uma sessão. Nunca gere duas sessões que se sobrepõem no mesmo dia (ex: nunca crie "19:00–21:00" e depois também "19:00–20:00" e "20:00–21:00" no mesmo dia — isso é sobreposição). Divida o intervalo disponível em blocos sequenciais e não sobrepostos.
- Escolha uma cor hexadecimal distinta e consistente para cada disciplina (uma cor por disciplina).

Depois de montar o cronograma, escreva uma explicação curta e amigável (em português) do raciocínio usado para organizar dessa forma.`;

  try {
    const response = await client.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        {
          role: "system",
          content: `Você monta cronogramas de estudo. Responda SEMPRE apenas com um objeto JSON válido, sem texto fora do JSON, exatamente neste formato:
{"sessions":[{"day":"MON|TUE|WED|THU|FRI|SAT|SUN","startTime":"HH:mm","endTime":"HH:mm","subject":"string","color":"#hex"}],"explanation":"string em português"}`,
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) {
      return res.status(502).json({ error: "Resposta vazia da IA." });
    }

    let rawParsed: unknown;
    try {
      rawParsed = JSON.parse(raw);
    } catch {
      return res.status(502).json({ error: "A IA retornou um formato inválido. Tente novamente." });
    }

    const validated = generatedResultSchema.safeParse(rawParsed);
    if (!validated.success) {
      console.error("AI schema validation error:", validated.error.flatten());
      return res.status(502).json({ error: "A IA retornou um cronograma em formato inesperado. Tente novamente." });
    }
    const parsedResult = validated.data;

    const sessionsWithDates = dropOverlaps(parsedResult.sessions).map((s) => ({
      ...s,
      date: dateForDay(weekStart, s.day),
    }));

    res.json({ sessions: sessionsWithDates, explanation: parsedResult.explanation });
  } catch (err) {
    console.error("AI generation error:", err);
    const status = (err as { status?: number })?.status;
    if (status === 429) {
      return res.status(402).json({
        error:
          "A conta da Groq usada nesse projeto atingiu o limite de uso. Verifique em console.groq.com e tente de novo.",
      });
    }
    if (status === 401) {
      return res.status(401).json({
        error: "Chave da Groq inválida ou expirada. Verifique GROQ_API_KEY no .env do backend.",
      });
    }
    res.status(502).json({ error: "Falha ao gerar cronograma com IA. Tente novamente." });
  }
});

const acceptSchema = z.object({
  sessions: z.array(
    z.object({
      date: z.string(),
      startTime: z.string(),
      endTime: z.string().optional().nullable(),
      subject: z.string(),
      color: z.string().optional().nullable(),
    })
  ),
});

router.post("/accept-schedule", async (req: AuthedRequest, res) => {
  const parsed = acceptSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Dados inválidos." });
  }
  const created = await prisma.$transaction(
    parsed.data.sessions.map((s) =>
      prisma.studySession.create({
        data: {
          userId: req.userId as string,
          date: new Date(`${s.date}T00:00:00.000Z`),
          startTime: s.startTime,
          endTime: s.endTime ?? null,
          subject: s.subject,
          color: s.color ?? null,
          generatedByAI: true,
        },
      })
    )
  );
  res.status(201).json({ sessions: created });
});

export default router;
