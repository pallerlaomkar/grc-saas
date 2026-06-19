import { Router } from 'express';
import prisma from '../../utils/prisma';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.middleware';
import { z } from 'zod';
import { validate } from '../../middleware/validate.middleware';

const router = Router();

const createSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  description: z.string().optional(),
  ownerId: z.string().optional(),
  criticality: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  dataClassification: z.enum(['PUBLIC', 'INTERNAL', 'CONFIDENTIAL', 'CUSTOMER_PERSONAL_DATA', 'REGULATED']),
});

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { category, criticality, page = '1', limit = '50' } = req.query as any;
    const where: any = {};
    if (category) where.category = category;
    if (criticality) where.criticality = criticality;
    const [items, total] = await Promise.all([
      prisma.asset.findMany({ where, skip: (+page - 1) * +limit, take: +limit, orderBy: { createdAt: 'desc' } }),
      prisma.asset.count({ where }),
    ]);
    res.json({ items, total, page: +page, limit: +limit });
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const asset = await prisma.asset.findUnique({
      where: { id: req.params.id },
      include: { vulnerabilities: true, risks: true },
    });
    if (!asset) return res.status(404).json({ error: 'Asset not found' });
    res.json(asset);
  } catch (e) { next(e); }
});

router.post('/', requireRole('ADMIN', 'RISK_OWNER'), validate(createSchema), async (req, res, next) => {
  try {
    const asset = await prisma.asset.create({ data: req.body });
    res.status(201).json(asset);
  } catch (e) { next(e); }
});

router.patch('/:id', requireRole('ADMIN', 'RISK_OWNER'), async (req, res, next) => {
  try {
    const asset = await prisma.asset.update({ where: { id: req.params.id }, data: req.body });
    res.json(asset);
  } catch (e) { next(e); }
});

router.delete('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    await prisma.asset.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (e) { next(e); }
});

export default router;
