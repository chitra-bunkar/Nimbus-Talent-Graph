import { Router } from 'express';
import { all, get, insert, run } from '../db/connection.js';
import { wrap, badRequest, notFound, requireFields, toInt } from '../lib/http.js';

const router = Router();

// Create a proposed assignment. AI recommends; a manager must approve.
router.post(
  '/',
  wrap((req, res) => {
    const b = req.body ?? {};
    requireFields(b, ['project_id', 'employee_id', 'role_name']);
    const projectId = toInt(b.project_id);
    const employeeId = toInt(b.employee_id);
    if (!get('SELECT id FROM projects WHERE id = ?', projectId)) throw notFound('Project not found');
    if (!get('SELECT id FROM employees WHERE id = ?', employeeId)) throw notFound('Employee not found');

    const existing = get(
      `SELECT * FROM assignments WHERE project_id = ? AND employee_id = ? AND status IN ('proposed','approved')`,
      projectId,
      employeeId
    );
    if (existing) throw badRequest('This employee is already proposed or assigned to the project.');

    const fillType = ['ready', 'move', 'train', 'hire'].includes(b.fill_type) ? b.fill_type : 'ready';
    const id = insert('assignments', {
      project_id: projectId,
      employee_id: employeeId,
      role_name: b.role_name,
      fill_type: fillType,
      match_score: b.match_score !== undefined ? Number(b.match_score) : null,
      status: 'proposed',
      note: b.note || null,
    });
    res.status(201).json(get('SELECT * FROM assignments WHERE id = ?', id));
  })
);

// Manager decision: approve or reject.
router.patch(
  '/:id',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    const a = get('SELECT * FROM assignments WHERE id = ?', id);
    if (!a) throw notFound('Assignment not found');
    const b = req.body ?? {};
    const status = b.status;
    if (!['proposed', 'approved', 'rejected'].includes(status)) throw badRequest('status must be proposed, approved or rejected');

    run(
      `UPDATE assignments SET status = ?, note = COALESCE(?, note),
         approved_by = ?, approved_at = ? WHERE id = ?`,
      status,
      b.note ?? null,
      status === 'approved' ? b.approved_by || 'HR Manager' : null,
      status === 'approved' ? new Date().toISOString() : null,
      id
    );
    res.json(get('SELECT * FROM assignments WHERE id = ?', id));
  })
);

router.delete(
  '/:id',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    if (!get('SELECT id FROM assignments WHERE id = ?', id)) throw notFound('Assignment not found');
    run('DELETE FROM assignments WHERE id = ?', id);
    res.json({ deleted: true, id });
  })
);

router.get(
  '/',
  wrap((req, res) => {
    const { project_id } = req.query;
    const rows = project_id
      ? all(
          `SELECT a.*, e.full_name, p.name AS project_name FROM assignments a
             JOIN employees e ON e.id = a.employee_id JOIN projects p ON p.id = a.project_id
            WHERE a.project_id = ? ORDER BY a.id`,
          toInt(project_id)
        )
      : all(
          `SELECT a.*, e.full_name, p.name AS project_name FROM assignments a
             JOIN employees e ON e.id = a.employee_id JOIN projects p ON p.id = a.project_id ORDER BY a.id DESC`
        );
    res.json({ assignments: rows });
  })
);

export default router;
