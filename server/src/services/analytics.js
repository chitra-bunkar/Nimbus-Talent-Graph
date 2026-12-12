import { all, get } from '../db/connection.js';
import { countHiddenTalents } from './metrics.js';

/**
 * Workforce analytics: company-level views of capability, capacity,
 * supply vs demand and evidence quality. Read-only and computed on request.
 */

const AVAILABLE = new Set(['available_now', 'available_4_weeks', 'available_8_weeks']);

export function workforceAnalytics() {
  const headcount = get('SELECT COUNT(*) AS c FROM employees WHERE is_active = 1').c;
  const availableNow = get(`SELECT COUNT(*) AS c FROM employees WHERE is_active = 1 AND availability = 'available_now'`).c;
  const availableAny = get(`SELECT COUNT(*) AS c FROM employees WHERE is_active = 1 AND availability IN ('available_now','available_4_weeks','available_8_weeks')`).c;
  const skillRecords = get('SELECT COUNT(*) AS c FROM employee_skills').c;
  const verified = get('SELECT COUNT(*) AS c FROM employee_skills WHERE verified = 1').c;
  const selfReported = get(`SELECT COUNT(*) AS c FROM employee_skills WHERE source_type = 'self'`).c;
  const openProjects = get(`SELECT COUNT(*) AS c FROM projects WHERE status IN ('open','in_progress')`).c;
  const openPositions = get(
    `SELECT COALESCE(SUM(headcount),0) AS c FROM project_roles
      WHERE project_id IN (SELECT id FROM projects WHERE status IN ('open','in_progress'))`
  ).c;

  const hidden = countHiddenTalents();

  const byDepartment = all(
    `SELECT e.department AS name,
            COUNT(*) AS count,
            SUM(CASE WHEN e.availability IN ('available_now','available_4_weeks','available_8_weeks') THEN 1 ELSE 0 END) AS available,
            SUM(CASE WHEN e.availability = 'fully_allocated' THEN 1 ELSE 0 END) AS allocated
       FROM employees e WHERE e.is_active = 1
      GROUP BY e.department ORDER BY count DESC`
  ).map((d) => ({
    ...d,
    hidden: hidden.filter((h) => h.department === d.name).length,
    hidden_rate: d.count ? Math.round((hidden.filter((h) => h.department === d.name).length / d.count) * 100) : 0,
  }));

  const byAvailability = all('SELECT availability AS name, COUNT(*) AS count FROM employees WHERE is_active = 1 GROUP BY availability');

  const categoryMix = all(
    `SELECT s.category, COUNT(*) AS holders, ROUND(AVG(es.proficiency), 2) AS avg_level,
            SUM(CASE WHEN es.verified = 1 THEN 1 ELSE 0 END) AS verified
       FROM employee_skills es JOIN skills s ON s.id = es.skill_id
      GROUP BY s.category ORDER BY holders DESC`
  );

  const evidenceMix = all(
    `SELECT source_type AS name, COUNT(*) AS count, SUM(verified) AS verified
       FROM employee_skills GROUP BY source_type ORDER BY count DESC`
  );

  // department × category capability (average proficiency) for the heatmap
  const deptCapability = all(
    `SELECT e.department, s.category, COUNT(*) AS holders, ROUND(AVG(es.proficiency), 2) AS avg_level
       FROM employee_skills es
       JOIN employees e ON e.id = es.employee_id
       JOIN skills s ON s.id = es.skill_id
      WHERE e.is_active = 1
      GROUP BY e.department, s.category
      HAVING holders >= 2
      ORDER BY e.department, s.category`
  );

  // supply vs demand for every skill required by an open project
  const requirements = all(
    `SELECT r.skill_id, s.canonical_name AS skill, s.category, MAX(r.required_level) AS required_level,
            SUM(r.weight) AS weight, COUNT(DISTINCT r.project_id) AS projects
       FROM project_requirements r
       JOIN skills s ON s.id = r.skill_id
       JOIN projects p ON p.id = r.project_id
      WHERE p.status IN ('open','in_progress')
      GROUP BY r.skill_id ORDER BY weight DESC`
  );

  const holders = all(
    `SELECT es.skill_id, es.proficiency, es.verified, e.availability
       FROM employee_skills es JOIN employees e ON e.id = es.employee_id
      WHERE e.is_active = 1`
  );

  const supplyDemand = requirements
    .map((r) => {
      const rows = holders.filter((h) => h.skill_id === r.skill_id);
      const atLevel = rows.filter((h) => h.proficiency >= r.required_level);
      const ready = atLevel.filter((h) => AVAILABLE.has(h.availability));
      const severity = ready.length === 0 ? 'critical' : ready.length < 2 ? 'at_risk' : 'covered';
      return {
        skill: r.skill,
        category: r.category,
        required_level: r.required_level,
        needed_by_projects: r.projects,
        holders: rows.length,
        at_level: atLevel.length,
        ready: ready.length,
        verified_holders: rows.filter((h) => h.verified).length,
        severity,
      };
    })
    .sort((a, b) => {
      const order = { critical: 0, at_risk: 1, covered: 2 };
      return order[a.severity] - order[b.severity] || a.ready - b.ready || b.needed_by_projects - a.needed_by_projects;
    });

  const scarce = supplyDemand.filter((s) => s.holders <= 3).slice(0, 8);

  const topSkills = all(
    `SELECT s.canonical_name AS name, s.category, COUNT(*) AS count, SUM(es.verified) AS verified
       FROM employee_skills es JOIN skills s ON s.id = es.skill_id
      GROUP BY s.id ORDER BY count DESC, s.canonical_name LIMIT 8`
  );

  const capacity = {
    available_now: availableNow,
    available_4_weeks: byAvailability.find((a) => a.name === 'available_4_weeks')?.count ?? 0,
    available_8_weeks: byAvailability.find((a) => a.name === 'available_8_weeks')?.count ?? 0,
    fully_allocated: byAvailability.find((a) => a.name === 'fully_allocated')?.count ?? 0,
  };

  const hiddenByDepartment = byDepartment.map((d) => ({ name: d.name, hidden: d.hidden, count: d.count })).filter((d) => d.hidden > 0);

  return {
    kpis: {
      headcount,
      available_now: availableNow,
      available_any: availableAny,
      fully_allocated: capacity.fully_allocated,
      skill_records: skillRecords,
      verified,
      self_reported: selfReported,
      verified_share: skillRecords ? Math.round((verified / skillRecords) * 100) : 0,
      hidden_talents: hidden.length,
      open_projects: openProjects,
      open_positions: openPositions,
      critical_gaps: supplyDemand.filter((s) => s.severity === 'critical').length,
    },
    charts: { by_department: byDepartment, by_availability: byAvailability, category_mix: categoryMix, evidence_mix: evidenceMix, top_skills: topSkills },
    capacity,
    dept_capability: deptCapability,
    supply_demand: supplyDemand,
    scarce_skills: scarce,
    hidden_by_department: hiddenByDepartment,
    last_updated: new Date().toISOString(),
  };
}

export { AVAILABLE };
