import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, LayoutGrid, Pencil, Rows3, Trash2, UserPlus, Users } from 'lucide-react';
import { api, qs } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Avatar, Badge, Button, Card, SearchInput, Select } from '../components/ui/primitives.jsx';
import { ConfirmDialog, EmptyState, ErrorState, PageSkeleton, Toast } from '../components/ui/feedback.jsx';
import EmployeeFormModal from '../components/employees/EmployeeFormModal.jsx';
import { AVAILABILITY_LABELS, AVAILABILITY_TONE } from '../lib/format.js';

export default function Employees() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [department, setDepartment] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [skill, setSkill] = useState('all');
  const [category, setCategory] = useState('all');
  const [minLevel, setMinLevel] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState('name');
  const [view, setView] = useState('grid');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const meta = useApi(() => api.get('/meta'));
  const list = useApi(
    () => api.get(`/employees${qs({ q, department, availability, skill, category, min_level: minLevel, verified: verifiedOnly ? '1' : '', sort })}`),
    [q, department, availability, skill, category, minLevel, verifiedOnly, sort]
  );

  const clearAll = () => {
    applySearch('');
    setDepartment('all');
    setAvailability('all');
    setSkill('all');
    setCategory('all');
    setMinLevel('');
    setVerifiedOnly(false);
    setSort('name');
  };
  const activeCount = [q, department !== 'all', availability !== 'all', skill !== 'all', category !== 'all', minLevel, verifiedOnly].filter(Boolean).length;

  const applySearch = (value) => {
    setQ(value);
    const next = new URLSearchParams(params);
    if (value) next.set('q', value);
    else next.delete('q');
    setParams(next, { replace: true });
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.del(`/employees/${deleting.id}`);
      setToast({ type: 'success', message: `${deleting.full_name} removed.` });
      setDeleting(null);
      list.refetch();
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Employees"
        subtitle="Every profile with its skills, proficiency, evidence and availability."
        actions={
          <Button onClick={() => { setEditing(null); setFormOpen(true); }}>
            <UserPlus size={15} /> Add employee
          </Button>
        }
      />

      <Card className="mb-4 p-3">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end">
          <div className="flex-1"><SearchInput value={q} onChange={applySearch} placeholder="Search by name, role, department or ID…" /></div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:w-[520px]">
            <Select value={department} onChange={(e) => setDepartment(e.target.value)} aria-label="Department">
              <option value="all">All departments</option>
              {(meta.data?.departments ?? []).map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
            <Select value={availability} onChange={(e) => setAvailability(e.target.value)} aria-label="Availability">
              <option value="all">Any availability</option>
              {(meta.data?.availability ?? []).map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </Select>
            <Select value={skill} onChange={(e) => setSkill(e.target.value)} aria-label="Skill">
              <option value="all">Any skill</option>
              {(meta.data?.skills ?? []).map((s) => <option key={s.id} value={s.id}>{s.canonical_name}</option>)}
            </Select>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-ink-200 p-0.5">
            <button onClick={() => setView('grid')} className={`rounded-lg p-1.5 ${view === 'grid' ? 'bg-brand-50 text-brand-600' : 'text-ink-400 hover:text-ink-600'}`} aria-label="Card view"><LayoutGrid size={16} /></button>
            <button onClick={() => setView('table')} className={`rounded-lg p-1.5 ${view === 'table' ? 'bg-brand-50 text-brand-600' : 'text-ink-400 hover:text-ink-600'}`} aria-label="Table view"><Rows3 size={16} /></button>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-ink-100 pt-2">
          <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-ink-400 sm:block">Advanced</span>
          <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Skill category" className="w-auto min-w-36 flex-1 sm:flex-none">
            <option value="all">Any category</option>
            {Object.entries(meta.data?.categories ?? {}).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </Select>
          <Select value={minLevel} onChange={(e) => setMinLevel(e.target.value)} aria-label="Minimum proficiency" className="w-auto min-w-32 flex-1 sm:flex-none">
            <option value="">Any level</option>
            <option value="2">Intermediate+</option>
            <option value="3">Advanced+</option>
            <option value="4">Expert only</option>
          </Select>
          <label className="flex items-center gap-1.5 rounded-xl border border-ink-200 px-2.5 py-2 text-xs text-ink-600">
            <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="h-3.5 w-3.5 rounded border-ink-300 text-emerald-600 focus:ring-emerald-500" />
            Verified only
          </label>
          <Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by" className="w-auto min-w-32 flex-1 sm:flex-none">
            <option value="name">Sort: name</option>
            <option value="skills">Sort: most skills</option>
            <option value="verified">Sort: most verified</option>
            <option value="availability">Sort: availability</option>
          </Select>
          {activeCount > 0 ? (
            <button onClick={clearAll} className="ml-auto text-xs font-medium text-brand-600 hover:underline">
              Clear all ({activeCount})
            </button>
          ) : null}
        </div>
      </Card>

      {list.loading ? (
        <PageSkeleton />
      ) : list.error ? (
        <Card><ErrorState error={list.error} onRetry={list.refetch} /></Card>
      ) : list.data.employees.length === 0 ? (
        <Card><EmptyState icon={Users} title="No employees match those filters" message="Try clearing the search or filters." action={<Button variant="secondary" onClick={clearAll}>Clear filters</Button>} /></Card>
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.data.employees.map((e) => (
            <Card key={e.id} className="card-hover flex flex-col p-4">
              <div className="flex items-start gap-3">
                <Avatar name={e.full_name} size={42} tone={e.availability === 'fully_allocated' ? 'amber' : 'brand'} />
                <div className="min-w-0 flex-1">
                  <Link to={`/employees/${e.id}`} className="block truncate font-semibold text-ink-900 hover:text-brand-700">{e.full_name}</Link>
                  <p className="truncate text-xs text-ink-500">{e.designation}</p>
                  <p className="truncate text-[11px] text-ink-400">{e.department} · {e.emp_code}</p>
                </div>
                <div className="flex shrink-0 items-center">
                  <button onClick={() => { setEditing(e); setFormOpen(true); }} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700" aria-label="Edit"><Pencil size={14} /></button>
                  <button onClick={() => setDeleting(e)} className="rounded-lg p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Badge tone={AVAILABILITY_TONE[e.availability]}>{AVAILABILITY_LABELS[e.availability]}</Badge>
                <Badge tone="slate">{e.skill_count} skills</Badge>
                {e.verified_count ? <Badge tone="emerald">{e.verified_count} verified</Badge> : null}
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {e.top_skills.map((s) => (
                  <span key={`${s.skill_id}-${s.source_type}`} className="chip bg-ink-100 text-ink-600">{s.canonical_name}</span>
                ))}
                {e.skill_count > e.top_skills.length ? <span className="chip text-ink-400">+{e.skill_count - e.top_skills.length}</span> : null}
              </div>
              <Link to={`/employees/${e.id}`} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
                View profile <ArrowRight size={13} />
              </Link>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-4 py-2.5">Employee</th>
                  <th className="px-4 py-2.5">Department</th>
                  <th className="px-4 py-2.5">Skills</th>
                  <th className="px-4 py-2.5">Availability</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {list.data.employees.map((e) => (
                  <tr key={e.id} className="hover:bg-ink-50/60">
                    <td className="px-4 py-2.5">
                      <Link to={`/employees/${e.id}`} className="flex items-center gap-2.5">
                        <Avatar name={e.full_name} size={30} />
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-ink-800">{e.full_name}</span>
                          <span className="block truncate text-[11px] text-ink-400">{e.designation}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-ink-600">{e.department}</td>
                    <td className="px-4 py-2.5"><Badge tone="slate">{e.skill_count}</Badge> {e.verified_count ? <Badge tone="emerald">{e.verified_count} verified</Badge> : null}</td>
                    <td className="px-4 py-2.5"><Badge tone={AVAILABILITY_TONE[e.availability]}>{AVAILABILITY_LABELS[e.availability]}</Badge></td>
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => { setEditing(e); setFormOpen(true); }} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700" aria-label="Edit"><Pencil size={14} /></button>
                        <button onClick={() => setDeleting(e)} className="rounded-lg p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <p className="mt-3 text-xs text-ink-400">Showing {list.data?.total ?? 0} employee(s). All data is fictional and synthetic.</p>

      <EmployeeFormModal open={formOpen} onClose={() => setFormOpen(false)} onSaved={list.refetch} employee={editing} meta={meta.data} toast={setToast} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={busy}
        title="Remove employee?"
        message={`This deletes ${deleting?.full_name ?? 'this employee'} along with their skills, projects and certificates. This cannot be undone.`}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
