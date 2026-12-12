import { all, get } from '../db/connection.js';
import { DEPT_EXPECTED_CATEGORIES, ROLE_HOME_DEPT } from '../db/seed/skills.js';
import { extractSkillsFromText } from './extractor.rule.js';
import { EVAL_FIXTURE } from '../db/seed/evalFixture.js';
import { normalizeSkill, loadDictionary } from './normalizer.js';
import { analyzeGaps } from './gapAnalyzer.js';
import { aiStatus } from './extractor.ai.js';

/**
 * Dashboard + success-metric queries. Everything here is computed from the
 * database (or from a labelled fixture for extraction accuracy) — no numbers
 * are hard-coded.
 */

const AVAILABLE = new Set(['available_now', 'available_4_weeks', 'available_8_weeks']);

export function countHiddenTalents() {
  const rows = all(
    `SELECT e.id, e.department, s.category, es.source_type, es.proficiency, es.verified
       FROM employees e
       JOIN employee_skills es ON es.employee_id = e.id
       JOIN skills s ON s.id = es.skill_id
      WHERE e.is_active = 1`
  );
  const byEmp = new Map();
  for (const r of rows) {
    const expected = DEPT_EXPECTED_CATEGORIES[r.department] ?? [];
    const strongEvidence = r.source_type === 'project' || r.source_type === 'certificate' || r.verified;
    const isHidden = strongEvidence && r.proficiency >= 2 && r.category !== 'soft' && !expected.includes(r.category);
    if (!byEmp.has(r.id)) byEmp.set(r.id, { department: r.department, hidden: new Set(), evidence: 0 });
    if (isHidden) {
      byEmp.get(r.id).hidden.add(r.category);
      byEmp.get(r.id).evidence += 1;
    }
  }
  const list = [...byEmp.entries()]
    .filter(([, v]) => v.hidden.size > 0)
    .map(([id, v]) => ({ employee_id: id, department: v.department, hidden_categories: [...v.hidden], signals: v.evidence }));
  return list;
}

export function getDashboard() {
  const totalEmployees = get('SELECT COUNT(*) AS c FROM employees WHERE is_active = 1').c;
  const skillRecords = get('SELECT COUNT(*) AS c FROM employee_skills').c;
  const distinctSkills = get('SELECT COUNT(DISTINCT skill_id) AS c FROM employee_skills').c;
  const availableEmployees = get(
    `SELECT COUNT(*) AS c FROM employees WHERE is_active = 1 AND availability IN ('available_now','available_4_weeks','available_8_weeks')`
  ).c;
  const availableNow = get(`SELECT COUNT(*) AS c FROM employees WHERE is_active = 1 AND availability = 'available_now'`).c;
  const activeProjects = get(`SELECT COUNT(*) AS c FROM projects WHERE status IN ('open','in_progress')`).c;
  const totalProjects = get('SELECT COUNT(*) AS c FROM projects').c;
  const verifiedSkills = get('SELECT COUNT(*) AS c FROM employee_skills WHERE verified = 1').c;
  const selfReported = get(`SELECT COUNT(*) AS c FROM employee_skills WHERE source_type = 'self'`).c;

  const hidden = countHiddenTalents();

  const byCategory = all(
    `SELECT s.category, COUNT(*) AS count
       FROM employee_skills es JOIN skills s ON s.id = es.skill_id
      GROUP BY s.category ORDER BY count DESC`
  );
  const byDepartment = all(
    `SELECT department AS name, COUNT(*) AS count FROM employees WHERE is_active = 1
      GROUP BY department ORDER BY count DESC`
  );
  const byAvailability = all(
    `SELECT availability AS name, COUNT(*) AS count FROM employees WHERE is_active = 1 GROUP BY availability`
  );
  const topSkills = all(
    `SELECT s.canonical_name AS name, s.category, COUNT(*) AS count
       FROM employee_skills es JOIN skills s ON s.id = es.skill_id
      GROUP BY s.id ORDER BY count DESC, s.canonical_name LIMIT 10`
  );

  // Gap + fill-rate for the primary open project (read-only, no persistence)
  const primary = get(`SELECT * FROM projects WHERE status = 'open' ORDER BY id LIMIT 1`);
  let gaps = null;
  let staffing = null;
  if (primary) {
    const analysis = analyzeGaps(primary.id, { persist: false });
    gaps = analysis?.summary ?? null;
    staffing = analysis?.staffing ?? null;
  }

  // hidden talent feed (named, with a reason)
  const feed = all(
    `SELECT e.id, e.full_name, e.department, e.designation
       FROM employees e WHERE e.is_active = 1`
  )
    .filter((e) => hidden.some((h) => h.employee_id === e.id))
    .slice(0, 6)
    .map((e) => {
      const h = hidden.find((x) => x.employee_id === e.id);
      const top = get(
        `SELECT s.canonical_name, es.proficiency, es.source_type
           FROM employee_skills es JOIN skills s ON s.id = es.skill_id
          WHERE es.employee_id = ? AND s.category IN (${h.hidden_categories.map(() => '?').join(',') || "''"})
          ORDER BY es.proficiency DESC LIMIT 1`,
        e.id,
        ...h.hidden_categories
      );
      return { ...e, hidden_categories: h.hidden_categories, top_hidden_skill: top ?? null };
    });

  return {
    kpis: {
      total_employees: totalEmployees,
      total_skills: skillRecords,
      distinct_skills: distinctSkills,
      available_employees: availableEmployees,
      available_now: availableNow,
      active_projects: activeProjects,
      total_projects: totalProjects,
      hidden_talents: hidden.length,
      verified_skills: verifiedSkills,
      self_reported_skills: selfReported,
      skill_gaps: gaps ? gaps.train + gaps.move + gaps.hire : 0,
      internal_fill_rate: staffing?.internal_fill_rate ?? 0,
      external_fill_rate: staffing?.external_fill_rate ?? 0,
      internal_positions: staffing?.internal_positions ?? 0,
      external_positions: staffing?.hire_positions ?? 0,
      total_positions: staffing?.total_positions ?? 0,
      primary_project: primary ? { id: primary.id, name: primary.name } : null,
    },
    gap_summary: gaps,
    charts: { by_category: byCategory, by_department: byDepartment, by_availability: byAvailability, top_skills: topSkills },
    hidden_talent_feed: feed,
    ai: aiStatus(),
  };
}

/** Runs the rule extractor over the labelled fixture and returns P/R/F1. */
export function extractionAccuracy() {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  const perSample = [];
  for (const sample of EVAL_FIXTURE) {
    const found = new Set(extractSkillsFromText(sample.text).map((s) => s.canonical_name));
    const expected = new Set(sample.expected.map((k) => normalizeSkill(k).canonical_name ?? k));
    // expected keys are internal keys in some samples; resolve to names where possible
    const expectedNames = new Set(
      [...expected].map((n) => loadDictionary().skills.find((s) => s.canonical_name === n)?.canonical_name ?? n)
    );
    const foundArr = [...found];
    const expArr = [...expectedNames];
    const hit = foundArr.filter((f) => expArr.includes(f));
    tp += hit.length;
    fp += foundArr.length - hit.length;
    fn += expArr.length - hit.length;
    perSample.push({
      id: sample.id,
      found: foundArr,
      expected: expArr,
      precision: foundArr.length ? hit.length / foundArr.length : 0,
      recall: expArr.length ? hit.length / expArr.length : 0,
    });
  }
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return {
    samples: EVAL_FIXTURE.length,
    true_positives: tp,
    false_positives: fp,
    false_negatives: fn,
    precision: Math.round(precision * 1000) / 1000,
    recall: Math.round(recall * 1000) / 1000,
    f1: Math.round(f1 * 1000) / 1000,
    per_sample: perSample,
    method: `Rule engine evaluated on ${EVAL_FIXTURE.length} labelled synthetic CV snippets. Precision = correct / all extracted; Recall = correct / all expected. Real measurement, small sample.`,
  };
}

export function getMetrics() {
  const totalEmployees = get('SELECT COUNT(*) AS c FROM employees WHERE is_active = 1').c;
  const hidden = countHiddenTalents();
  const extraction = extractionAccuracy();

  const primary = get(`SELECT * FROM projects WHERE status = 'open' ORDER BY id LIMIT 1`);
  const analysis = primary ? analyzeGaps(primary.id, { persist: false }) : null;
  const staffing = analysis?.staffing;

  const latestMatches = all(
    `SELECT * FROM match_results WHERE project_id = ? AND rank <= 5 ORDER BY rank`,
    primary?.id ?? -1
  );

  const internalFill = staffing?.internal_fill_rate ?? 0;
  const hiddenRate = totalEmployees ? Math.round((hidden.length / totalEmployees) * 100) : 0;
  const avgTopScore = latestMatches.length
    ? Math.round((latestMatches.reduce((s, m) => s + m.score, 0) / latestMatches.length) * 10) / 10
    : 0;
  const evidenceBacked = latestMatches.filter((m) => JSON.parse(m.matched_skills || '[]').every((s) => s.source_type !== 'self')).length;

  return {
    extraction,
    fill: staffing ?? null,
    hidden: {
      count: hidden.length,
      rate_pct: hiddenRate,
      method: 'Employees holding at least one skill at Intermediate+ with project/certificate/manager evidence outside their department\'s expected skill categories, divided by active headcount.',
      examples: all('SELECT id, full_name, department, designation FROM employees WHERE is_active = 1')
        .filter((e) => hidden.some((h) => h.employee_id === e.id))
        .slice(0, 5),
    },
    match_quality: {
      avg_top5_score: avgTopScore,
      candidates_with_non_self_evidence: evidenceBacked,
      evaluated: latestMatches.length,
      method: 'Average overall match score of the top-5 ranked candidates for the primary open project, plus how many of them have at least one non-self-reported skill match.',
      note: latestMatches.length ? null : 'Open the project and run matching to populate this.',
    },
    simulation_labels: {
      extraction: 'MEASURED on a small labelled fixture (not production accuracy).',
      fill: 'COMPUTED from the current synthetic dataset.',
      hidden: 'COMPUTED from the current synthetic dataset.',
      match: 'COMPUTED from the latest matching run.',
    },
    data_notice: 'All employee data is synthetic. No real personal data is used. Matching never uses protected attributes — they do not exist in the database.',
    ai: aiStatus(),
  };
}

void ROLE_HOME_DEPT;
void AVAILABLE;
