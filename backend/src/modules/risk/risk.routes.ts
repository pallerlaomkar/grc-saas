import { Router } from 'express';
import prisma from '../../utils/prisma';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createRiskSchema, createRisk, reassessRisk } from './risk.service';

const router = Router();
router.use(authenticate);

// Threat catalog
router.get('/threats', async (req, res, next) => {
  try {
    const threats = await prisma.threatCatalogEntry.findMany({ orderBy: { name: 'asc' } });
    res.json(threats);
  } catch (e) { next(e); }
});

router.post('/threats', requireRole('ADMIN', 'RISK_OWNER'), async (req, res, next) => {
  try {
    const threat = await prisma.threatCatalogEntry.create({ data: req.body });
    res.status(201).json(threat);
  } catch (e) { next(e); }
});

router.get('/register/export', async (req, res, next) => {
  try {
    const risks = await prisma.risk.findMany({
      include: { asset: true, threat: true, riskOwner: { select: { fullName: true } } },
      orderBy: { riskCode: 'asc' },
    });
    res.json(risks);
  } catch (e) { next(e); }
});

router.get('/', async (req, res, next) => {
  try {
    const { status, level, ownerId, assetId, page = '1', limit = '50' } = req.query as any;
    const where: any = {};
    if (status) where.status = status;
    if (level) where.inherentLevel = level;
    if (ownerId) where.riskOwnerId = ownerId;
    if (assetId) where.assetId = assetId;
    const [items, total] = await Promise.all([
      prisma.risk.findMany({
        where,
        include: { asset: true, threat: true, riskOwner: { select: { id: true, fullName: true, email: true } } },
        skip: (+page - 1) * +limit,
        take: +limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.risk.count({ where }),
    ]);
    res.json({ items, total, page: +page, limit: +limit });
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const risk = await prisma.risk.findUnique({
      where: { id: req.params.id },
      include: {
        asset: true,
        threat: true,
        vulnerability: true,
        riskOwner: { select: { id: true, fullName: true, email: true } },
        assessments: { orderBy: { assessedAt: 'desc' } },
        controlLinks: { include: { control: { include: { clause: true } } } },
        treatmentActions: true,
        issues: true,
      },
    });
    if (!risk) return res.status(404).json({ error: 'Risk not found' });
    res.json(risk);
  } catch (e) { next(e); }
});

router.post('/', requireRole('ADMIN', 'RISK_OWNER'), validate(createRiskSchema), async (req: AuthRequest, res, next) => {
  try {
    const risk = await createRisk(req.body, req.user!.id);
    res.status(201).json(risk);
  } catch (e) { next(e); }
});

router.patch('/:id', requireRole('ADMIN', 'RISK_OWNER'), async (req, res, next) => {
  try {
    if (req.body.likelihood || req.body.impact) {
      if (!req.body.scoringRationaleOverride) {
        return res.status(400).json({ error: 'Manual score override requires scoringRationaleOverride field' });
      }
    }
    const risk = await prisma.risk.update({ where: { id: req.params.id }, data: req.body });
    res.json(risk);
  } catch (e) { next(e); }
});

router.post('/:id/reassess', requireRole('ADMIN', 'RISK_OWNER'), async (req: AuthRequest, res, next) => {
  try {
    const result = await reassessRisk(req.params.id, req.user!.id);
    res.json(result);
  } catch (e) { next(e); }
});

router.post('/:id/controls', requireRole('ADMIN', 'RISK_OWNER'), async (req: AuthRequest, res, next) => {
  try {
    const { controlId, justification } = req.body;
    if (!controlId) return res.status(400).json({ error: 'controlId required' });
    const link = await prisma.riskControlLink.create({
      data: {
        riskId: req.params.id,
        controlId,
        justification: justification || 'Linked manually',
        source: 'MANUAL',
        confidence: 'MEDIUM',
      },
    });
    res.status(201).json(link);
  } catch (e) { next(e); }
});

router.delete('/:id/controls/:controlLinkId', requireRole('ADMIN', 'RISK_OWNER'), async (req, res, next) => {
  try {
    await prisma.riskControlLink.delete({ where: { id: req.params.controlLinkId } });
    res.status(204).end();
  } catch (e) { next(e); }
});

export default router;
