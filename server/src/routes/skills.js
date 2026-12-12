import { Router } from 'express';
import { all, get } from '../db/connection.js';
import { wrap } from '../lib/http.js';
import { normalizeSkill, allowedSkills } from '../services/normalizer.js';
import { DEPARTMENTS, CATEGORY_LABELS } from '../db/seed/skills.js';

const router = Router();

router.get(
  '/',
  wrap((req, res) => {
    const { q, category } = req.query;
    const where = [];
    const params = [];
    if (q) {
      where.push('(s.canonical_name LIKE ? OR EXISTS (SELECT 1 FROM skill_aliases a WHERE a.skill_id = s.id AND a.alias LIKE ?))');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (category && category !== 'all') {
      where.push('s.category = ?');
      params.push(category);
    }
    const skills = all(
      `SELECT s.*,
              (SELECT COUNT(*) FROM employee_skills es WHERE es.skill_id = s.id) AS holder_count,
              (SELECT COUNT(*) FROM employee_skills es WHERE es.skill_id = s.id AND es.verified = 1) AS verified_count
         FROM skills s ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
        ORDER BY holder_count DESC, s.canonical_name`,
      ...params
    );
    res.json({ total: skills.length, skills, categories: CATEGORY_LABELS });
  })
);

router.get('/aliases', wrap((req, res) => {
  const aliases = all(`SELECT a.alias, s.canonical_name FROM skill_aliases a JOIN skills s ON s.id = a.skill_id ORDER BY s.canonical_name, a.alias`);
  const grouped = new Map();
  for (const a of aliases) {
    if (!grouped.has(a.canonical_name)) grouped.set(a.canonical_name, []);
    grouped.get(a.canonical_name).push(a.alias);
  }
  res.json({ groups: [...grouped.entries()].map(([canonical, list]) => ({ canonical, aliases: list })) });
}));

router.post(
  '/normalize',
  wrap((req, res) => {
    const input = req.body?.text;
    if (!input) return res.status(400).json({ error: 'text is required' });
    // accept "ReactJS, python programming, SQL Database" or an array
    const items = Array.isArray(input) ? input : String(input).split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
    res.json({ results: items.map((item) => ({ input: item, ...normalizeSkill(item) })) });
  })
);

router.get('/allowlist', wrap((req, res) => res.json({ skills: allowedSkills() })));

export default router;
void DEPARTMENTS;
void get;
