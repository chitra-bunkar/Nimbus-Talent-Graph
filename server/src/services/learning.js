import { all, get } from '../db/connection.js';
import { DEPT_EXPECTED_CATEGORIES } from '../db/seed/skills.js';

/**
 * Personalised learning recommendations.
 *
 * Signals, in order of strength:
 *   1. a skill an open project needs and the employee does not have
 *   2. a skill they have but below the level a project needs
 *   3. a skill that is only self-reported where a project needs proof
 *   4. a hidden/transferable skill with project evidence but no certificate
 * Expressing interest in a project boosts its skills by 25%.
 * Everything is derived from the database; no model call is involved.
 */

const LEVEL_NAMES = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced', 4: 'Expert' };
export const levelName = (l) => LEVEL_NAMES[l] ?? 'Not yet';

const REASON_LABELS = {
  missing_skill: 'Missing for a live project',
  below_level: 'Below the level a project needs',
  needs_verification: 'Needs evidence, not just self-report',
  hidden_stretch: 'Proven in projects, no certification yet',
};

export function recommendLearning(employeeId) {
  const employee = get('SELECT * FROM employees WHERE id = ?', employeeId);
  if (!employee) return null;

  const skills = all(
    `SELECT es.*, s.canonical_name, s.category
       FROM employee_skills es JOIN skills s ON s.id = es.skill_id
      WHERE es.employee_id = ?`,
    employeeId
  );
  const bySkill = new Map();
  for (const s of skills) {
    const prev = bySkill.get(s.skill_id);
    if (!prev || s.proficiency > prev.proficiency || (s.verified && !prev.verified && s.proficiency >= prev.proficiency)) {
      bySkill.set(s.skill_id, s);
    }
  }

  const interests = new Map(all('SELECT * FROM interests WHERE employee_id = ?', employeeId).map((i) => [i.project_id, i]));
  const requirements = all(
    `SELECT r.*, s.canonical_name, s.category, p.name AS project_name
       FROM project_requirements r
       JOIN skills s ON s.id = r.skill_id
       JOIN projects p ON p.id = r.project_id
      WHERE p.status IN ('open','in_progress')`
  );

  const targets = new Map();
  const add = (req, reason, factor) => {
    const t =
      targets.get(req.skill_id) ??
      { skill_id: req.skill_id, skill: req.canonical_name, category: req.category, reasons: new Set(), projects: new Set(), required_level: 0, priority: 0 };
    t.required_level = Math.max(t.required_level, req.required_level);
    t.priority += req.weight * factor * (interests.has(req.project_id) ? 1.25 : 1);
    t.reasons.add(reason);
    t.projects.add(req.project_name);
    targets.set(req.skill_id, t);
  };

  for (const req of requirements) {
    const row = bySkill.get(req.skill_id);
    if (!row) add(req, 'missing_skill', 1.0);
    else if (row.proficiency < req.required_level) add(req, 'below_level', 0.8);
    else if (row.source_type === 'self') add(req, 'needs_verification', 0.35);
  }

  // hidden stretch: evidenced project skill with no certificate in the same category
  const expected = DEPT_EXPECTED_CATEGORIES[employee.department] ?? [];
  for (const s of bySkill.values()) {
    if (!expected.includes(s.category) && s.category !== 'soft' && s.source_type === 'project' && s.proficiency >= 2) {
      const req = requirements.find((r) => r.skill_id === s.skill_id);
      if (req) {
        const t = targets.get(s.skill_id);
        if (t) t.reasons.add('hidden_stretch');
        else {
          targets.set(s.skill_id, {
            skill_id: s.skill_id,
            skill: s.canonical_name,
            category: s.category,
            reasons: new Set(['hidden_stretch']),
            projects: new Set(req ? [req.project_name] : []),
            required_level: req?.required_level ?? s.proficiency,
            priority: 0.5,
          });
        }
      }
    }
  }

  const resources = all(
    `SELECT lr.*, s.canonical_name AS skill_name FROM learning_resources lr LEFT JOIN skills s ON s.id = lr.skill_id`
  );
  const enrollments = all('SELECT * FROM learning_enrollments WHERE employee_id = ?', employeeId);
  const enrolledByResource = new Map(enrollments.map((e) => [e.resource_id, e]));

  const recommendations = [...targets.values()]
    .map((t) => {
      const current = bySkill.get(t.skill_id)?.proficiency ?? 0;
      const idealLevel = Math.min(4, Math.max(current + 1, t.required_level || 1));
      const list = resources
        .filter((r) => r.skill_id === t.skill_id)
        .map((r) => ({ ...r, enrollment: enrolledByResource.get(r.id) ?? null }))
        .sort((a, b) => Math.abs((a.level ?? 1) - idealLevel) - Math.abs((b.level ?? 1) - idealLevel));
      const reasons = [...t.reasons].map((k) => ({ key: k, label: REASON_LABELS[k] ?? k }));
      return {
        skill_id: t.skill_id,
        skill: t.skill,
        category: t.category,
        priority: Math.round(t.priority * 100) / 100,
        reasons,
        reason_label: reasons[0]?.label ?? '',
        projects: [...t.projects],
        current_level: current,
        current_level_name: levelName(current),
        target_level: idealLevel,
        target_level_name: levelName(idealLevel),
        hours_total: list.reduce((s, r) => s + (r.hours ?? 0), 0),
        resources: list,
      };
    })
    .sort((a, b) => b.priority - a.priority || a.skill.localeCompare(b.skill))
    .slice(0, 14);

  const enrolled = enrollments.map((e) => {
    const r = resources.find((x) => x.id === e.resource_id);
    return { ...e, title: r?.title, provider: r?.provider, url: r?.url, hours: r?.hours, skill_name: r?.skill_name };
  });

  return {
    employee,
    recommendations,
    enrolled,
    summary: {
      open_paths: recommendations.length,
      in_progress: enrolled.filter((e) => e.status === 'in_progress').length,
      completed: enrolled.filter((e) => e.status === 'completed').length,
      total_hours: recommendations.reduce((s, r) => s + r.hours_total, 0),
      interest_projects: interests.size,
    },
  };
}

export function catalog({ skillId, q } = {}) {
  const where = [];
  const params = [];
  if (skillId) {
    where.push('lr.skill_id = ?');
    params.push(Number(skillId));
  }
  if (q) {
    where.push('(lr.title LIKE ? OR lr.provider LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  return all(
    `SELECT lr.*, s.canonical_name AS skill_name
       FROM learning_resources lr LEFT JOIN skills s ON s.id = lr.skill_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY s.canonical_name, lr.level`,
    ...params
  );
}
