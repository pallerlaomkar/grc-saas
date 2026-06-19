import { Router } from 'express';
import prisma from '../../utils/prisma';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/', async (_req, res, next) => {
  try {
    const frameworks = await prisma.framework.findMany({ include: { _count: { select: { clauses: true } } } });
    res.json(frameworks);
  } catch (e) { next(e); }
});

router.get('/:id/clauses', async (req, res, next) => {
  try {
    const { theme } = req.query as any;
    const where: any = { frameworkId: req.params.id };
    if (theme) where.theme = theme;
    const clauses = await prisma.annexAClause.findMany({
      where,
      include: { _count: { select: { controls: true } } },
      orderBy: { clauseRef: 'asc' },
    });
    res.json(clauses);
  } catch (e) { next(e); }
});

router.get('/:id/gap-analysis', async (req, res, next) => {
  try {
    const clauses = await prisma.annexAClause.findMany({
      where: { frameworkId: req.params.id },
      include: {
        controls: {
          where: { applicability: 'APPLICABLE', implementationStatus: { not: 'IMPLEMENTED' } },
          include: { riskLinks: { include: { risk: true } } },
        },
      },
    });
    const gaps = clauses
      .filter(c => c.controls.length > 0)
      .map(c => ({
        clauseRef: c.clauseRef,
        title: c.title,
        theme: c.theme,
        linkedRisks: c.controls.flatMap(ctl => ctl.riskLinks.map(rl => ({
          riskId: rl.risk.id,
          riskCode: rl.risk.riskCode,
          title: rl.risk.title,
        }))),
      }));
    res.json({ totalGaps: gaps.length, gaps });
  } catch (e) { next(e); }
});

router.get('/clauses/:clauseId/traceability', async (req, res, next) => {
  try {
    const clause = await prisma.annexAClause.findUnique({
      where: { id: req.params.clauseId },
      include: {
        framework: true,
        controls: {
          include: {
            riskLinks: {
              include: { risk: { include: { asset: true, threat: true } } },
            },
          },
        },
      },
    });
    if (!clause) return res.status(404).json({ error: 'Clause not found' });
    res.json(clause);
  } catch (e) { next(e); }
});

router.get('/risks/:riskId/compliance-trace', async (req, res, next) => {
  try {
    const risk = await prisma.risk.findUnique({
      where: { id: req.params.riskId },
      include: {
        asset: true,
        threat: true,
        controlLinks: {
          include: { control: { include: { clause: { include: { framework: true } } } } },
        },
      },
    });
    if (!risk) return res.status(404).json({ error: 'Risk not found' });
    res.json(risk);
  } catch (e) { next(e); }
});

export default router;
