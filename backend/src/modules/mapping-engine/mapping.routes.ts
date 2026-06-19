import { Router } from 'express';
import { authenticate, AuthRequest } from '../../middleware/auth.middleware';
import { suggestControlsForRisk } from '../mapping-engine/mapping.engine';

const router = Router();
router.use(authenticate);

router.post('/suggest-controls', async (req: AuthRequest, res, next) => {
  try {
    const { threatId, assetId } = req.body;
    if (!threatId) return res.status(400).json({ error: 'threatId required' });
    const suggestions = await suggestControlsForRisk(threatId, assetId);
    res.json(suggestions);
  } catch (e) { next(e); }
});

export default router;
