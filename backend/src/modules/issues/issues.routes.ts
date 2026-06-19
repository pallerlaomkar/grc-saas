import { Router } from 'express';
import prisma from '../../utils/prisma';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.middleware';
import { canTransition, IssueState, TransitionPayload } from './issues.statemachine';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { state, rating, ownerId, overdue, page = '1', limit = '50' } = req.query as any;
    const where: any = {};
    if (state) where.state = state;
    if (rating) where.issueRating = rating;
    if (ownerId) where.ownerId = ownerId;
    if (overdue === 'true') {
      where.dueDate = { lt: new Date() };
      where.state = { not: 'CLOSED' };
    }
    const [items, total] = await Promise.all([
      prisma.issue.findMany({
        where,
        include: {
          owner: { select: { id: true, fullName: true, email: true } },
          linkedControl: { include: { clause: true } },
          linkedRisk: true,
          remediationTasks: true,
        },
        skip: (+page - 1) * +limit,
        take: +limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.issue.count({ where }),
    ]);
    res.json({ items, total, page: +page, limit: +limit });
  } catch (e) { next(e); }
});

router.get('/overdue', async (req, res, next) => {
  try {
    const items = await prisma.issue.findMany({
      where: { dueDate: { lt: new Date() }, state: { not: 'CLOSED' } },
      include: { owner: { select: { fullName: true } }, linkedControl: true, linkedRisk: true },
      orderBy: { dueDate: 'asc' },
    });
    res.json(items);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const issue = await prisma.issue.findUnique({
      where: { id: req.params.id },
      include: {
        owner: { select: { id: true, fullName: true, email: true } },
        linkedControl: { include: { clause: true } },
        linkedRisk: { include: { asset: true, threat: true } },
        remediationTasks: { orderBy: { targetDate: 'asc' } },
        exception: true,
      },
    });
    if (!issue) return res.status(404).json({ error: 'Issue not found' });
    res.json(issue);
  } catch (e) { next(e); }
});

router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const count = await prisma.issue.count();
    const issue = await prisma.issue.create({
      data: {
        issueCode: `ISS-${String(count + 1).padStart(3, '0')}`,
        title: req.body.title,
        description: req.body.description || '',
        sourceType: req.body.sourceType || 'MANUAL',
        linkedControlId: req.body.linkedControlId || null,
        linkedRiskId: req.body.linkedRiskId || null,
        issueRating: req.body.issueRating || 'MEDIUM',
        dueDate: computeDueDate(req.body.issueRating || 'MEDIUM'),
        ownerId: req.body.ownerId || req.user!.id,
      },
    });
    res.status(201).json(issue);
  } catch (e) { next(e); }
});

router.patch('/:id/transition', async (req: AuthRequest, res, next) => {
  try {
    const issue = await prisma.issue.findUnique({ where: { id: req.params.id } });
    if (!issue) return res.status(404).json({ error: 'Issue not found' });

    const payload: TransitionPayload = {
      toState: req.body.toState,
      rootCause: req.body.rootCause,
      responseDecision: req.body.responseDecision,
    };

    const check = canTransition(issue.state as IssueState, payload.toState, payload);
    if (!check.allowed) return res.status(400).json({ error: check.error, requiredFields: check.requiredFields });

    const updateData: any = { state: payload.toState };
    if (payload.toState === 'ANALYSE') updateData.analysedAt = new Date();
    if (payload.toState === 'RESPOND') {
      updateData.respondedAt = new Date();
      if (payload.rootCause) updateData.rootCause = payload.rootCause;
    }
    if (payload.toState === 'REVIEW') {
      updateData.reviewedAt = new Date();
      if (payload.responseDecision) updateData.responseDecision = payload.responseDecision;
      if (payload.responseDecision === 'ACCEPT') {
        updateData.responseDecision = 'ACCEPT';
      }
    }
    if (payload.toState === 'CLOSED') updateData.closedAt = new Date();

    const updated = await prisma.issue.update({ where: { id: req.params.id }, data: updateData });
    res.json(updated);
  } catch (e) { next(e); }
});

router.post('/:id/remediation-tasks', async (req: AuthRequest, res, next) => {
  try {
    const task = await prisma.remediationTask.create({
      data: {
        issueId: req.params.id,
        title: req.body.title,
        description: req.body.description || null,
        assignedToId: req.body.assignedToId || null,
        status: 'NOT_STARTED',
        startDate: req.body.startDate ? new Date(req.body.startDate) : null,
        targetDate: req.body.targetDate ? new Date(req.body.targetDate) : null,
        teamLabel: req.body.teamLabel || null,
      },
    });
    res.status(201).json(task);
  } catch (e) { next(e); }
});

router.post('/:id/exception', async (req: AuthRequest, res, next) => {
  try {
    const issue = await prisma.issue.findUnique({ where: { id: req.params.id } });
    if (!issue || issue.responseDecision !== 'ACCEPT') {
      return res.status(400).json({ error: 'Exception can only be created for ACCEPTED issues' });
    }
    const exception = await prisma.exceptionAcceptance.create({
      data: {
        issueId: req.params.id,
        acceptedById: req.user!.id,
        justification: req.body.justification,
        expiryDate: new Date(req.body.expiryDate),
      },
    });
    res.status(201).json(exception);
  } catch (e) { next(e); }
});

router.patch('/remediation-tasks/:id', async (req, res, next) => {
  try {
    const task = await prisma.remediationTask.update({ where: { id: req.params.id }, data: req.body });
    res.json(task);
  } catch (e) { next(e); }
});

router.patch('/exceptions/:id/close', requireRole('ADMIN', 'AUDITOR'), async (req, res, next) => {
  try {
    const exc = await prisma.exceptionAcceptance.update({
      where: { id: req.params.id },
      data: { status: 'CLOSED' },
    });
    res.json(exc);
  } catch (e) { next(e); }
});

function computeDueDate(rating: string): Date {
  const now = Date.now();
  const offsets: Record<string, number> = { CRITICAL: 7, HIGH: 14, MEDIUM: 30, LOW: 90 };
  return new Date(now + (offsets[rating] || 30) * 24 * 60 * 60 * 1000);
}

export default router;
