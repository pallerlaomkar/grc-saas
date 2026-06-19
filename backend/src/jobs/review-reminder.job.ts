import prisma from '../utils/prisma';

export async function reviewReminder() {
  console.log('[Review Reminder] Checking for overdue risk reviews...');

  const overdueRisks = await prisma.risk.findMany({
    where: {
      nextReviewDate: { lt: new Date() },
      status: { not: 'CLOSED' },
    },
  });

  for (const risk of overdueRisks) {
    const existingIssue = await prisma.issue.findFirst({
      where: {
        linkedRiskId: risk.id,
        sourceType: 'RISK_REVIEW',
        state: { not: 'CLOSED' },
      },
    });

    if (existingIssue) continue;

    const count = await prisma.issue.count();
    await prisma.issue.create({
      data: {
        issueCode: `ISS-${String(count + 1).padStart(3, '0')}`,
        title: `Overdue risk review: ${risk.riskCode} - ${risk.title}`,
        description: `Risk review was due ${risk.nextReviewDate?.toISOString()}. No new assessment recorded.`,
        sourceType: 'RISK_REVIEW',
        linkedRiskId: risk.id,
        issueRating: risk.inherentLevel === 'CRITICAL' ? 'CRITICAL' : risk.inherentLevel === 'HIGH' ? 'HIGH' : 'MEDIUM',
        state: 'NEW',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      },
    });

  }

  console.log(`[Review Reminder] Created issues for ${overdueRisks.length} overdue risk reviews`);
}
