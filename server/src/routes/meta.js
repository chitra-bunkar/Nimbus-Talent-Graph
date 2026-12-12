import { Router } from 'express';
import { all } from '../db/connection.js';
import { wrap } from '../lib/http.js';
import { DEPARTMENTS, CATEGORY_LABELS } from '../db/seed/skills.js';

const router = Router();

router.get(
  '/',
  wrap((req, res) => {
    const availability = [
      { value: 'available_now', label: 'Available now' },
      { value: 'available_4_weeks', label: 'Available in 4 weeks' },
      { value: 'available_8_weeks', label: 'Available in 8 weeks' },
      { value: 'fully_allocated', label: 'Fully allocated' },
    ];
    const sources = [
      { value: 'certificate', label: 'Certificate (verified)' },
      { value: 'manager', label: 'Manager review (verified)' },
      { value: 'project', label: 'Previous project' },
      { value: 'cv', label: 'CV / extracted' },
      { value: 'self', label: 'Self-reported' },
    ];
    const skills = all('SELECT id, canonical_name, category FROM skills ORDER BY canonical_name');
    res.json({ departments: DEPARTMENTS.map((d) => d.name), availability, sources, categories: CATEGORY_LABELS, skills });
  })
);

export default router;
