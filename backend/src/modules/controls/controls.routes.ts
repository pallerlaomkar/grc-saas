import { Router } from 'express';
import prisma from '../../utils/prisma';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { theme, applicability, status, ownerId, page = '1', limit = '100' } = req.query as any;
    const where: any = {};
    if (theme) where.clause = { theme };
    if (applicability) where.applicability = applicability;
    if (status) where.implementationStatus = status;
    if (ownerId) where.controlOwnerId = ownerId;
    const [items, total] = await Promise.all([
      prisma.control.findMany({
        where,
        include: { clause: true, controlOwner: { select: { id: true, fullName: true } } },
        skip: (+page - 1) * +limit,
        take: +limit,
        orderBy: { clause: { clauseRef: 'asc' } },
      }),
      prisma.control.count({ where }),
    ]);
    res.json({ items, total, page: +page, limit: +limit });
  } catch (e) { next(e); }
});

router.get('/soa-summary', async (_req, res, next) => {
  try {
    const themes = await prisma.annexAClause.groupBy({ by: ['theme'], _count: true });
    const summary = await Promise.all(
      themes.map(async (t) => {
        const applicable = await prisma.control.count({
          where: { clause: { theme: t.theme }, applicability: 'APPLICABLE' },
        });
        const implemented = await prisma.control.count({
          where: { clause: { theme: t.theme }, implementationStatus: 'IMPLEMENTED' },
        });
        const planned = await prisma.control.count({
          where: { clause: { theme: t.theme }, implementationStatus: { in: ['PLANNED', 'IN_PROGRESS'] } },
        });
        const notApplicable = await prisma.control.count({
          where: { clause: { theme: t.theme }, applicability: 'NOT_APPLICABLE' },
        });
        return {
          theme: t.theme,
          total: t._count,
          applicable,
          implemented,
          planned,
          notApplicable,
          pctImplemented: applicable > 0 ? Math.round((implemented / applicable) * 100) : 0,
        };
      }),
    );
    const applicable = summary.reduce((s, t) => s + t.applicable, 0);
    const implemented = summary.reduce((s, t) => s + t.implemented, 0);
    const totals = {
      total: summary.reduce((s, t) => s + t.total, 0),
      applicable,
      implemented,
      planned: summary.reduce((s, t) => s + t.planned, 0),
      notApplicable: summary.reduce((s, t) => s + t.notApplicable, 0),
      pctImplemented: applicable > 0 ? Math.round((implemented / applicable) * 100) : 0,
    };
    res.json({ themes: summary, totals });
  } catch (e) { next(e); }
});

router.get('/soa/export', async (_req, res, next) => {
  try {
    const controls = await prisma.control.findMany({
      include: { clause: true, controlOwner: { select: { fullName: true } }, riskLinks: { include: { risk: true } } },
      orderBy: { clause: { clauseRef: 'asc' } },
    });
    res.json(controls);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const control = await prisma.control.findUnique({
      where: { id: req.params.id },
      include: {
        clause: true,
        controlOwner: { select: { id: true, fullName: true, email: true } },
        tests: { orderBy: { testedAt: 'desc' } },
        riskLinks: { include: { risk: { include: { asset: true, threat: true } } } },
        issues: true,
      },
    });
    if (!control) return res.status(404).json({ error: 'Control not found' });
    res.json(control);
  } catch (e) { next(e); }
});

router.patch('/:id', requireRole('ADMIN', 'CONTROL_OWNER'), async (req, res, next) => {
  try {
    if (req.body.applicability === 'NOT_APPLICABLE' && (!req.body.applicabilityJustification || req.body.applicabilityJustification.length < 10)) {
      return res.status(400).json({ error: 'Applicability justification is required (min 10 chars) when marking control as Not Applicable' });
    }
    const control = await prisma.control.update({ where: { id: req.params.id }, data: req.body });
    res.json(control);
  } catch (e) { next(e); }
});

router.post('/:id/tests', requireRole('ADMIN', 'CONTROL_OWNER'), async (req: AuthRequest, res, next) => {
  try {
    const { result, notes } = req.body;
    if (!result) return res.status(400).json({ error: 'result required' });
    const test = await prisma.controlTest.create({
      data: { controlId: req.params.id, testedById: req.user!.id, result, notes },
    });
    await prisma.control.update({
      where: { id: req.params.id },
      data: { lastTestedAt: new Date(), nextTestDue: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000) },
    });
    if (result === 'INEFFECTIVE' || result === 'PARTIALLY_EFFECTIVE') {
      const count = await prisma.issue.count();
      await prisma.issue.create({
        data: {
          issueCode: `ISS-${String(count + 1).padStart(3, '0')}`,
          title: `Control test failed: ${result === 'INEFFECTIVE' ? 'Ineffective' : 'Partially Effective'}`,
          description: `Auto-created from control test on control ${req.params.id}`,
          sourceType: 'CONTROL_TEST',
          linkedControlId: req.params.id,
          issueRating: result === 'INEFFECTIVE' ? 'HIGH' : 'MEDIUM',
          state: 'NEW',
          dueDate: new Date(Date.now() + (result === 'INEFFECTIVE' ? 7 : 14) * 24 * 60 * 60 * 1000),
          ownerId: req.user!.id,
        },
      });
    }
    res.status(201).json(test);
  } catch (e) { next(e); }
});

export default router;
