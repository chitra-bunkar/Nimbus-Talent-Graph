import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Badge, Button, Card, CardHeader, Input, Select, Textarea } from '../components/ui/primitives.jsx';
import { Toast } from '../components/ui/feedback.jsx';
import { levelName } from '../lib/format.js';

const DEMO = {
  name: 'Demand Forecasting Dashboard',
  client: 'Nimbus Retail — Merchandising & Supply Chain',
  duration_weeks: 12,
  description:
    'Build a demand forecasting dashboard for Nimbus Retail to predict product demand, analyse historical sales, and display insights through an interactive dashboard. We need data engineering to consolidate sales history, a time-series forecasting approach validated by back-testing, and a React frontend with clear visualisations. Retail domain knowledge is essential to interpret seasonality and promotion effects.',
};

const emptyReq = () => ({ skill_id: '', required_level: 2, priority: 'must', weight: 1, role_name: '' });
const emptyRole = () => ({ role_name: '', headcount: 1, description: '' });

export default function ProjectIntake() {
  const navigate = useNavigate();
  const meta = useApi(() => api.get('/meta'));
  const skills = meta.data?.skills ?? [];

  const [form, setForm] = useState({ name: '', client: '', description: '', duration_weeks: 12, start_date: '' });
  const [roles, setRoles] = useState([emptyRole()]);
  const [requirements, setRequirements] = useState([emptyReq()]);
  const [extracting, setExtracting] = useState(false);
  const [extractInfo, setExtractInfo] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const updateRole = (i, patch) => setRoles((rs) => rs.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const updateReq = (i, patch) => setRequirements((rs) => rs.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  const extract = async () => {
    setError(null);
    if (form.description.trim().length < 20) return setError('Write a project description first (at least 20 characters).');
    setExtracting(true);
    try {
      const res = await api.post('/projects/extract-requirements', { description: form.description });
      setExtractInfo({ engine: res.engine, label: res.engine_label, count: res.count });
      const existing = new Set(requirements.filter((r) => r.skill_id).map((r) => Number(r.skill_id)));
      const added = res.requirements
        .filter((r) => !existing.has(r.skill_id))
        .map((r) => ({ skill_id: r.skill_id, required_level: r.required_level, priority: r.priority, weight: r.weight, role_name: r.role_name ?? '' }));
      setRequirements((rs) => [...rs.filter((r) => r.skill_id || r.role_name), ...added]);
      setToast({ type: 'success', message: `Extracted ${added.length} skill requirement(s) with the ${res.engine === 'gemini' ? 'AI + rule' : 'rule'} engine.` });
    } catch (err) {
      setError(err.message);
    } finally {
      setExtracting(false);
    }
  };

  const submit = async () => {
    setError(null);
    if (!form.name.trim()) return setError('Project name is required.');
    const reqs = requirements.filter((r) => r.skill_id).map((r) => ({ ...r, skill_id: Number(r.skill_id), required_level: Number(r.required_level), weight: Number(r.weight) }));
    if (reqs.length === 0) return setError('Add at least one required skill (or extract them from the description).');

    setSaving(true);
    try {
      const project = await api.post('/projects', {
        ...form,
        duration_weeks: Number(form.duration_weeks) || 12,
        roles: roles.filter((r) => r.role_name).map((r) => ({ ...r, headcount: Number(r.headcount) || 1 })),
        requirements: reqs,
      });
      navigate(`/projects/${project.id}/match`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div>
      <button onClick={() => navigate('/projects')} className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-ink-800">
        <ArrowLeft size={14} /> All projects
      </button>
      <PageHeader
        title="New project intake"
        subtitle="Describe the project in plain language, let the extractor propose skills, then edit everything before you submit."
        actions={
          <Button variant="secondary" onClick={() => { setForm({ ...DEMO, start_date: '2026-01-12' }); setToast({ type: 'info', message: 'Demo project loaded. Press “Extract from description”.' }); }}>
            Load demo scenario
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Project details" icon={Sparkles} />
            <div className="grid gap-4 p-4 sm:grid-cols-2">
              <Input label="Project name" value={form.name} onChange={set('name')} placeholder="e.g. Demand Forecasting Dashboard" className="sm:col-span-2" />
              <Input label="Client / business unit" value={form.client} onChange={set('client')} placeholder="e.g. Merchandising" />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Duration (weeks)" type="number" min={1} value={form.duration_weeks} onChange={set('duration_weeks')} />
                <Input label="Start date" type="date" value={form.start_date} onChange={set('start_date')} />
              </div>
              <Textarea
                label="Project description (natural language)"
                value={form.description}
                onChange={set('description')}
                className="sm:col-span-2 min-h-32"
                placeholder="What are we building, for whom, and what skills will it need?"
              />
              <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                <Button variant="secondary" onClick={extract} loading={extracting}>
                  <Wand2 size={15} /> Extract skills from description
                </Button>
                {extractInfo ? <Badge tone={extractInfo.engine === 'gemini' ? 'violet' : 'slate'}>{extractInfo.label}</Badge> : null}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Required skills"
              subtitle="Edit levels, priority and weight. Weight controls how much a skill matters in matching."
              icon={Wand2}
              action={<Button size="sm" variant="secondary" onClick={() => setRequirements((rs) => [...rs, emptyReq()])}><Plus size={14} /> Add skill</Button>}
            />
            <div className="space-y-2 p-4">
              {requirements.map((r, i) => (
                <div key={i} className="grid grid-cols-2 items-end gap-2 rounded-xl border border-ink-200 p-2.5 sm:grid-cols-12">
                  <div className="col-span-2 sm:col-span-4">
                    <Select label="Skill" value={r.skill_id} onChange={(e) => updateReq(i, { skill_id: e.target.value })}>
                      <option value="">Select…</option>
                      {skills.map((s) => <option key={s.id} value={s.id}>{s.canonical_name}</option>)}
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Select label="Level" value={r.required_level} onChange={(e) => updateReq(i, { required_level: e.target.value })}>
                      {[1, 2, 3, 4].map((l) => <option key={l} value={l}>{levelName(l)}</option>)}
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Select label="Priority" value={r.priority} onChange={(e) => updateReq(i, { priority: e.target.value })}>
                      <option value="must">Must have</option>
                      <option value="nice">Nice to have</option>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Input label="Weight" type="number" step="0.1" min="0.1" max="2" value={r.weight} onChange={(e) => updateReq(i, { weight: e.target.value })} />
                  </div>
                  <div className="flex justify-end sm:col-span-2">
                    <button onClick={() => setRequirements((rs) => rs.filter((_, idx) => idx !== i))} className="rounded-lg p-2 text-ink-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove skill">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Roles & headcount" subtitle="How many people each role needs" icon={Plus} action={<Button size="sm" variant="secondary" onClick={() => setRoles((rs) => [...rs, emptyRole()])}><Plus size={14} /></Button>} />
            <div className="space-y-2 p-4">
              {roles.map((role, i) => (
                <div key={i} className="rounded-xl border border-ink-200 p-2.5">
                  <div className="flex items-center gap-2">
                    <Input placeholder="Role name" value={role.role_name} onChange={(e) => updateRole(i, { role_name: e.target.value })} />
                    <Input type="number" min="1" value={role.headcount} onChange={(e) => updateRole(i, { headcount: e.target.value })} className="w-20" aria-label="Headcount" />
                    <button onClick={() => setRoles((rs) => rs.filter((_, idx) => idx !== i))} className="shrink-0 rounded-lg p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove role"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
              <p className="text-[11px] text-ink-400">Tip: role names are free text, but they drive the staffing and gap views.</p>
            </div>
          </Card>

          <Card className="p-4">
            <p className="text-sm font-semibold text-ink-800">Ready to match?</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-500">
              Submitting runs matching against all {60} employees and opens the ranked results.
            </p>
            {error ? <p className="mt-2 rounded-lg bg-rose-50 px-2.5 py-2 text-xs text-rose-700">{error}</p> : null}
            <Button className="mt-3 w-full justify-center" onClick={submit} loading={saving}>
              <Sparkles size={15} /> Create project &amp; run matching
            </Button>
          </Card>
        </div>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
