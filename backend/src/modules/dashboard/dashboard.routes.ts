import { Router } from 'express';
import prisma from '../../utils/prisma';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/summary', async (_req, res, next) => {
  try {
    const [openRisks, criticalRisks, openIssues, soaSummary] = await Promise.all([
      prisma.risk.count({ where: { status: { not: 'CLOSED' } } }),
      prisma.risk.count({ where: { inherentLevel: 'CRITICAL', status: { not: 'CLOSED' } } }),
      prisma.issue.count({ where: { state: { not: 'CLOSED' } } }),
      getSoaSummary(),
    ]);

    const riskHeatMap = await prisma.risk.groupBy({
      by: ['likelihood', 'impact'],
      where: { status: { not: 'CLOSED' } },
      _count: true,
    });

    const overdueIssues = await prisma.issue.count({
      where: { dueDate: { lt: new Date() }, state: { not: 'CLOSED' } },
    });

    const recentActivity = await prisma.riskAssessment.findMany({
      take: 15,
      orderBy: { assessedAt: 'desc' },
      include: { assessedBy: { select: { fullName: true } }, risk: { select: { riskCode: true, title: true } } },
    });

    res.json({
      openRisks,
      criticalRisks,
      openIssues,
      controlsImplementedPct: soaSummary.totalImplementedPct,
      riskHeatMap,
      overdueIssues,
      recentActivity: recentActivity.map(r => ({
        type: 'RiskAssessment',
        description: `${r.assessedBy.fullName} reassessed ${r.risk.riskCode} (score: ${r.score})`,
        timestamp: r.assessedAt,
      })),
    });
  } catch (e) { next(e); }
});

async function getSoaSummary() {
  const themes = await prisma.annexAClause.groupBy({ by: ['theme'], _count: true });
  let totalApplicable = 0;
  let totalImplemented = 0;

  for (const t of themes) {
    const applicable = await prisma.control.count({
      where: { clause: { theme: t.theme }, applicability: 'APPLICABLE' },
    });
    const implemented = await prisma.control.count({
      where: { clause: { theme: t.theme }, implementationStatus: 'IMPLEMENTED' },
    });
    totalApplicable += applicable;
    totalImplemented += implemented;
  }

  return {
    totalImplementedPct: totalApplicable > 0 ? Math.round((totalImplemented / totalApplicable) * 100) : 0,
  };
}

export default router;
