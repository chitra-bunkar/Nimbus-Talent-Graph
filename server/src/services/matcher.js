import { all, get, insert, run } from '../db/connection.js';
import { DEPT_EXPECTED_CATEGORIES, ROLE_HOME_DEPT } from '../db/seed/skills.js';
import { buildRationale, buildHiddenReason } from './rationale.js';

/**
 * Intelligent employee matching.
 *
 * score = 100 × ( 0.40·coverage
 *               + 0.25·proficiency_fit
 *               + 0.20·evidence_quality
 *               + 0.10·availability
 *               + 0.05·domain_fit )
 *
 * Nothing about a person's job title, gender, age or any protected attribute
 * enters the score. The title is only used AFTER ranking, to explain why a
 * result is surprising ("hidden talent").
 *
 * The hidden-talent flag adds NO points. A person earns their rank on skills,
 * evidence and availability; the badge only explains why it is unexpected.
 */

export const WEIGHTS = Object.freeze({
  coverage: 0.4,
  proficiency: 0.25,
  evidence: 0.2,
  availability: 0.1,
  domain: 0.05,
});

export const ALGORITHM_VERSION = '1.0.0';

const AVAILABILITY_SCORE = {
  available_now: 1.0,
  available_4_weeks: 0.7,
  available_8_weeks: 0.4,
  fully_allocated: 0.0,
};

export const AVAILABILITY_LABELS = {
  available_now: 'Available now',
  available_4_weeks: 'Available in 4 weeks',
  available_8_weeks: 'Available in 8 weeks',
  fully_allocated: 'Fully allocated',
};

const EVIDENCE_SCORE = {
  certificate: 1.0,
  manager: 1.0,
  project: 0.85,
  cv: 0.6,
  self: 0.45,
};

export function evidenceScore(source, verified) {
  const base = EVIDENCE_SCORE[source] ?? 0.45;
  return verified ? Math.max(base, 0.95) : base;
}

/** Broad job families used only for the small domain-fit component. */
const FAMILY = {
  'Data & Analytics': 'tech',
  Engineering: 'tech',
  'Digital Products': 'tech',
  Finance: 'business',
  Merchandising: 'business',
  'Supply Chain': 'business',
  'Store Operations': 'business',
  Marketing: 'business',
  'HR & People': 'people',
  'Customer Care': 'people',
};

export function domainFit(employeeDept, roleName) {
  const home = ROLE_HOME_DEPT[roleName];
  if (!home) return 0.5;
  if (home === employeeDept) return 1.0;
  if (FAMILY[home] && FAMILY[home] === FAMILY[employeeDept]) return 0.5;
  return 0.0;
}

const round = (n, d = 4) => Math.round(n * 10 ** d) / 10 ** d;

/** Human-readable band for a compatibility score (UI only, not a score input). */
export function compatibilityBand(score) {
  if (score >= 85) return { label: 'Excellent', tone: 'emerald' };
  if (score >= 75) return { label: 'Strong', tone: 'sky' };
  if (score >= 65) return { label: 'Good', tone: 'indigo' };
  if (score >= 55) return { label: 'Stretch', tone: 'amber' };
  return { label: 'Low', tone: 'rose' };
}

export function loadProject(projectId) {
  const project = get('SELECT * FROM projects WHERE id = ?', projectId);
  if (!project) return null;
  const requirements = all(
    `SELECT r.*, s.canonical_name, s.category
       FROM project_requirements r JOIN skills s ON s.id = r.skill_id
      WHERE r.project_id = ? ORDER BY r.weight DESC, s.canonical_name`,
    projectId
  );
  const roles = all('SELECT * FROM project_roles WHERE project_id = ? ORDER BY id', projectId);
  return { project, requirements, roles };
}

/** Employees with their best skill row per skill, loaded once. */
export function loadEmployeesWithSkills() {
  const employees = all('SELECT * FROM employees WHERE is_active = 1');
  const skillRows = all(
    `SELECT es.*, s.canonical_name, s.category
       FROM employee_skills es JOIN skills s ON s.id = es.skill_id`
  );
  const byEmployee = new Map();
  for (const row of skillRows) {
    if (!byEmployee.has(row.employee_id)) byEmployee.set(row.employee_id, new Map());
    const map = byEmployee.get(row.employee_id);
    const existing = map.get(row.skill_id);
    // keep the strongest row per skill
    if (!existing || evidenceScore(row.source_type, row.verified) > evidenceScore(existing.source_type, existing.verified)) {
      map.set(row.skill_id, row);
    }
  }
  return employees.map((e) => ({ ...e, skills: byEmployee.get(e.id) ?? new Map() }));
}

/** Pure scoring function — easy to unit test. */
export function scoreEmployee(employee, requirements, roles) {
  const totalWeight = requirements.reduce((sum, r) => sum + r.weight, 0) || 1;

  let coverageNum = 0;
  let profNum = 0;
  let profDen = 0;
  let evidenceNum = 0;
  let evidenceDen = 0;

  const matched = [];
  const missing = [];

  for (const req of requirements) {
    const row = employee.skills.get(req.skill_id);
    const present = Boolean(row);
    if (present) coverageNum += req.weight;

    if (present) {
      const fit = Math.min(1, row.proficiency / req.required_level);
      profNum += req.weight * fit;
      profDen += req.weight;

      const ev = evidenceScore(row.source_type, row.verified);
      evidenceNum += req.weight * ev;
      evidenceDen += req.weight;

      matched.push({
        skill_id: req.skill_id,
        skill: req.canonical_name,
        category: req.category,
        required_level: req.required_level,
        employee_level: row.proficiency,
        source_type: row.source_type,
        verified: Boolean(row.verified),
        evidence: row.evidence_text,
        evidence_score: round(ev, 2),
        priority: req.priority,
        role_name: req.role_name,
        meets_level: row.proficiency >= req.required_level,
      });
    } else {
      missing.push({
        skill_id: req.skill_id,
        skill: req.canonical_name,
        required_level: req.required_level,
        priority: req.priority,
        role_name: req.role_name,
      });
    }
  }

  const overallCoverage = coverageNum / totalWeight;
  const proficiency_fit = profDen ? profNum / profDen : 0;
  const evidence_quality = evidenceDen ? evidenceNum / evidenceDen : 0;
  const availability = AVAILABILITY_SCORE[employee.availability] ?? 0;

  // ---- best role: requirements of that role covered, then level fit
  let bestRole = null;
  let bestRoleScore = -1;
  let bestRoleCoverage = 0;
  for (const role of roles) {
    const roleReqs = requirements.filter((r) => r.role_name === role.role_name);
    if (!roleReqs.length) continue;
    const w = roleReqs.reduce((s, r) => s + r.weight, 0) || 1;
    const cov = roleReqs.reduce((s, r) => s + (employee.skills.has(r.skill_id) ? r.weight : 0), 0) / w;
    const lvl = roleReqs.reduce((s, r) => {
      const row = employee.skills.get(r.skill_id);
      return s + r.weight * (row ? Math.min(1, row.proficiency / r.required_level) : 0);
    }, 0) / w;
    const score = cov * 0.7 + lvl * 0.3;
    if (score > bestRoleScore) {
      bestRoleScore = score;
      bestRole = role.role_name;
      bestRoleCoverage = cov;
    }
  }
  if (!bestRole && requirements.length) bestRole = requirements[0].role_name;

  // A project needs several roles, so a person is judged mostly against the
  // role they'd fill, with a smaller contribution from the whole project.
  const coverage = bestRole ? 0.75 * bestRoleCoverage + 0.25 * overallCoverage : overallCoverage;

  const domain = domainFit(employee.department, bestRole);

  const score =
    100 *
    (WEIGHTS.coverage * coverage +
      WEIGHTS.proficiency * proficiency_fit +
      WEIGHTS.evidence * evidence_quality +
      WEIGHTS.availability * availability +
      WEIGHTS.domain * domain);

  // ---- hidden talent: a must-have skill, strongly evidenced, outside the
  // department's expected playbook. Soft skills are never "hidden talent".
  const expected = DEPT_EXPECTED_CATEGORIES[employee.department] ?? [];
  const hiddenSkills = matched.filter(
    (m) =>
      m.priority === 'must' &&
      m.required_level >= 3 &&
      m.category !== 'soft' &&
      (m.source_type === 'project' || m.source_type === 'certificate' || m.verified) &&
      m.employee_level >= 2 &&
      !expected.includes(m.category)
  );
  const isHidden = hiddenSkills.length > 0;
  const hiddenReason = isHidden ? buildHiddenReason(employee, hiddenSkills, expected) : null;

  // ---- de-duplicate for display (a skill can be required by two roles)
  const dedupe = (rows, keep) => {
    const map = new Map();
    for (const r of rows) {
      const prev = map.get(r.skill_id);
      if (!prev || keep(r, prev)) map.set(r.skill_id, r);
    }
    return [...map.values()];
  };
  const matchedDisplay = dedupe(matched, (a, b) => a.required_level > b.required_level || a.evidence_score > b.evidence_score);
  const missingDisplay = dedupe(missing, (a, b) => a.required_level > b.required_level);


  const breakdown = {
    coverage: round(coverage),
    proficiency_fit: round(proficiency_fit),
    evidence_quality: round(evidence_quality),
    availability_score: round(availability),
    domain_fit: round(domain),
  };

  return {
    employee,
    score: round(score, 2),
    rank: 0,
    compatibility: compatibilityBand(score),
    ...breakdown,
    best_role: bestRole,
    role_coverage: round(bestRoleCoverage),
    role_score: round(Math.max(0, bestRoleScore) * 100, 1),
    matched_skills: matchedDisplay,
    missing_skills: missingDisplay,
    is_hidden_talent: isHidden ? 1 : 0,
    hidden_reason: hiddenReason,
    hidden_skills: hiddenSkills.map((h) => h.skill),
  };
}

/**
 * Run matching for a project, persist the run + results.
 * @returns {{run_id:number, engine:string, results:object[]}}
 */
export function matchProject(projectId, { engine = 'rules', persist = true } = {}) {
  const loaded = loadProject(projectId);
  if (!loaded) return null;
  const { project, requirements, roles } = loaded;
  if (!requirements.length) return { run_id: null, engine, results: [], empty: 'no-requirements' };

  const employees = loadEmployeesWithSkills();
  const scored = employees
    .map((e) => {
      const r = scoreEmployee(e, requirements, roles);
      r.rationale = buildRationale(r, project, requirements);
      r.matched_skills = r.matched_skills;
      return r;
    })
    .sort((a, b) => b.score - a.score || a.employee.full_name.localeCompare(b.employee.full_name));

  scored.forEach((r, i) => {
    r.rank = i + 1;
  });

  const recommended = scored.filter((r) => r.coverage >= 0.55);
  const lowFit = scored.filter((r) => r.coverage < 0.55);

  let runId = null;
  if (persist) {
    runId = insert('match_runs', { project_id: projectId, algorithm_version: ALGORITHM_VERSION, engine });
    for (const r of scored) {
      insert('match_results', {
        run_id: runId,
        project_id: projectId,
        employee_id: r.employee.id,
        score: r.score,
        rank: r.rank,
        coverage: r.coverage,
        proficiency_fit: r.proficiency_fit,
        evidence_quality: r.evidence_quality,
        availability_score: r.availability_score,
        domain_fit: r.domain_fit,
        best_role: r.best_role,
        role_score: r.role_score,
        matched_skills: JSON.stringify(r.matched_skills),
        missing_skills: JSON.stringify(r.missing_skills),
        is_hidden_talent: r.is_hidden_talent,
        hidden_reason: r.hidden_reason,
        rationale: r.rationale,
      });
    }
  }

  // strip the bulky skill map from API output
  const clean = (r) => {
    const { skills, ...rest } = r.employee;
    void skills;
    return { ...r, employee: rest };
  };

  return {
    run_id: runId,
    engine,
    algorithm_version: ALGORITHM_VERSION,
    weights: WEIGHTS,
    project,
    requirements,
    roles,
    total_candidates: scored.length,
    recommended: recommended.map(clean),
    low_fit: lowFit.map(clean),
    hidden_talent_count: scored.filter((r) => r.is_hidden_talent).length,
  };
}

/** Latest persisted run for a project (used by the gap analyser). */
export function latestRun(projectId) {
  return get('SELECT * FROM match_runs WHERE project_id = ? ORDER BY id DESC LIMIT 1', projectId);
}

export function latestResults(projectId) {
  const run_ = latestRun(projectId);
  if (!run_) return [];
  return all('SELECT * FROM match_results WHERE run_id = ? ORDER BY rank', run_.id);
}

export function recordExtraction({ employeeId = null, sourceType = 'text', rawText, engine, model, parsed }) {
  return insert('extraction_log', {
    employee_id: employeeId,
    source_type: sourceType,
    raw_text: rawText.slice(0, 20000),
    engine,
    model: model ?? null,
    parsed_json: JSON.stringify(parsed),
  });
}

void run;
