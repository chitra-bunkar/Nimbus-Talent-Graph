import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Filter, Info, RefreshCw, Sparkles, Users } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Badge, Button, Card, SearchInput, Select } from '../components/ui/primitives.jsx';
import { EmptyState, ErrorState, PageSkeleton } from '../components/ui/feedback.jsx';
import { MatchCard, ReadinessLegend } from '../components/matching/MatchCard.jsx';
import { ProjectTabs } from './Projects.jsx';

export default function Matching() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useApi(() => api.get(`/projects/${id}/match`), [id]);
  const [role, setRole] = useState('all');
  const [query, setQuery] = useState('');
  const [hiddenOnly, setHiddenOnly] = useState(false);
  const [showLow, setShowLow] = useState(false);

  const roles = data?.roles ?? [];

  const filtered = useMemo(() => {
    if (!data) return [];
    const list = showLow ? [...data.recommended, ...data.low_fit] : data.recommended;
    return list.filter((r) => {
      if (role !== 'all' && r.best_role !== role) return false;
      if (hiddenOnly && !r.is_hidden_talent) return false;
      if (query && !`${r.employee.full_name} ${r.employee.designation} ${r.employee.department}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [data, role, query, hiddenOnly, showLow]);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const hiddenInFiltered = filtered.filter((r) => r.is_hidden_talent).length;

  return (
    <div>
      <PageHeader
        eyebrow="Intelligent matching"
        title="Ranked employee matches"
        subtitle="Ranked by skills, proficiency, evidence quality, availability and domain fit. Job titles never affect the score."
        actions={<Button variant="secondary" onClick={refetch}><RefreshCw size={15} /> Re-run</Button>}
      />
      <ProjectTabs id={id} name={data.project.name} />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card p-4"><p className="text-[10px] uppercase tracking-wide text-ink-400">Candidates scored</p><p className="text-2xl font-semibold text-ink-900">{data.total_candidates}</p></div>
        <div className="card p-4"><p className="text-[10px] uppercase tracking-wide text-ink-400">Recommended</p><p className="text-2xl font-semibold text-emerald-600">{data.recommended.length}</p></div>
        <div className="card p-4"><p className="text-[10px] uppercase tracking-wide text-ink-400">Hidden talents</p><p className="text-2xl font-semibold text-violet-600">{data.hidden_talent_count}</p></div>
        <div className="card p-4"><p className="text-[10px] uppercase tracking-wide text-ink-400">Requirements</p><p className="text-2xl font-semibold text-ink-900">{data.requirements.length}</p></div>
      </div>

      <Card className="mb-4 p-3">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="flex-1"><SearchInput value={query} onChange={setQuery} placeholder="Search candidate name, role or department…" /></div>
          <Select value={role} onChange={(e) => setRole(e.target.value)} className="lg:w-64" aria-label="Filter by role">
            <option value="all">All roles</option>
            {roles.map((r) => <option key={r.id} value={r.role_name}>{r.role_name}</option>)}
          </Select>
          <label className="flex items-center gap-2 rounded-xl border border-ink-200 px-3 py-2 text-sm text-ink-600">
            <input type="checkbox" checked={hiddenOnly} onChange={(e) => setHiddenOnly(e.target.checked)} className="h-4 w-4 rounded border-ink-300 text-violet-600 focus:ring-violet-500" />
            <Sparkles size={14} className="text-violet-500" /> Hidden talent only
          </label>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <ReadinessLegend />
          <label className="flex items-center gap-1.5 text-xs text-ink-500">
            <input type="checkbox" checked={showLow} onChange={(e) => setShowLow(e.target.checked)} className="h-3.5 w-3.5 rounded border-ink-300" />
            Include low-fit candidates
          </label>
        </div>
      </Card>

      <div className="mb-2 flex items-center gap-2 text-xs text-ink-500">
        <Filter size={13} /> {filtered.length} candidate(s) shown · {hiddenInFiltered} hidden talent
        {role !== 'all' ? <Badge tone="indigo">{role}</Badge> : null}
      </div>

      {filtered.length === 0 ? (
        <Card><EmptyState icon={Users} title="No candidates match these filters" message="Try a different role or clear the hidden-talent filter." /></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((r, i) => (
            <MatchCard key={r.employee.id} result={r} defaultOpen={i === 0} />
          ))}
        </div>
      )}

      <Card className="mt-4 p-4">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-500"><Info size={13} /> How the score works</p>
        <div className="grid gap-2 text-[11px] text-ink-500 sm:grid-cols-5">
          <div className="rounded-lg bg-ink-50 p-2"><span className="font-semibold text-ink-700">40%</span><br />Skill coverage</div>
          <div className="rounded-lg bg-ink-50 p-2"><span className="font-semibold text-ink-700">25%</span><br />Proficiency fit</div>
          <div className="rounded-lg bg-ink-50 p-2"><span className="font-semibold text-ink-700">20%</span><br />Evidence quality</div>
          <div className="rounded-lg bg-ink-50 p-2"><span className="font-semibold text-ink-700">10%</span><br />Availability</div>
          <div className="rounded-lg bg-ink-50 p-2"><span className="font-semibold text-ink-700">5%</span><br />Domain fit</div>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-ink-400">
          The “hidden talent” badge adds no points. It appears when a must-have skill is strongly evidenced (project or certificate) outside the department's expected skill profile. AI recommends; a manager decides.
        </p>
      </Card>
    </div>
  );
}
