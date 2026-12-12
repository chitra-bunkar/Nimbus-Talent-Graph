import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { Button, Input, Select } from '../ui/primitives.jsx';
import { Modal } from '../ui/feedback.jsx';

const EMPTY = {
  full_name: '',
  department: '',
  designation: '',
  location: 'Bengaluru HQ',
  availability: 'available_now',
  available_from: '',
  capacity_pct: 100,
};

export default function EmployeeFormModal({ open, onClose, onSaved, employee, meta, toast }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const editing = Boolean(employee);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      employee
        ? {
            full_name: employee.full_name ?? '',
            department: employee.department ?? '',
            designation: employee.designation ?? '',
            location: employee.location ?? 'Bengaluru HQ',
            availability: employee.availability ?? 'available_now',
            available_from: employee.available_from ?? '',
            capacity_pct: employee.capacity_pct ?? 100,
          }
        : EMPTY
    );
  }, [open, employee]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = 'Name is required';
    if (!form.department) errs.department = 'Department is required';
    if (!form.designation.trim()) errs.designation = 'Job title is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { ...form, capacity_pct: Number(form.capacity_pct) || 0 };
      if (editing) await api.put(`/employees/${employee.id}`, payload);
      else await api.post('/employees', payload);
      toast?.({ type: 'success', message: editing ? 'Employee updated.' : 'Employee added.' });
      onSaved?.();
      onClose();
    } catch (err) {
      toast?.({ type: 'error', message: err.message });
      setErrors({ form: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit employee' : 'Add employee'}
      subtitle="Synthetic demo data only. No protected attributes are stored."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button onClick={submit} loading={saving}>{editing ? 'Save changes' : 'Create employee'}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" value={form.full_name} onChange={set('full_name')} error={errors.full_name} placeholder="e.g. Priya Raghavan" />
        <Input label="Job title / designation" value={form.designation} onChange={set('designation')} error={errors.designation} placeholder="e.g. Finance Analyst" />
        <Select label="Department" value={form.department} onChange={set('department')}>
          <option value="">Select department…</option>
          {(meta?.departments ?? []).map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </Select>
        <Select label="Availability" value={form.availability} onChange={set('availability')}>
          {(meta?.availability ?? []).map((a) => (
            <option key={a.value} value={a.value}>{a.label}</option>
          ))}
        </Select>
        <Input label="Location" value={form.location} onChange={set('location')} />
        <Input label="Available from" type="date" value={form.available_from} onChange={set('available_from')} hint="Optional" />
        <Input label="Capacity %" type="number" min={0} max={100} value={form.capacity_pct} onChange={set('capacity_pct')} hint="0 = fully allocated" />
        {errors.department ? <p className="text-xs text-rose-600 sm:col-span-2">{errors.department}</p> : null}
        {errors.form ? <p className="text-xs text-rose-600 sm:col-span-2">{errors.form}</p> : null}
        <button type="submit" className="hidden" aria-hidden="true" />
      </form>
    </Modal>
  );
}
