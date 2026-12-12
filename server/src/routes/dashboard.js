import { Router } from 'express';
import { wrap } from '../lib/http.js';
import { getDashboard } from '../services/metrics.js';

const router = Router();

router.get('/', wrap((req, res) => res.json(getDashboard())));

export default router;
