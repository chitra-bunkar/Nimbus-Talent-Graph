import { Router } from 'express';
import { wrap } from '../lib/http.js';
import { workforceAnalytics } from '../services/analytics.js';

const router = Router();

router.get('/workforce', wrap((req, res) => res.json(workforceAnalytics())));

export default router;
