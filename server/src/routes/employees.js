import { Router } from 'express';
import { all, get, insert, run } from '../db/connection.js';
import { wrap, badRequest, notFound, requireFields, toInt } from '../lib/http.js';
import { invalidateDictionary } from '../services/normalizer.js';
import { skillIntelligence } from '../services/intelligence.js';
import { recommendLearning } from '../services/learning.js';

const router = Router();

const PROFILE_SKILLS_SQL = `
  SELECT es.*, s.canonical_name, s.category
    FROM employee_skills es JOIN skills s ON s.id = es.skill_id
   WHERE es.employee_id = ?
   ORDER BY es.proficiency DESC, s.canonical_name`;

const AVAILABILITY = ['available_now', 'available_4_weeks', 'available_8_weeks', 'fully_allocated'];

// ------------------------------------------------------------------ list
router.get(
  '/',
  wrap((req, res) => {
    const { q, department, skill, availability, status, category, min_level, verified, source, sort } = req.query;
    const where = [];
    const params = [];
    if (status !== 'all') where.push('e.is_active = 1');
    if (q) {
      where.push('(e.full_name LIKE ? OR e.designation LIKE ? OR e.emp_code LIKE ? OR e.department LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    if (department && department !== 'all') {
      where.push('e.department = ?');
      params.push(department);
    }
    if (availability && availability !== 'all') {
      where.push('e.availability = ?');
      params.push(availability);
    }
    const sql = `SELECT e.* FROM employees e ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY e.emp_code`;
    const employees = all(sql, ...params);

    const skillRows = all(
      `SELECT es.employee_id, es.proficiency, es.source_type, es.verified, s.id AS skill_id, s.canonical_name, s.category
         FROM employee_skills es JOIN skills s ON s.id = es.skill_id
        ORDER BY es.proficiency DESC`
    );
    const byEmp = new Map();
    for (const r of skillRows) {
      if (!byEmp.has(r.employee_id)) byEmp.set(r.employee_id, []);
      byEmp.get(r.employee_id).push(r);
    }

    // ---- advanced filters: all skill conditions must hold for the SAME skill
    const minLevel = min_level ? Number(min_level) : 0;
    const wantsVerified = verified === '1' || verified === 'true';
    const hasSkillFilters = (skill && skill !== 'all') || (category && category !== 'all') || minLevel || wantsVerified || (source && source !== 'all');

    let rows = employees.map((e) => {
      const skills = byEmp.get(e.id) ?? [];
      return {
        ...e,
        skills,
        skill_count: skills.length,
        top_skills: skills.slice(0, 4),
        verified_count: skills.filter((s) => s.verified).length,
      };
    });

    if (hasSkillFilters) {
      rows = rows.filter((e) =>
        e.skills.some(
          (s) =>
            (!skill || skill === 'all' || s.skill_id === Number(skill)) &&
            (!category || category === 'all' || s.category === category) &&
            (!minLevel || s.proficiency >= minLevel) &&
            (!wantsVerified || s.verified) &&
            (!source || source === 'all' || s.source_type === source)
        )
      );
    }

    const AV_ORDER = { available_now: 0, available_4_weeks: 1, available_8_weeks: 2, fully_allocated: 3 };
    const sorters = {
      name: (a, b) => a.full_name.localeCompare(b.full_name),
      skills: (a, b) => b.skill_count - a.skill_count || a.full_name.localeCompare(b.full_name),
      verified: (a, b) => b.verified_count - a.verified_count || a.full_name.localeCompare(b.full_name),
      availability: (a, b) => (AV_ORDER[a.availability] ?? 9) - (AV_ORDER[b.availability] ?? 9) || a.full_name.localeCompare(b.full_name),
    };
    rows.sort(sorters[sort] ?? ((a, b) => a.emp_code.localeCompare(b.emp_code)));

    res.json({ total: rows.length, employees: rows });
  })
);

// --------------------------------------------------------------- profile
router.get(
  '/:id',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    const employee = get('SELECT * FROM employees WHERE id = ?', id);
    if (!employee) throw notFound('Employee not found');
    const skills = all(PROFILE_SKILLS_SQL, id);
    const projects = all('SELECT * FROM employee_projects WHERE employee_id = ? ORDER BY end_date DESC', id);
    const certificates = all('SELECT * FROM certificates WHERE employee_id = ? ORDER BY issued_on DESC', id);
    const interests = all(
      `SELECT i.*, p.name AS project_name FROM interests i JOIN projects p ON p.id = i.project_id WHERE i.employee_id = ?`,
      id
    );
    const assignments = all(
      `SELECT a.*, p.name AS project_name FROM assignments a JOIN projects p ON p.id = a.project_id WHERE a.employee_id = ? ORDER BY a.id DESC`,
      id
    );
    const contributions = all('SELECT * FROM contributions WHERE employee_id = ? ORDER BY COALESCE(end_date, start_date) DESC, id DESC', id);
    res.json({ ...employee, skills, projects, certificates, contributions, interests, assignments });
  })
);

// ------------------------------------------------- skill intelligence
router.get(
  '/:id/intelligence',
  wrap((req, res) => {
    const data = skillIntelligence(toInt(req.params.id));
    if (!data) throw notFound('Employee not found');
    res.json(data);
  })
);

// ------------------------------------------- personalised learning
router.get(
  '/:id/learning',
  wrap((req, res) => {
    const data = recommendLearning(toInt(req.params.id));
    if (!data) throw notFound('Employee not found');
    res.json(data);
  })
);

// ------------------------------------------------------ contributions
router.get(
  '/:id/contributions',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    if (!get('SELECT id FROM employees WHERE id = ?', id)) throw notFound('Employee not found');
    res.json({ contributions: all('SELECT * FROM contributions WHERE employee_id = ? ORDER BY COALESCE(end_date, start_date) DESC, id DESC', id) });
  })
);

router.post(
  '/:id/contributions',
  wrap((req, res) => {
    const employeeId = toInt(req.params.id);
    if (!get('SELECT id FROM employees WHERE id = ?', employeeId)) throw notFound('Employee not found');
    const b = req.body ?? {};
    requireFields(b, ['title']);
    const recognition = ['peer', 'manager', 'award', 'client'].includes(b.recognition) ? b.recognition : null;
    const id = insert('contributions', {
      employee_id: employeeId,
      title: b.title,
      role: b.role || null,
      project_ref: b.project_ref || null,
      description: b.description || null,
      impact_metric: b.impact_metric || null,
      impact_value: b.impact_value || null,
      hours: b.hours ? toInt(b.hours) : null,
      recognition,
      start_date: b.start_date || null,
      end_date: b.end_date || null,
      artifact_url: b.artifact_url || null,
    });
    res.status(201).json(get('SELECT * FROM contributions WHERE id = ?', id));
  })
);

router.delete(
  '/contributions/:contributionId',
  wrap((req, res) => {
    const id = toInt(req.params.contributionId);
    if (!get('SELECT id FROM contributions WHERE id = ?', id)) throw notFound('Contribution not found');
    run('DELETE FROM contributions WHERE id = ?', id);
    res.json({ deleted: true, id });
  })
);

// ---------------------------------------------------------------- create
router.post(
  '/',
  wrap((req, res) => {
    const b = req.body ?? {};
    requireFields(b, ['full_name', 'department', 'designation']);
    if (b.availability && !AVAILABILITY.includes(b.availability)) throw badRequest('Invalid availability');

    const count = get('SELECT COUNT(*) AS c FROM employees').c;
    const emp_code = b.emp_code || `EMP-${String(count + 1).padStart(4, '0')}`;
    const email =
      b.email ||
      `${b.full_name.toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, '.')}.${Date.now().toString(36)}@nimbus-retail.example`;

    if (get('SELECT id FROM employees WHERE emp_code = ?', emp_code)) throw badRequest('Employee ID already exists');
    if (get('SELECT id FROM employees WHERE email = ?', email)) throw badRequest('Email already exists');

    const id = insert('employees', {
      emp_code,
      full_name: b.full_name,
      email,
      department: b.department,
      designation: b.designation,
      location: b.location || 'Bengaluru HQ',
      availability: b.availability || 'available_now',
      available_from: b.available_from || null,
      capacity_pct: toInt(b.capacity_pct, b.availability === 'fully_allocated' ? 0 : 100),
      is_active: 1,
    });
    res.status(201).json(get('SELECT * FROM employees WHERE id = ?', id));
  })
);

// ---------------------------------------------------------------- update
router.put(
  '/:id',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    const current = get('SELECT * FROM employees WHERE id = ?', id);
    if (!current) throw notFound('Employee not found');
    const b = req.body ?? {};
    if (b.availability && !AVAILABILITY.includes(b.availability)) throw badRequest('Invalid availability');
    if (b.department === '') throw badRequest('Department cannot be empty');
    if (b.full_name === '') throw badRequest('Name cannot be empty');

    const availability = b.availability ?? current.availability;
    const capacity =
      b.capacity_pct !== undefined
        ? toInt(b.capacity_pct, 100)
        : availability === 'fully_allocated'
          ? 0
          : current.capacity_pct === 0
            ? 100
            : current.capacity_pct;

    run(
      `UPDATE employees SET
         full_name = ?, department = ?, designation = ?, location = ?,
         availability = ?, available_from = ?, capacity_pct = ?, is_active = ?,
         updated_at = datetime('now')
       WHERE id = ?`,
      b.full_name ?? current.full_name,
      b.department ?? current.department,
      b.designation ?? current.designation,
      b.location ?? current.location,
      availability,
      b.available_from !== undefined ? b.available_from || null : current.available_from,
      capacity,
      b.is_active !== undefined ? (b.is_active ? 1 : 0) : current.is_active,
      id
    );
    res.json(get('SELECT * FROM employees WHERE id = ?', id));
  })
);

// ---------------------------------------------------------------- delete
router.delete(
  '/:id',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    if (!get('SELECT id FROM employees WHERE id = ?', id)) throw notFound('Employee not found');
    run('DELETE FROM employees WHERE id = ?', id); // cascades to skills/projects/certs
    res.json({ deleted: true, id });
  })
);

// ------------------------------------------------------------ add skill
router.post(
  '/:id/skills',
  wrap((req, res) => {
    const employeeId = toInt(req.params.id);
    if (!get('SELECT id FROM employees WHERE id = ?', employeeId)) throw notFound('Employee not found');
    const b = req.body ?? {};
    requireFields(b, ['skill_id', 'proficiency', 'evidence_text']);
    const proficiency = toInt(b.proficiency);
    if (!(proficiency >= 1 && proficiency <= 4)) throw badRequest('Proficiency must be 1-4');
    if (!get('SELECT id FROM skills WHERE id = ?', Number(b.skill_id))) throw badRequest('Unknown skill');
    if (String(b.evidence_text).trim().length < 10) throw badRequest('Evidence is required (at least 10 characters) — no skill without evidence.');

    const source = b.source_type || 'self';
    const allowed = ['self', 'cv', 'certificate', 'project', 'manager'];
    if (!allowed.includes(source)) throw badRequest('Invalid source_type');
    const verified = source === 'certificate' || source === 'manager' ? 1 : 0;

    const existing = get('SELECT id FROM employee_skills WHERE employee_id = ? AND skill_id = ? AND source_type = ?', employeeId, Number(b.skill_id), source);
    if (existing) throw badRequest('This skill already exists with the same source. Edit it instead.');

    const id = insert('employee_skills', {
      employee_id: employeeId,
      skill_id: Number(b.skill_id),
      proficiency,
      source_type: source,
      evidence_text: b.evidence_text,
      evidence_ref: b.evidence_ref || null,
      verified,
      confidence: { certificate: 0.95, manager: 0.9, project: 0.8, cv: 0.55, self: 0.4 }[source],
    });
    res.status(201).json(get('SELECT es.*, s.canonical_name FROM employee_skills es JOIN skills s ON s.id = es.skill_id WHERE es.id = ?', id));
  })
);

// ---------------------------------------------------------- edit skill
router.patch(
  '/skills/:skillRowId',
  wrap((req, res) => {
    const id = toInt(req.params.skillRowId);
    const row = get('SELECT * FROM employee_skills WHERE id = ?', id);
    if (!row) throw notFound('Skill record not found');
    const b = req.body ?? {};
    if (b.proficiency !== undefined && !(toInt(b.proficiency) >= 1 && toInt(b.proficiency) <= 4)) throw badRequest('Proficiency must be 1-4');
    if (b.evidence_text !== undefined && String(b.evidence_text).trim().length < 10) throw badRequest('Evidence must be at least 10 characters');

    run(
      `UPDATE employee_skills SET
          proficiency = COALESCE(?, proficiency),
          evidence_text = COALESCE(?, evidence_text),
          source_type = COALESCE(?, source_type),
          verified = COALESCE(?, verified),
          updated_at = datetime('now')
        WHERE id = ?`,
      b.proficiency !== undefined ? toInt(b.proficiency) : null,
      b.evidence_text ?? null,
      b.source_type ?? null,
      b.verified !== undefined ? (b.verified ? 1 : 0) : null,
      id
    );
    res.json(get('SELECT * FROM employee_skills WHERE id = ?', id));
  })
);

router.delete(
  '/skills/:skillRowId',
  wrap((req, res) => {
    const id = toInt(req.params.skillRowId);
    if (!get('SELECT id FROM employee_skills WHERE id = ?', id)) throw notFound('Skill record not found');
    run('DELETE FROM employee_skills WHERE id = ?', id);
    res.json({ deleted: true, id });
  })
);

// ------------------------------------------------------- add project exp
router.post(
  '/:id/projects',
  wrap((req, res) => {
    const employeeId = toInt(req.params.id);
    if (!get('SELECT id FROM employees WHERE id = ?', employeeId)) throw notFound('Employee not found');
    const b = req.body ?? {};
    requireFields(b, ['title']);
    const id = insert('employee_projects', {
      employee_id: employeeId,
      title: b.title,
      role: b.role || null,
      description: b.description || null,
      technologies: b.technologies || null,
      start_date: b.start_date || null,
      end_date: b.end_date || null,
      outcome: b.outcome || null,
    });
    res.status(201).json(get('SELECT * FROM employee_projects WHERE id = ?', id));
  })
);

// ---------------------------------------------------- add certificate
router.post(
  '/:id/certificates',
  wrap((req, res) => {
    const employeeId = toInt(req.params.id);
    if (!get('SELECT id FROM employees WHERE id = ?', employeeId)) throw notFound('Employee not found');
    const b = req.body ?? {};
    requireFields(b, ['name']);
    const id = insert('certificates', {
      employee_id: employeeId,
      name: b.name,
      issuer: b.issuer || null,
      issued_on: b.issued_on || null,
      credential_url: b.credential_url || null,
      skills_covered: b.skills_covered || null,
    });
    res.status(201).json(get('SELECT * FROM certificates WHERE id = ?', id));
  })
);

// --------------------------------------------------------- opportunities
router.get(
  '/:id/opportunities',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    const employee = get('SELECT * FROM employees WHERE id = ?', id);
    if (!employee) throw notFound('Employee not found');
    const empSkills = new Map(all(PROFILE_SKILLS_SQL, id).map((s) => [s.skill_id, s]));

    const projects = all(`SELECT * FROM projects WHERE status IN ('open','staffed','in_progress')`);
    const opportunities = projects.map((p) => {
      const reqs = all(
        `SELECT r.*, s.canonical_name FROM project_requirements r JOIN skills s ON s.id = r.skill_id WHERE r.project_id = ?`,
        p.id
      );
      const totalW = reqs.reduce((s, r) => s + r.weight, 0) || 1;
      let cov = 0;
      const matched = [];
      const missing = [];
      for (const r of reqs) {
        const row = empSkills.get(r.skill_id);
        if (row) {
          cov += r.weight;
          matched.push({ skill: r.canonical_name, employee_level: row.proficiency, required_level: r.required_level });
        } else missing.push({ skill: r.canonical_name, required_level: r.required_level });
      }
      const interest = get('SELECT * FROM interests WHERE project_id = ? AND employee_id = ?', p.id, id);
      return {
        id: p.id,
        name: p.name,
        client: p.client,
        status: p.status,
        duration_weeks: p.duration_weeks,
        coverage: Math.round((cov / totalW) * 100),
        matched,
        missing,
        interest: interest ?? null,
      };
    });
    res.json({ employee, opportunities: opportunities.sort((a, b) => b.coverage - a.coverage) });
  })
);

// -------------------------------------------------------- express interest
router.post(
  '/:id/interests',
  wrap((req, res) => {
    const employeeId = toInt(req.params.id);
    const b = req.body ?? {};
    requireFields(b, ['project_id']);
    const projectId = toInt(b.project_id);
    if (!get('SELECT id FROM projects WHERE id = ?', projectId)) throw notFound('Project not found');
    const existing = get('SELECT * FROM interests WHERE project_id = ? AND employee_id = ?', projectId, employeeId);
    if (existing) {
      run('UPDATE interests SET level = COALESCE(?, level), note = COALESCE(?, note) WHERE id = ?', b.level ?? null, b.note ?? null, existing.id);
      return res.json(get('SELECT * FROM interests WHERE id = ?', existing.id));
    }
    const id = insert('interests', { project_id: projectId, employee_id: employeeId, level: b.level || 'interested', note: b.note || null });
    res.status(201).json(get('SELECT * FROM interests WHERE id = ?', id));
  })
);

router.delete(
  '/:id/interests/:projectId',
  wrap((req, res) => {
    run('DELETE FROM interests WHERE employee_id = ? AND project_id = ?', toInt(req.params.id), toInt(req.params.projectId));
    res.json({ deleted: true });
  })
);

export default router;
void invalidateDictionary;
