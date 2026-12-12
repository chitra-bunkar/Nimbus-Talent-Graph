import { all, get, insert, run } from '../db/connection.js';
import { loadProject, loadEmployeesWithSkills, latestResults } from './matcher.js';
import { levelName } from './rationale.js';

/**
 * Skill gap analysis + Train / Move / Hire recommendation.
 *
 * For every required skill we look at who *actually* has it:
 *   ready      → has the skill at/above the level and is available
 *   trainable  → has the skill but below the level, and is available
 *   movable    → has the skill at level but is fully allocated elsewhere
 *   none       → nobody in the company has it
 *
 * Decision order (cheapest internal option first):
 *   1. enough ready people          → "covered"
 *   2. a trainable person can close → "train"
 *   3. a movable person can close  → "move"
 *   4. otherwise                   → "hire"
 */

const AVAILABLE = new Set(['available_now', 'available_4_weeks', 'available_8_weeks']);

export function analyzeGaps(projectId, { persist = true } = {}) {
  const loaded = loadProject(projectId);
  if (!loaded) return null;
  const { project, requirements, roles } = loaded;

  const employees = loadEmployeesWithSkills();
  const roleHeadcount = new Map(roles.map((r) => [r.role_name, r.headcount]));

  // needed people per skill = largest headcount among the roles asking for it
  const neededBySkill = new Map();
  for (const req of requirements) {
    const hc = roleHeadcount.get(req.role_name) ?? 1;
    neededBySkill.set(req.skill_id, Math.max(neededBySkill.get(req.skill_id) ?? 0, hc));
  }

  // merge duplicate requirements (same skill asked for by 2 roles)
  const bySkill = new Map();
  for (const req of requirements) {
    const existing = bySkill.get(req.skill_id);
    if (!existing) {
      bySkill.set(req.skill_id, { ...req, roles: [req.role_name], required_level: req.required_level });
    } else {
      existing.roles.push(req.role_name);
      existing.required_level = Math.max(existing.required_level, req.required_level);
      existing.weight = Math.max(existing.weight, req.weight);
    }
  }

  const gaps = [];

  for (const req of bySkill.values()) {
    const needed = neededBySkill.get(req.skill_id) ?? 1;

    const holders = [];
    for (const emp of employees) {
      const row = emp.skills.get(req.skill_id);
      if (!row) continue;
      holders.push({ emp, row });
    }

    const ready = holders.filter(({ emp, row }) => AVAILABLE.has(emp.availability) && row.proficiency >= req.required_level);
    const trainable = holders.filter(({ emp, row }) => AVAILABLE.has(emp.availability) && row.proficiency < req.required_level);
    const movable = holders.filter(({ emp, row }) => !AVAILABLE.has(emp.availability) && row.proficiency >= req.required_level);

    const bestLevel = holders.length ? Math.max(...holders.map((h) => h.row.proficiency)) : 0;
    const shortfall = Math.max(0, needed - ready.length);

    let recommendation = 'covered';
    if (shortfall > 0) {
      // cheapest internal option first: someone already at level (reassign) beats training
      if (ready.length + movable.length >= needed) recommendation = 'move';
      else if (trainable.length >= shortfall) recommendation = 'train';
      else recommendation = 'hire';
    }

    const ranked = [...ready, ...movable, ...trainable].sort(
      (a, b) => b.row.proficiency - a.row.proficiency || a.emp.full_name.localeCompare(b.emp.full_name)
    );

    const options = ranked.slice(0, 6).map(({ emp, row }) => ({
      employee_id: emp.id,
      name: emp.full_name,
      emp_code: emp.emp_code,
      designation: emp.designation,
      department: emp.department,
      level: row.proficiency,
      level_name: levelName(row.proficiency),
      source_type: row.source_type,
      verified: Boolean(row.verified),
      evidence: row.evidence_text,
      availability: emp.availability,
      action: ready.some((r) => r.emp.id === emp.id)
        ? 'ready'
        : movable.some((m) => m.emp.id === emp.id)
          ? 'move'
          : 'train',
    }));

    const estWeeks = recommendation === 'train' ? Math.max(4, (req.required_level - bestLevel) * 6) : null;

    gaps.push({
      skill_id: req.skill_id,
      skill: req.canonical_name,
      category: req.category,
      required_level: req.required_level,
      required_level_name: levelName(req.required_level),
      needed,
      roles: req.roles,
      priority: req.priority,
      holders: holders.length,
      ready_count: ready.length,
      trainable_count: trainable.length,
      movable_count: movable.length,
      best_level: bestLevel,
      best_level_name: bestLevel ? levelName(bestLevel) : 'None',
      shortfall,
      recommendation,
      est_weeks: estWeeks,
      options,
      rationale: gapRationale(req, needed, ready, trainable, movable, holders.length, recommendation),
    });
  }

  gaps.sort((a, b) => {
    const order = { hire: 0, move: 1, train: 2, covered: 3 };
    return order[a.recommendation] - order[b.recommendation] || b.shortfall - a.shortfall || a.skill.localeCompare(b.skill);
  });

  // ---- staffing summary from the latest match run
  const results = latestResults(projectId);
  const matches = results.map((r) => ({ ...r, matched: JSON.parse(r.matched_skills || '[]') }));
  const employeeById = new Map(employees.map((e) => [e.id, e]));
  const staffing = buildStaffing(roles, gaps, matches, employeeById);

  if (persist) {
    run('DELETE FROM skill_gap_actions WHERE project_id = ?', projectId);
    for (const g of gaps) {
      insert('skill_gap_actions', {
        project_id: projectId,
        skill_id: g.skill_id,
        recommendation: g.recommendation,
        suggested_employee_ids: JSON.stringify(g.options.map((o) => o.employee_id)),
        rationale: g.rationale,
        options_json: JSON.stringify(g.options),
        est_weeks: g.est_weeks,
      });
    }
  }

  return {
    project,
    requirements_count: bySkill.size,
    gaps,
    summary: {
      covered: gaps.filter((g) => g.recommendation === 'covered').length,
      train: gaps.filter((g) => g.recommendation === 'train').length,
      move: gaps.filter((g) => g.recommendation === 'move').length,
      hire: gaps.filter((g) => g.recommendation === 'hire').length,
    },
    staffing,
  };
}

function gapRationale(req, needed, ready, trainable, movable, holders, recommendation) {
  const head = `${req.canonical_name} (${levelName(req.required_level)}) is needed by ${needed} position${needed > 1 ? 's' : ''}.`;
  if (recommendation === 'covered') return `${head} ${ready.length} available employee${ready.length !== 1 ? 's' : ''} already meet it internally.`;
  if (recommendation === 'train') {
    const p = trainable[0];
    return `${head} Only ${ready.length} ready, but ${p.emp.full_name} (${p.emp.designation}) has ${levelName(p.row.proficiency)} and is available — a short training plan closes the gap.`;
  }
  if (recommendation === 'move') {
    const m = movable[0];
    return `${head} ${ready.length} ready, and ${m.emp.full_name} (${m.emp.designation}, ${m.emp.department}) already has the level but is fully allocated elsewhere — consider reassigning them.`;
  }
  return holders > 0
    ? `${head} Some people have partial skills, but not enough at the required level or availability. External hiring is the realistic option.`
    : `${head} Nobody in the company has this skill on record. Recommend external hiring (or a funded training track).`;
}

/** Role-by-role internal fill picture. */
function buildStaffing(roles, gaps, matches, employeeById = new Map()) {
  const roleRows = roles.map((role) => {
    const roleGapSkills = gaps.filter((g) => g.roles.includes(role.role_name));
    const blocking = roleGapSkills.filter((g) => g.recommendation === 'hire');
    const trainNeeded = roleGapSkills.filter((g) => g.recommendation === 'train');
    const moveNeeded = roleGapSkills.filter((g) => g.recommendation === 'move');

    // best internal candidates whose best role is this one
    const candidates = matches
      .filter((m) => m.best_role === role.role_name)
      .sort((a, b) => b.score - a.score);

    let fillType = 'ready';
    if (blocking.length) fillType = 'hire';
    else if (trainNeeded.length) fillType = 'train';
    else if (moveNeeded.length) fillType = 'move';
    else if (candidates.length && candidates[0].availability_score === 0) fillType = 'move';

    return {
      role_name: role.role_name,
      headcount: role.headcount,
      description: role.description,
      blocking_skills: blocking.map((g) => g.skill),
      train_skills: trainNeeded.map((g) => g.skill),
      move_skills: moveNeeded.map((g) => g.skill),
      top_candidates: candidates.slice(0, 3).map((c) => {
        const emp = employeeById.get(c.employee_id);
        return {
          employee_id: c.employee_id,
          name: emp?.full_name ?? null,
          designation: emp?.designation ?? null,
          department: emp?.department ?? null,
          availability: emp?.availability ?? null,
          score: c.score,
          availability_score: c.availability_score,
          is_hidden_talent: c.is_hidden_talent,
          missing: JSON.parse(c.missing_skills || '[]').map((m) => m.skill),
        };
      }),
      fill_type: fillType,
    };
  });

  const totalPositions = roles.reduce((s, r) => s + r.headcount, 0);
  const readyPositions = roleRows.reduce((s, r) => s + (r.fill_type === 'ready' ? r.headcount : 0), 0);
  const trainPositions = roleRows.reduce((s, r) => s + (r.fill_type === 'train' ? r.headcount : 0), 0);
  const movePositions = roleRows.reduce((s, r) => s + (r.fill_type === 'move' ? r.headcount : 0), 0);
  const hirePositions = roleRows.reduce((s, r) => s + (r.fill_type === 'hire' ? r.headcount : 0), 0);
  const internalPositions = totalPositions - hirePositions;

  return {
    roles: roleRows,
    total_positions: totalPositions,
    ready_positions: readyPositions,
    train_positions: trainPositions,
    move_positions: movePositions,
    hire_positions: hirePositions,
    internal_positions: internalPositions,
    internal_fill_rate: totalPositions ? Math.round((internalPositions / totalPositions) * 100) : 0,
    external_fill_rate: totalPositions ? Math.round((hirePositions / totalPositions) * 100) : 0,
  };
}

export function getApprovedAssignments(projectId) {
  return all('SELECT * FROM assignments WHERE project_id = ? ORDER BY id', projectId);
}

export function projectExists(projectId) {
  return Boolean(get('SELECT id FROM projects WHERE id = ?', projectId));
}
