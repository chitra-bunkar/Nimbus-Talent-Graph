import { all, get } from '../db/connection.js';
import { DEPT_EXPECTED_CATEGORIES } from '../db/seed/skills.js';
import { evidenceScore } from './matcher.js';

/**
 * Employee skill intelligence: a compact, evidence-aware profile summary
 * used by the Intelligence tab and the portal.
 */

const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

export function skillIntelligence(employeeId) {
  const employee = get('SELECT * FROM employees WHERE id = ?', employeeId);
  if (!employee) return null;

  const skills = all(
    `SELECT es.*, s.canonical_name, s.category
       FROM employee_skills es JOIN skills s ON s.id = es.skill_id
      WHERE es.employee_id = ? ORDER BY es.proficiency DESC`,
    employeeId
  );

  const byCategory = new Map();
  const sources = {};
  let evidenceSum = 0;
  for (const s of skills) {
    const c = byCategory.get(s.category) ?? { category: s.category, count: 0, levelSum: 0, verified: 0 };
    c.count += 1;
    c.levelSum += s.proficiency;
    if (s.verified) c.verified += 1;
    byCategory.set(s.category, c);
    sources[s.source_type] = (sources[s.source_type] ?? 0) + 1;
    evidenceSum += evidenceScore(s.source_type, s.verified);
  }

  const categories = [...byCategory.values()]
    .map((c) => ({ category: c.category, count: c.count, verified: c.verified, avg_level: round(c.levelSum / c.count) }))
    .sort((a, b) => b.avg_level - a.avg_level || b.count - a.count);

  const expected = DEPT_EXPECTED_CATEGORIES[employee.department] ?? [];
  const hidden = [...new Set(skills.filter((s) => s.category !== 'soft' && !expected.includes(s.category) && (s.source_type === 'project' || s.source_type === 'certificate' || s.verified) && s.proficiency >= 2).map((s) => s.category))];

  const ranked = [...skills].sort(
    (a, b) => b.proficiency * 0.6 + evidenceScore(b.source_type, b.verified) * 0.4 - (a.proficiency * 0.6 + evidenceScore(a.source_type, a.verified) * 0.4)
  );
  const strongest = ranked.slice(0, 4).map((s) => ({ skill: s.canonical_name, level: s.proficiency, source_type: s.source_type, verified: Boolean(s.verified) }));
  const growth = skills
    .filter((s) => s.proficiency <= 2 || s.source_type === 'self')
    .sort((a, b) => a.proficiency - b.proficiency)
    .slice(0, 5)
    .map((s) => ({ skill: s.canonical_name, level: s.proficiency, source_type: s.source_type, verified: Boolean(s.verified) }));

  // how well the current skills cover live project demand
  const requirements = all(
    `SELECT r.*, p.name AS project_name FROM project_requirements r JOIN projects p ON p.id = r.project_id WHERE p.status IN ('open','in_progress')`
  );
  const held = new Set(skills.map((s) => s.skill_id));
  const demandSkills = new Map();
  for (const r of requirements) {
    const d = demandSkills.get(r.skill_id) ?? { required: 0, covered: 0 };
    d.required += 1;
    if (held.has(r.skill_id)) d.covered += 1;
    demandSkills.set(r.skill_id, d);
  }
  const demandCovered = [...demandSkills.values()].reduce((s, d) => s + d.covered, 0);
  const demandTotal = [...demandSkills.values()].reduce((s, d) => s + d.required, 0);

  return {
    employee,
    totals: {
      skills: skills.length,
      verified: skills.filter((s) => s.verified).length,
      self_reported: skills.filter((s) => s.source_type === 'self').length,
      categories: categories.length,
      avg_evidence: skills.length ? round(evidenceSum / skills.length) : 0,
      demand_coverage: demandTotal ? Math.round((demandCovered / demandTotal) * 100) : 0,
    },
    sources,
    categories,
    radar: categories.slice(0, 8).map((c) => ({ axis: c.category, value: Math.round(c.avg_level * 25) })),
    hidden_categories: hidden,
    is_hidden_talent: hidden.length > 0,
    strongest,
    growth_areas: growth,
  };
}
