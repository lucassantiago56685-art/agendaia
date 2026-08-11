import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { requireAuth, AuthedRequest } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

const createSchema = z.object({
  date: z.string(), // "YYYY-MM-DD"
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  subject: z.string().min(1),
  note: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  generatedByAI: z.boolean().optional(),
});

const updateSchema = createSchema.partial();

function toDateOnly(dateStr: string) {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

// GET /api/sessions?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get("/", async (req: AuthedRequest, res) => {
  const { start, end } = req.query as { start?: string; end?: string };
  if (!start || !end) {
    return res.status(400).json({ error: "Parâmetros 'start' e 'end' são obrigatórios." });
  }
  const sessions = await prisma.studySession.findMany({
    where: {
      userId: req.userId,
      date: { gte: toDateOnly(start), lte: toDateOnly(end) },
    },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });
  res.json({ sessions });
});

router.post("/", async (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Dados inválidos.", details: parsed.error.flatten() });
  }
  const { date, ...rest } = parsed.data;
  const session = await prisma.studySession.create({
    data: {
      ...rest,
      date: toDateOnly(date),
      userId: req.userId as string,
    },
  });
  res.status(201).json({ session });
});

router.put("/:id", async (req: AuthedRequest, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Dados inválidos.", details: parsed.error.flatten() });
  }
  const existing = await prisma.studySession.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.userId) {
    return res.status(404).json({ error: "Sessão não encontrada." });
  }
  const { date, ...rest } = parsed.data;
  const session = await prisma.studySession.update({
    where: { id: req.params.id },
    data: {
      ...rest,
      ...(date ? { date: toDateOnly(date) } : {}),
    },
  });
  res.json({ session });
});

router.delete("/:id", async (req: AuthedRequest, res) => {
  const existing = await prisma.studySession.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.userId) {
    return res.status(404).json({ error: "Sessão não encontrada." });
  }
  await prisma.studySession.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export default router;
