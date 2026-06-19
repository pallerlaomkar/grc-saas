import cron from 'node-cron';
import app from './app';
import { env } from './config/env';
import { nvdSync } from './jobs/nvd-sync.job';
import { reviewReminder } from './jobs/review-reminder.job';

cron.schedule('0 2 * * *', () => { nvdSync().catch(console.error); });
cron.schedule('0 3 * * *', () => { reviewReminder().catch(console.error); });

const server = app.listen(env.PORT, () => {
  console.log(`Backend running on http://localhost:${env.PORT}`);
});

process.on('SIGTERM', () => server.close());
