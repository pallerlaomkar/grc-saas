import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/risk-treatment-plan/export', async (_req, res, next) => {
  try {
    const { default: prisma } = await import('../../utils/prisma');
    const risks = await prisma.risk.findMany({
      include: {
        asset: true,
        threat: true,
        treatmentActions: true,
        riskOwner: { select: { fullName: true } },
        controlLinks: { include: { control: true } },
      },
      orderBy: { riskCode: 'asc' },
    });
    res.json(risks);
  } catch (e) { next(e); }
});

export default router;
