import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { errorHandler } from './middleware/error.middleware';

import authRoutes from './modules/auth/auth.routes';
import assetRoutes from './modules/assets/assets.routes';
import riskRoutes from './modules/risk/risk.routes';
import controlRoutes from './modules/controls/controls.routes';
import issueRoutes from './modules/issues/issues.routes';
import complianceRoutes from './modules/compliance/compliance.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import reportRoutes from './modules/reports/reports.routes';
import mappingRoutes from './modules/mapping-engine/mapping.routes';

const app = express();

app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/risks', riskRoutes);
app.use('/api/controls', controlRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/frameworks', complianceRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/mapping', mappingRoutes);

app.use(errorHandler);

export default app;
