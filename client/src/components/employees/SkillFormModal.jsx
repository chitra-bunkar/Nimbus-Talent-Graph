import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { Button, Input, Select, Textarea } from '../ui/primitives.jsx';
import { Modal } from '../ui/feedback.jsx';

export default function SkillFormModal({ open, onClose, onSaved, employeeId, meta, skillRow, toast }) {
  const [form, setForm] = useState({ skill_id: '', proficiency: 2, source_type: 'self', evidence_text: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const editing = Boolean(skillRow);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(
      skillRow
        ? { skill_id: skillRow.skill_id, proficiency: skillRow.proficiency, source_type: skillRow.source_type, evidence_text: skillRow.evidence_text }
        : { skill_id: '', proficiency: 2, source_type: 'self', evidence_text: '' }
    );
  }, [open, skillRow]);

  const submit = async () => {
    setError(null);
    if (!editing && !form.skill_id) return setError('Choose a skill.');
    if (form.evidence_text.trim().length < 10) return setError('Evidence is required (at least 10 characters). No skill without evidence.');
    setSaving(true);
    try {
      const payload = { ...form, proficiency: Number(form.proficiency) };
      if (editing) await api.patch(`/employees/skills/${skillRow.id}`, payload);
      else await api.post(`/employees/${employeeId}/skills`, payload);
      toast?.({ type: 'success', message: editing ? 'Skill updated.' : 'Skill added with evidence.' });
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit skill' : 'Add skill'}
      subtitle="Every skill needs evidence. Self-reported skills are clearly labelled and unverified."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button onClick={submit} loading={saving}>{editing ? 'Save' : 'Add skill'}</Button>
        </>
      }
    >
      <div className="grid gap-4">
        <Select label="Skill" value={form.skill_id} onChange={(e) => setForm((f) => ({ ...f, skill_id: e.target.value }))} disabled={editing}>
          <option value="">Select a skill…</option>
          {(meta?.skills ?? []).map((s) => (
            <option key={s.id} value={s.id}>{s.canonical_name}</option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-4">
          <Select label="Proficiency" value={form.proficiency} onChange={(e) => setForm((f) => ({ ...f, proficiency: e.target.value }))}>
            <option value={1}>1 · Beginner</option>
            <option value={2}>2 · Intermediate</option>
            <option value={3}>3 · Advanced</option>
            <option value={4}>4 · Expert</option>
          </Select>
          <Select label="Source" value={form.source_type} onChange={(e) => setForm((f) => ({ ...f, source_type: e.target.value }))}>
            {(meta?.sources ?? []).map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </Select>
        </div>
        <Textarea
          label="Evidence"
          value={form.evidence_text}
          onChange={(e) => setForm((f) => ({ ...f, evidence_text: e.target.value }))}
          placeholder="e.g. Store-Level Sales Forecasting Model — built the Python pipeline for 14 stores (92% accuracy)."
          hint="Describe where this skill was demonstrated: project, certificate name, manager review…"
        />
        {form.source_type === 'certificate' || form.source_type === 'manager' ? (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">This will be marked as <strong>verified</strong> because it comes from a certificate or manager review.</p>
        ) : (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">This will be stored as <strong>unverified</strong>. It is still shown, but ranked lower when matching.</p>
        )}
        {error ? <p className="text-xs text-rose-600">{error}</p> : null}
      </div>
    </Modal>
  );
}

export function ExperienceFormModal({ open, onClose, onSaved, employeeId, kind, toast }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const isProject = kind === 'project';

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(isProject ? { title: '', role: '', description: '', technologies: '', start_date: '', end_date: '', outcome: '' } : { name: '', issuer: '', issued_on: '', skills_covered: '' });
  }, [open, kind, isProject]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setError(null);
    if (isProject && !form.title.trim()) return setError('Project title is required.');
    if (!isProject && !form.name.trim()) return setError('Certificate name is required.');
    setSaving(true);
    try {
      await api.post(`/employees/${employeeId}/${isProject ? 'projects' : 'certificates'}`, form);
      toast?.({ type: 'success', message: isProject ? 'Project experience added.' : 'Certificate added.' });
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isProject ? 'Add project experience' : 'Add certificate'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button onClick={submit} loading={saving}>Add</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {isProject ? (
          <>
            <Input label="Project title" value={form.title} onChange={set('title')} className="sm:col-span-2" />
            <Input label="Your role" value={form.role} onChange={set('role')} />
            <Input label="Technologies" value={form.technologies} onChange={set('technologies')} placeholder="Python, SQL, Power BI" />
            <Input label="Start date" type="date" value={form.start_date} onChange={set('start_date')} />
            <Input label="End date" type="date" value={form.end_date} onChange={set('end_date')} />
            <Textarea label="Description" value={form.description} onChange={set('description')} className="sm:col-span-2" placeholder="What did you build and what was the impact?" />
            <Input label="Outcome" value={form.outcome} onChange={set('outcome')} className="sm:col-span-2" placeholder="e.g. Forecast accuracy 71% → 92%" />
          </>
        ) : (
          <>
            <Input label="Certificate name" value={form.name} onChange={set('name')} className="sm:col-span-2" />
            <Input label="Issuer" value={form.issuer} onChange={set('issuer')} placeholder="e.g. Google" />
            <Input label="Issued on" type="date" value={form.issued_on} onChange={set('issued_on')} />
            <Input label="Skills covered" value={form.skills_covered} onChange={set('skills_covered')} className="sm:col-span-2" placeholder="SQL, Data Visualization" />
          </>
        )}
        {error ? <p className="text-xs text-rose-600 sm:col-span-2">{error}</p> : null}
      </div>
    </Modal>
  );
}
