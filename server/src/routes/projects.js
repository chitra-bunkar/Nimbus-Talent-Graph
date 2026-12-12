import { Router } from 'express';
import { all, get, insert, run } from '../db/connection.js';
import { wrap, badRequest, notFound, requireFields, toInt } from '../lib/http.js';
import { matchProject, loadProject } from '../services/matcher.js';
import { analyzeGaps } from '../services/gapAnalyzer.js';
import { extractSkillsFromText } from '../services/extractor.rule.js';
import { extractSkills } from '../services/extractor.ai.js';

const router = Router();

const LEVEL_WEIGHT = { must: 1.0, nice: 0.35 };

function projectSummary(p) {
  const roles = all('SELECT * FROM project_roles WHERE project_id = ? ORDER BY id', p.id);
  const reqs = all(
    `SELECT r.*, s.canonical_name FROM project_requirements r JOIN skills s ON s.id = r.skill_id WHERE r.project_id = ? ORDER BY r.weight DESC`,
    p.id
  );
  const positions = roles.reduce((s, r) => s + r.headcount, 0);
  const approved = get(`SELECT COUNT(*) AS c FROM assignments WHERE project_id = ? AND status = 'approved'`, p.id).c;
  const proposed = get(`SELECT COUNT(*) AS c FROM assignments WHERE project_id = ? AND status = 'proposed'`, p.id).c;
  return {
    ...p,
    roles,
    requirements: reqs,
    positions,
    approved_assignments: approved,
    proposed_assignments: proposed,
  };
}

// ------------------------------------------------------------------- list
router.get(
  '/',
  wrap((req, res) => {
    const projects = all('SELECT * FROM projects ORDER BY (status = \'open\') DESC, id DESC');
    res.json({ total: projects.length, projects: projects.map(projectSummary) });
  })
);

// -------------------------------------------------- extract requirements
router.post(
  '/extract-requirements',
  wrap(async (req, res) => {
    const { description } = req.body ?? {};
    if (!description || String(description).trim().length < 20) throw badRequest('Please describe the project (at least 20 characters).');

    const rule = extractSkillsFromText(String(description), { defaultSource: 'project' });
    const merged = await extractSkills(String(description), rule);

    const requirements = merged.skills.map((s) => {
      const level = s.proficiency_hint ?? (s.category === 'domain' ? 2 : 2);
      return {
        skill_id: s.skill_id,
        canonical_name: s.canonical_name,
        category: s.category,
        required_level: level,
        priority: s.proficiency_hint && s.proficiency_hint >= 3 ? 'must' : 'must',
        weight: Math.round((LEVEL_WEIGHT.must * (s.category === 'domain' ? 0.9 : 1.0)) * 100) / 100,
        evidence_text: s.evidence_text,
        role_name: null,
        confidence: s.confidence,
      };
    });

    res.json({
      engine: merged.engine,
      engine_label: merged.engine === 'gemini' ? `AI-assisted (${merged.model}) + rule engine` : 'Rule-based extraction (no AI key configured)',
      count: requirements.length,
      requirements,
      note: 'Review and edit these before creating the project. Levels are hints, not decisions.',
    });
  })
);

// ----------------------------------------------------------------- create
router.post(
  '/',
  wrap((req, res) => {
    const b = req.body ?? {};
    requireFields(b, ['name']);
    const roles = Array.isArray(b.roles) ? b.roles : [];
    const requirements = Array.isArray(b.requirements) ? b.requirements : [];
    if (!requirements.length) throw badRequest('Add at least one required skill.');

    const id = insert('projects', {
      name: b.name,
      description: b.description || null,
      client: b.client || null,
      status: b.status || 'open',
      duration_weeks: toInt(b.duration_weeks, 12),
      start_date: b.start_date || null,
      created_by: b.created_by || 'HR Manager',
    });

    for (const r of roles) {
      if (!r.role_name) continue;
      insert('project_roles', {
        project_id: id,
        role_name: r.role_name,
        headcount: toInt(r.headcount, 1) || 1,
        description: r.description || null,
      });
    }

    for (const r of requirements) {
      const skillId = toInt(r.skill_id);
      if (!skillId || !get('SELECT id FROM skills WHERE id = ?', skillId)) throw badRequest(`Unknown skill id ${r.skill_id}`);
      const level = toInt(r.required_level, 2);
      if (!(level >= 1 && level <= 4)) throw badRequest('required_level must be 1-4');
      insert('project_requirements', {
        project_id: id,
        skill_id: skillId,
        required_level: level,
        weight: Number(r.weight) > 0 ? Number(r.weight) : 1,
        priority: r.priority === 'nice' ? 'nice' : 'must',
        role_name: r.role_name || null,
      });
    }

    res.status(201).json(projectSummary(get('SELECT * FROM projects WHERE id = ?', id)));
  })
);

// -------------------------------------------------------------------- get
router.get(
  '/:id',
  wrap((req, res) => {
    const p = get('SELECT * FROM projects WHERE id = ?', toInt(req.params.id));
    if (!p) throw notFound('Project not found');
    res.json(projectSummary(p));
  })
);

router.put(
  '/:id',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    const p = get('SELECT * FROM projects WHERE id = ?', id);
    if (!p) throw notFound('Project not found');
    const b = req.body ?? {};
    run(
      `UPDATE projects SET name = ?, description = ?, client = ?, status = ?, duration_weeks = ?, start_date = ? WHERE id = ?`,
      b.name ?? p.name,
      b.description ?? p.description,
      b.client ?? p.client,
      b.status ?? p.status,
      b.duration_weeks !== undefined ? toInt(b.duration_weeks, p.duration_weeks) : p.duration_weeks,
      b.start_date !== undefined ? b.start_date || null : p.start_date,
      id
    );
    res.json(projectSummary(get('SELECT * FROM projects WHERE id = ?', id)));
  })
);

router.delete(
  '/:id',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    if (!get('SELECT id FROM projects WHERE id = ?', id)) throw notFound('Project not found');
    run('DELETE FROM projects WHERE id = ?', id);
    res.json({ deleted: true, id });
  })
);

// ------------------------------------------------------------------ match
router.get(
  '/:id/match',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    if (!loadProject(id)) throw notFound('Project not found');
    const result = matchProject(id, { persist: true });
    if (!result) throw notFound('Project not found');
    if (result.empty === 'no-requirements') throw badRequest('This project has no requirements yet.');
    res.json(result);
  })
);

router.get(
  '/:id/match/latest',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    const runRow = get('SELECT * FROM match_runs WHERE project_id = ? ORDER BY id DESC LIMIT 1', id);
    if (!runRow) return res.json({ run: null, results: [] });
    const results = all('SELECT * FROM match_results WHERE run_id = ? ORDER BY rank', runRow.id);
    res.json({
      run: runRow,
      results: results.map((r) => ({
        ...r,
        matched_skills: JSON.parse(r.matched_skills || '[]'),
        missing_skills: JSON.parse(r.missing_skills || '[]'),
      })),
    });
  })
);

// ------------------------------------------------------------------- gaps
router.get(
  '/:id/gaps',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    if (!loadProject(id)) throw notFound('Project not found');
    // ensure a match run exists so staffing can use it
    if (!get('SELECT id FROM match_runs WHERE project_id = ? LIMIT 1', id)) matchProject(id, { persist: true });
    const analysis = analyzeGaps(id, { persist: true });
    res.json(analysis);
  })
);

// --------------------------------------------------------------- staffing
router.get(
  '/:id/staffing',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    if (!loadProject(id)) throw notFound('Project not found');
    if (!get('SELECT id FROM match_runs WHERE project_id = ? LIMIT 1', id)) matchProject(id, { persist: true });
    const analysis = analyzeGaps(id, { persist: true });
    const assignments = all(
      `SELECT a.*, e.full_name, e.designation, e.department, e.availability
         FROM assignments a JOIN employees e ON e.id = a.employee_id
        WHERE a.project_id = ? ORDER BY a.id`,
      id
    );
    res.json({ ...analysis.staffing, assignments, project_roles: all('SELECT * FROM project_roles WHERE project_id = ?', id) });
  })
);

export default router;
