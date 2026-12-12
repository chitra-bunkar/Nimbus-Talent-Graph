import { Router } from 'express';
import { wrap } from '../lib/http.js';
import { getMetrics } from '../services/metrics.js';

const router = Router();

router.get('/', wrap((req, res) => res.json(getMetrics())));

export default router;
