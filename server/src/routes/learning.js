import { Router } from 'express';
import { all, get, insert, run } from '../db/connection.js';
import { wrap, badRequest, notFound, requireFields, toInt } from '../lib/http.js';
import { catalog } from '../services/learning.js';

const router = Router();

router.get(
  '/resources',
  wrap((req, res) => {
    const resources = catalog({ skillId: req.query.skill_id, q: req.query.q });
    res.json({ total: resources.length, resources });
  })
);

router.get(
  '/enrollments',
  wrap((req, res) => {
    const { employee_id } = req.query;
    const rows = all(
      `SELECT le.*, lr.title, lr.provider, lr.url, lr.hours, lr.level, s.canonical_name AS skill_name, e.full_name
         FROM learning_enrollments le
         JOIN learning_resources lr ON lr.id = le.resource_id
         LEFT JOIN skills s ON s.id = lr.skill_id
         JOIN employees e ON e.id = le.employee_id
        ${employee_id ? 'WHERE le.employee_id = ?' : ''}
        ORDER BY le.updated_at DESC`,
      ...(employee_id ? [toInt(employee_id)] : [])
    );
    res.json({ enrollments: rows });
  })
);

router.post(
  '/enrollments',
  wrap((req, res) => {
    const b = req.body ?? {};
    requireFields(b, ['employee_id', 'resource_id']);
    const employeeId = toInt(b.employee_id);
    const resourceId = toInt(b.resource_id);
    if (!get('SELECT id FROM employees WHERE id = ?', employeeId)) throw notFound('Employee not found');
    if (!get('SELECT id FROM learning_resources WHERE id = ?', resourceId)) throw notFound('Resource not found');

    const status = ['planned', 'in_progress', 'completed'].includes(b.status) ? b.status : 'planned';
    const existing = get('SELECT * FROM learning_enrollments WHERE employee_id = ? AND resource_id = ?', employeeId, resourceId);
    if (existing) {
      run(`UPDATE learning_enrollments SET status = ?, updated_at = datetime('now') WHERE id = ?`, status, existing.id);
      return res.json(get('SELECT * FROM learning_enrollments WHERE id = ?', existing.id));
    }
    const id = insert('learning_enrollments', { employee_id: employeeId, resource_id: resourceId, status });
    res.status(201).json(get('SELECT * FROM learning_enrollments WHERE id = ?', id));
  })
);

router.patch(
  '/enrollments/:id',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    const row = get('SELECT * FROM learning_enrollments WHERE id = ?', id);
    if (!row) throw notFound('Enrollment not found');
    const status = req.body?.status;
    if (!['planned', 'in_progress', 'completed'].includes(status)) throw badRequest('status must be planned, in_progress or completed');
    run(`UPDATE learning_enrollments SET status = ?, updated_at = datetime('now') WHERE id = ?`, status, id);
    res.json(get('SELECT * FROM learning_enrollments WHERE id = ?', id));
  })
);

router.delete(
  '/enrollments/:id',
  wrap((req, res) => {
    const id = toInt(req.params.id);
    if (!get('SELECT id FROM learning_enrollments WHERE id = ?', id)) throw notFound('Enrollment not found');
    run('DELETE FROM learning_enrollments WHERE id = ?', id);
    res.json({ deleted: true, id });
  })
);

export default router;
