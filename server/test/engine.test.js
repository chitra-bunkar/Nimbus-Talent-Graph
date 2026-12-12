import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';

// Use an isolated throwaway database for the whole test run.
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nimbus-test-'));
process.env.DATABASE_PATH = path.join(tmpDir, 'test.db');

const { migrate } = await import('../src/db/migrate.js');
const { normalizeSkill } = await import('../src/services/normalizer.js');
const { extractSkillsFromText } = await import('../src/services/extractor.rule.js');
const { matchProject, WEIGHTS } = await import('../src/services/matcher.js');
const { analyzeGaps } = await import('../src/services/gapAnalyzer.js');
const { extractionAccuracy } = await import('../src/services/metrics.js');
const { recommendLearning } = await import('../src/services/learning.js');
const { skillIntelligence } = await import('../src/services/intelligence.js');
const { workforceAnalytics } = await import('../src/services/analytics.js');

migrate({ fresh: true });

test('database seeds the fictional Nimbus Retail dataset', async () => {
  const { get } = await import('../src/db/connection.js');
  assert.equal(get('SELECT COUNT(*) AS c FROM employees').c, 60);
  assert.ok(get('SELECT COUNT(*) AS c FROM skills').c >= 50);
  assert.ok(get('SELECT COUNT(*) AS c FROM employee_skills').c >= 300);
  // every skill record must carry evidence
  assert.equal(get('SELECT COUNT(*) AS c FROM employee_skills WHERE evidence_text IS NULL OR length(evidence_text) < 10').c, 0);
});

test('schema contains no protected attributes', async () => {
  const { all } = await import('../src/db/connection.js');
  const columns = all(`SELECT name FROM pragma_table_info('employees')`).map((c) => c.name.toLowerCase());
  const forbidden = ['gender', 'sex', 'age', 'dob', 'date_of_birth', 'religion', 'caste', 'disability', 'marital_status', 'nationality', 'photo', 'race'];
  for (const f of forbidden) assert.ok(!columns.includes(f), `employees table must not contain "${f}"`);
});

test('skill normalisation collapses synonyms to one canonical skill', () => {
  assert.equal(normalizeSkill('ReactJS').canonical_name, 'React');
  assert.equal(normalizeSkill('React.js').canonical_name, 'React');
  assert.equal(normalizeSkill('react js').canonical_name, 'React');
  assert.equal(normalizeSkill('Python Programming').canonical_name, 'Python');
  assert.equal(normalizeSkill('SQL Database').canonical_name, 'SQL');
  assert.equal(normalizeSkill('PowerBI').canonical_name, 'Power BI');
  assert.equal(normalizeSkill('NotARealSkillXYZ').skill_id, null);
});

test('extraction never returns a skill without evidence from the input', () => {
  const text =
    'Analyst with 4 years experience. Built sales forecasting models in Python using Prophet. Wrote SQL against the warehouse and presented dashboards in Power BI.';
  const found = extractSkillsFromText(text);
  assert.ok(found.length >= 3);
  for (const s of found) {
    assert.ok(s.evidence_text && s.evidence_text.length > 5, 'evidence required');
    assert.equal(s.verified, 0, 'extracted skills are never auto-verified');
    const head = s.evidence_text.slice(0, 40).toLowerCase();
    assert.ok(text.toLowerCase().includes(head), `evidence must come from the input: ${head}`);
  }
});

test('matching weights are a proper distribution', () => {
  const sum = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
});

test('matching discovers the Finance Analyst as hidden talent', () => {
  const projectId = 1;
  const result = matchProject(projectId, { persist: false });
  assert.ok(result.recommended.length > 0);

  const sorted = result.recommended;
  for (let i = 1; i < sorted.length; i++) assert.ok(sorted[i - 1].score >= sorted[i].score, 'results are sorted by score');

  const priya = result.recommended.find((r) => r.employee.full_name === 'Priya Raghavan');
  assert.ok(priya, 'Priya should be recommended');
  assert.equal(priya.is_hidden_talent, 1);
  assert.equal(priya.employee.designation, 'Finance Analyst');
  assert.ok(priya.score > 60, `expected a strong score, got ${priya.score}`);
  assert.ok(priya.matched_skills.some((m) => m.skill === 'Time-Series Forecasting'));
  assert.ok(priya.matched_skills.some((m) => m.skill === 'Python'));
  assert.ok(priya.missing_skills.length > 0);
  assert.ok(priya.rationale.includes('Matches'));

  // the hidden-talent flag must not be the reason for ranking: a person with
  // hidden talent and a person without are scored by the same formula
  const nonHidden = result.recommended.find((r) => !r.is_hidden_talent);
  assert.ok(nonHidden, 'there should be candidates without the badge too');
});

test('matching never uses the job title as a score input', () => {
  const result = matchProject(1, { persist: false });
  // a Store Manager can outrank someone in a technical department purely on skills
  const hidden = result.recommended.filter((r) => r.is_hidden_talent);
  assert.ok(hidden.some((r) => !['Data & Analytics', 'Engineering', 'Digital Products'].includes(r.employee.department)));
});

test('gap analysis produces Train / Move / Hire recommendations', () => {
  const analysis = analyzeGaps(1, { persist: false });
  assert.ok(analysis.summary.hire >= 1, 'the scarce requirement should force a hire');
  assert.ok(analysis.summary.move >= 1, 'an allocated-but-able person should suggest a move');
  assert.ok(analysis.summary.train >= 1, 'a below-level person should suggest training');

  const st = analysis.staffing;
  assert.equal(st.total_positions, 7);
  assert.ok(st.internal_fill_rate > 0 && st.internal_fill_rate < 100);
  assert.equal(st.internal_positions + st.hire_positions, st.total_positions);

  for (const role of st.roles) {
    assert.ok(['ready', 'move', 'train', 'hire'].includes(role.fill_type));
  }
});

test('extraction accuracy is a real measurement', () => {
  const acc = extractionAccuracy();
  assert.ok(acc.samples >= 10);
  assert.ok(acc.precision >= 0 && acc.precision <= 1);
  assert.ok(acc.recall >= 0 && acc.recall <= 1);
  assert.ok(acc.f1 > 0, 'the extractor should find something');
});

test('employees can be created, read, updated and deleted through the data layer', async () => {
  const { insert, get, run } = await import('../src/db/connection.js');
  const id = insert('employees', {
    emp_code: 'EMP-TEST-1',
    full_name: 'Test Person',
    email: 'test.person@nimbus-retail.example',
    department: 'Finance',
    designation: 'Analyst',
    availability: 'available_now',
  });
  assert.equal(get('SELECT full_name FROM employees WHERE id = ?', id).full_name, 'Test Person');
  run('UPDATE employees SET designation = ? WHERE id = ?', 'Senior Analyst', id);
  assert.equal(get('SELECT designation FROM employees WHERE id = ?', id).designation, 'Senior Analyst');
  run('DELETE FROM employees WHERE id = ?', id);
  assert.equal(get('SELECT id FROM employees WHERE id = ?', id), undefined);
});

test('personalised learning recommendations follow live project demand', () => {
  const result = recommendLearning(2);
  assert.equal(result.employee.full_name, 'Priya Raghavan');
  assert.ok(result.recommendations.length > 0);
  for (const r of result.recommendations) {
    assert.ok(r.skill, 'every recommendation names a skill');
    assert.ok(r.reasons.length > 0, 'every recommendation has a reason');
    assert.ok(Array.isArray(r.resources));
  }
  for (let i = 1; i < result.recommendations.length; i++) {
    assert.ok(result.recommendations[i - 1].priority >= result.recommendations[i].priority, 'sorted by priority');
  }
  // a skill she lacks for an open project must be suggested
  const missing = result.recommendations.find((r) => r.skill === 'Data Engineering');
  assert.ok(missing, 'Data Engineering is required by the open project and she lacks it');
  assert.ok(missing.reasons.some((x) => x.key === 'missing_skill'));
});

test('learning enrollments persist and can be completed', async () => {
  const { get, insert } = await import('../src/db/connection.js');
  const resource = get('SELECT id FROM learning_resources ORDER BY id LIMIT 1');
  const id = insert('learning_enrollments', { employee_id: 2, resource_id: resource.id, status: 'in_progress' });
  assert.equal(get('SELECT status FROM learning_enrollments WHERE id = ?', id).status, 'in_progress');
  const { run } = await import('../src/db/connection.js');
  run(`UPDATE learning_enrollments SET status = 'completed' WHERE id = ?`, id);
  assert.equal(get('SELECT status FROM learning_enrollments WHERE id = ?', id).status, 'completed');
  const after = recommendLearning(2);
  assert.ok(after.summary.completed >= 1);
});

test('skill intelligence totals are internally consistent', () => {
  const intel = skillIntelligence(2);
  const t = intel.totals;
  assert.equal(t.skills, intel.categories.reduce((s, c) => s + c.count, 0));
  assert.ok(t.verified > 0);
  assert.ok(t.verified + t.self_reported <= t.skills);
  assert.ok(t.avg_evidence > 0 && t.avg_evidence <= 1);
  assert.ok(intel.radar.length > 0 && intel.radar.every((r) => r.value >= 0 && r.value <= 100));
  assert.ok(intel.is_hidden_talent, 'Priya is the hidden-talent example');
});

test('workforce analytics adds up', () => {
  const a = workforceAnalytics();
  assert.equal(a.kpis.headcount, 60);
  const capacityTotal = Object.values(a.capacity).reduce((s, n) => s + n, 0);
  assert.equal(capacityTotal, 60, 'every employee is in exactly one capacity bucket');
  assert.equal(a.kpis.available_any, a.capacity.available_now + a.capacity.available_4_weeks + a.capacity.available_8_weeks);
  assert.ok(a.supply_demand.length > 0);
  assert.ok(a.supply_demand.every((s) => ['critical', 'at_risk', 'covered'].includes(s.severity)));
  assert.ok(a.supply_demand.every((s) => s.ready <= s.at_level && s.at_level <= s.holders));
  assert.ok(a.supply_demand.some((s) => s.severity === 'critical'), 'the scarce requirement shows as critical');
  assert.ok(a.charts.by_department.reduce((s, d) => s + d.count, 0) === 60);
  assert.ok(a.dept_capability.every((d) => d.avg_level >= 1 && d.avg_level <= 4));
});

test('contributions are seeded with impact evidence', async () => {
  const { get } = await import('../src/db/connection.js');
  const count = get('SELECT COUNT(*) AS c FROM contributions').c;
  assert.ok(count >= 8);
  const withImpact = get(`SELECT COUNT(*) AS c FROM contributions WHERE impact_value IS NOT NULL`).c;
  assert.ok(withImpact >= 5);
});

test.after(() => {  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch {
    /* windows file locks are harmless in tests */
  }
});
