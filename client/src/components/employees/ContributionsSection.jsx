import { useState } from 'react';
import { Award, BriefcaseBusiness, Clock, Plus, Star, Trash2, TrendingUp } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Badge, Button, Card, CardHeader, Input, Select, Textarea } from '../ui/primitives.jsx';
import { EmptyState } from '../ui/feedback.jsx';
import { shortDate } from '../../lib/format.js';

const RECOGNITION = {
  award: { label: 'Award', tone: 'violet' },
  manager: { label: 'Manager', tone: 'emerald' },
  client: { label: 'Client', tone: 'sky' },
  peer: { label: 'Peer', tone: 'slate' },
};

const EMPTY = { title: '', role: '', project_ref: '', description: '', impact_metric: '', impact_value: '', hours: '', recognition: '', start_date: '', end_date: '', artifact_url: '' };

export default function ContributionsSection({ contributions = [], employeeId, onChange, onToast }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setError(null);
    if (!form.title.trim()) return setError('Give the contribution a title.');
    setSaving(true);
    try {
      await api.post(`/employees/${employeeId}/contributions`, { ...form, hours: form.hours ? Number(form.hours) : null });
      onToast?.({ type: 'success', message: 'Contribution logged.' });
      setForm(EMPTY);
      setOpen(false);
      onChange?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    try {
      await api.del(`/employees/contributions/${id}`);
      onToast?.({ type: 'success', message: 'Contribution removed.' });
      onChange?.();
    } catch (err) {
      onToast?.({ type: 'error', message: err.message });
    }
  };

  const totalHours = contributions.reduce((s, c) => s + (c.hours ?? 0), 0);

  return (
    <Card>
      <CardHeader
        title="Contributions"
        subtitle={`${contributions.length} logged · ${totalHours} hours · what this person actually delivered`}
        icon={TrendingUp}
        action={<Button size="sm" variant="secondary" onClick={() => setOpen((o) => !o)}><Plus size={14} /> Log</Button>}
      />

      {open ? (
        <div className="grid gap-3 border-b border-ink-100 bg-ink-50/50 p-4 sm:grid-cols-2">
          <Input label="Title" value={form.title} onChange={set('title')} className="sm:col-span-2" placeholder="e.g. Built the store-level forecast model" />
          <Input label="Your role" value={form.role} onChange={set('role')} />
          <Input label="Project / reference" value={form.project_ref} onChange={set('project_ref')} />
          <Input label="Impact metric" value={form.impact_metric} onChange={set('impact_metric')} placeholder="e.g. Forecast accuracy" />
          <Input label="Impact value" value={form.impact_value} onChange={set('impact_value')} placeholder="e.g. 71% → 92%" />
          <Input label="Hours" type="number" min="0" value={form.hours} onChange={set('hours')} />
          <Select label="Recognition" value={form.recognition} onChange={set('recognition')}>
            <option value="">None</option>
            <option value="peer">Peer</option>
            <option value="manager">Manager</option>
            <option value="client">Client</option>
            <option value="award">Award</option>
          </Select>
          <Input label="Start date" type="date" value={form.start_date} onChange={set('start_date')} />
          <Input label="End date" type="date" value={form.end_date} onChange={set('end_date')} />
          <Textarea label="Description" value={form.description} onChange={set('description')} className="sm:col-span-2" placeholder="What did you do, and why did it matter?" />
          {error ? <p className="text-xs text-rose-600 sm:col-span-2">{error}</p> : null}
          <div className="flex gap-2 sm:col-span-2">
            <Button onClick={submit} loading={saving}>Save contribution</Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </div>
      ) : null}

      {contributions.length === 0 ? (
        <EmptyState icon={BriefcaseBusiness} title="No contributions logged" message="Log what someone delivered on a project, with the impact it had." />
      ) : (
        <div className="divide-y divide-ink-100">
          {contributions.map((c) => (
            <div key={c.id} className="group p-4">
              <div className="flex flex-wrap items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink-900">{c.title}</p>
                  <p className="text-[11px] text-ink-500">
                    {c.role}{c.project_ref ? ` · ${c.project_ref}` : ''} · {shortDate(c.start_date)}{c.end_date ? ` – ${shortDate(c.end_date)}` : ''}
                  </p>
                </div>
                {c.recognition ? <Badge tone={RECOGNITION[c.recognition]?.tone ?? 'slate'} icon={Award}>{RECOGNITION[c.recognition]?.label ?? c.recognition}</Badge> : null}
                <button onClick={() => remove(c.id)} className="rounded p-1 text-ink-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100" aria-label="Delete contribution">
                  <Trash2 size={13} />
                </button>
              </div>
              {c.description ? <p className="mt-1 text-xs leading-relaxed text-ink-600">{c.description}</p> : null}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {c.impact_metric || c.impact_value ? (
                  <Badge tone="emerald" icon={Star}>{c.impact_metric ? `${c.impact_metric}: ` : ''}{c.impact_value}</Badge>
                ) : null}
                {c.hours ? <Badge tone="slate" icon={Clock}>{c.hours}h</Badge> : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
