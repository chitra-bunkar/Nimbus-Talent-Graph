import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { db, all, get, insert } from './connection.js';
import { SKILLS } from './seed/skills.js';
import { EMPLOYEES } from './seed/people.js';
import { PROJECTS, INTERESTS } from './seed/projects.js';
import { LEARNING_RESOURCES } from './seed/learning.js';
import { CONTRIBUTIONS } from './seed/contributions.js';

const TABLES_IN_DELETE_ORDER = [
  'learning_enrollments', 'learning_resources', 'contributions',
  'extraction_log', 'skill_gap_actions', 'interests', 'assignments',
  'match_results', 'match_runs', 'project_requirements', 'project_roles',
  'projects', 'certificates', 'employee_projects', 'employee_skills',
  'skill_aliases', 'skills', 'employees',
];

export function applySchema() {
  // new URL(...) is statically analysable, so serverless bundlers include the file
  const schemaPath = fileURLToPath(new URL('./schema.sql', import.meta.url));
  const sql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(sql);
}

export function wipe() {
  for (const t of TABLES_IN_DELETE_ORDER) db.exec(`DELETE FROM ${t};`);
  try {
    db.exec(`DELETE FROM sqlite_sequence;`);
  } catch {
    /* table only exists after the first AUTOINCREMENT insert */
  }
}

export function isSeeded() {
  try {
    return get('SELECT COUNT(*) AS c FROM employees').c > 0;
  } catch {
    return false;
  }
}

export function seedDatabase() {
  const skillIdByKey = new Map();

  // ---------------------------------------------------------------- skills
  for (const skill of SKILLS) {
    const id = insert('skills', {
      canonical_name: skill.name,
      category: skill.category,
      description: skill.description ?? null,
    });
    skillIdByKey.set(skill.key, id);

    // the canonical name is itself an alias, so lookup is uniform
    for (const alias of [skill.name, ...(skill.aliases ?? [])]) {
      try {
        insert('skill_aliases', { alias, skill_id: id });
      } catch {
        /* duplicate alias across skills — first one wins */
      }
    }
  }

  // ------------------------------------------------------------- employees
  const empIdByCode = new Map();
  for (const emp of EMPLOYEES) {
    const id = insert('employees', {
      emp_code: emp.empCode,
      full_name: emp.fullName,
      email: emp.email,
      department: emp.department,
      designation: emp.designation,
      location: emp.location,
      availability: emp.availability,
      available_from: emp.availableFrom ?? null,
      capacity_pct: emp.capacityPct ?? 100,
      is_active: emp.isActive ?? 1,
    });
    empIdByCode.set(emp.empCode, id);

    for (const sk of emp.skills) {
      const skillId = skillIdByKey.get(sk.key);
      if (!skillId) throw new Error(`Unknown skill key "${sk.key}" on ${emp.fullName}`);
      insert('employee_skills', {
        employee_id: id,
        skill_id: skillId,
        proficiency: sk.level,
        source_type: sk.source,
        evidence_text: sk.evidence,
        evidence_ref: null,
        verified: sk.verified ? 1 : 0,
        confidence: sk.confidence,
      });
    }

    for (const p of emp.projects) {
      insert('employee_projects', {
        employee_id: id,
        title: p.title,
        role: p.role ?? null,
        description: p.description ?? null,
        technologies: p.technologies ?? null,
        start_date: p.startDate ?? null,
        end_date: p.endDate ?? null,
        outcome: p.outcome ?? null,
      });
    }

    for (const c of emp.certificates) {
      insert('certificates', {
        employee_id: id,
        name: c.name,
        issuer: c.issuer ?? null,
        issued_on: c.issuedOn ?? null,
        credential_url: c.credentialUrl || null,
        skills_covered: c.skillsCovered ?? null,
      });
    }
  }

  // -------------------------------------------------------------- projects
  const projectIdByName = new Map();
  for (const proj of PROJECTS) {
    const id = insert('projects', {
      name: proj.name,
      description: proj.description,
      client: proj.client,
      status: proj.status,
      duration_weeks: proj.durationWeeks,
      start_date: proj.startDate,
      created_by: proj.createdBy,
    });
    projectIdByName.set(proj.name, id);

    for (const role of proj.roles) {
      insert('project_roles', {
        project_id: id,
        role_name: role.roleName,
        headcount: role.headcount,
        description: role.description ?? null,
      });
    }

    for (const r of proj.requirements) {
      const skillId = skillIdByKey.get(r.skillKey);
      if (!skillId) throw new Error(`Unknown requirement skill key "${r.skillKey}" on ${proj.name}`);
      insert('project_requirements', {
        project_id: id,
        skill_id: skillId,
        required_level: r.requiredLevel,
        weight: r.weight,
        priority: r.priority,
        role_name: r.roleName,
      });
    }
  }

  for (const i of INTERESTS) {
    const empId = empIdByCode.get(i.empCode);
    const projId = projectIdByName.get(i.projectName);
    if (empId && projId) {
      insert('interests', { project_id: projId, employee_id: empId, level: i.level, note: i.note });
    }
  }

  return {
    employees: empIdByCode.size,
    skills: skillIdByKey.size,
    projects: projectIdByName.size,
    employeeSkills: get('SELECT COUNT(*) AS c FROM employee_skills').c,
    aliases: get('SELECT COUNT(*) AS c FROM skill_aliases').c,
  };
}

export function migrate({ fresh = false, seedIfEmpty = false } = {}) {
  applySchema();
  if (fresh) wipe();
  let seeded = null;
  if (fresh || (seedIfEmpty && !isSeeded())) seeded = seedDatabase();
  ensureReferenceData();
  return { seeded, seededNow: isSeeded() };
}

/**
 * Reference data that must exist even on an already-seeded database.
 * Idempotent: it only inserts when the table is empty.
 */
export function ensureReferenceData() {
  const nameByKey = new Map(SKILLS.map((s) => [s.key, s.name]));

  if (get('SELECT COUNT(*) AS c FROM learning_resources').c === 0) {
    for (const r of LEARNING_RESOURCES) {
      const skill = get('SELECT id FROM skills WHERE canonical_name = ?', nameByKey.get(r.skillKey) ?? '__none__');
      insert('learning_resources', {
        title: r.title,
        provider: r.provider ?? null,
        url: r.url ?? null,
        skill_id: skill?.id ?? null,
        level: r.level ?? null,
        hours: r.hours ?? null,
        cost_type: r.costType ?? 'free',
        description: r.description ?? null,
      });
    }
  }

  if (get('SELECT COUNT(*) AS c FROM contributions').c === 0) {
    for (const c of CONTRIBUTIONS) {
      const emp = get('SELECT id FROM employees WHERE emp_code = ?', c.empCode);
      if (!emp) continue;
      insert('contributions', {
        employee_id: emp.id,
        title: c.title,
        role: c.role ?? null,
        project_ref: c.projectRef ?? null,
        description: c.description ?? null,
        impact_metric: c.impactMetric ?? null,
        impact_value: c.impactValue ?? null,
        hours: c.hours ?? null,
        recognition: c.recognition ?? null,
        start_date: c.startDate ?? null,
        end_date: c.endDate ?? null,
        artifact_url: c.artifactUrl ?? null,
      });
    }
  }
}

// CLI: node src/db/migrate.js --fresh
const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (invokedDirectly) {
  const fresh = process.argv.includes('--fresh');
  const result = migrate({ fresh, seedIfEmpty: true });
  const counts = {
    employees: get('SELECT COUNT(*) AS c FROM employees').c,
    skills: get('SELECT COUNT(*) AS c FROM skills').c,
    aliases: get('SELECT COUNT(*) AS c FROM skill_aliases').c,
    employeeSkills: get('SELECT COUNT(*) AS c FROM employee_skills').c,
    projects: get('SELECT COUNT(*) AS c FROM projects').c,
    requirements: get('SELECT COUNT(*) AS c FROM project_requirements').c,
    employeeProjects: get('SELECT COUNT(*) AS c FROM employee_projects').c,
    certificates: get('SELECT COUNT(*) AS c FROM certificates').c,
  };
  console.log('Database ready:', JSON.stringify(counts, null, 2));
  if (result.seeded) console.log('Seeded:', result.seeded);
}
