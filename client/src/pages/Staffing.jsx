import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, ClipboardCheck, ShieldCheck, UserPlus, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Avatar, Badge, Button, Card, CardHeader } from '../components/ui/primitives.jsx';
import { EmptyState, ErrorState, PageSkeleton, Toast } from '../components/ui/feedback.jsx';
import { ProjectTabs } from './Projects.jsx';
import { ProgressRing } from '../components/ui/ProgressRing.jsx';
import { FILL_TYPE } from '../lib/format.js';

const alreadyProposed = (assignments, employeeId) =>
  assignments.some((a) => a.employee_id === employeeId && (a.status === 'proposed' || a.status === 'approved'));

export default function Staffing() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useApi(() => api.get(`/projects/${id}/staffing`), [id]);
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(null);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const propose = async (role, candidate) => {
    setBusy(`propose-${candidate.employee_id}`);
    try {
      await api.post('/assignments', {
        project_id: Number(id),
        employee_id: candidate.employee_id,
        role_name: role.role_name,
        fill_type: role.fill_type,
        match_score: candidate.score,
      });
      setToast({ type: 'success', message: `${candidate.name ?? 'Candidate'} proposed for ${role.role_name}. A manager must approve it.` });
      refetch();
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setBusy(null);
    }
  };

  const decide = async (assignment, status) => {
    setBusy(`${status}-${assignment.id}`);
    try {
      await api.patch(`/assignments/${assignment.id}`, { status, approved_by: 'HR Manager' });
      setToast({ type: 'success', message: status === 'approved' ? 'Assignment approved by the manager.' : 'Assignment rejected.' });
      refetch();
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setBusy(null);
    }
  };

  const approved = data.assignments.filter((a) => a.status === 'approved');
  const proposed = data.assignments.filter((a) => a.status === 'proposed');

  return (
    <div>
      <PageHeader
        eyebrow="Final project staffing"
        title="Fill the team, with a human in the loop"
        subtitle="AI proposes assignments. Nothing is final until a manager approves it."
      />
      <ProjectTabs id={id} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Fill rate" icon={ClipboardCheck} />
          <div className="flex flex-col items-center gap-2 p-5">
            <ProgressRing value={data.internal_fill_rate} size={132} stroke={11} tone={data.internal_fill_rate >= 70 ? 'emerald' : data.internal_fill_rate >= 40 ? 'amber' : 'rose'} sublabel="internal fill" />
            <div className="grid w-full grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><p className="font-semibold">{data.internal_positions}</p><p className="text-[10px]">internal</p></div>
              <div className="rounded-lg bg-rose-50 p-2 text-rose-700"><p className="font-semibold">{data.hire_positions}</p><p className="text-[10px]">external</p></div>
            </div>
            <p className="text-center text-[11px] text-ink-400">of {data.total_positions} requested positions</p>
            <div className="mt-1 w-full space-y-1 text-[11px] text-ink-500">
              <div className="flex justify-between"><span>Ready internally</span><b className="text-emerald-600">{data.ready_positions}</b></div>
              <div className="flex justify-between"><span>Needs a move</span><b className="text-sky-600">{data.move_positions}</b></div>
              <div className="flex justify-between"><span>Needs training</span><b className="text-amber-600">{data.train_positions}</b></div>
              <div className="flex justify-between"><span>External hire</span><b className="text-rose-600">{data.hire_positions}</b></div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Role-by-role plan" subtitle="Where each role can be filled from" icon={ShieldCheck} />
          <div className="divide-y divide-ink-100">
            {data.roles.map((r) => {
              const fill = FILL_TYPE[r.fill_type] ?? FILL_TYPE.ready;
              return (
                <div key={r.role_name} className="p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-ink-900">{r.role_name}</span>
                    <Badge tone="indigo">{r.headcount} position(s)</Badge>
                    <Badge tone={fill.tone}>{fill.label}</Badge>
                  </div>
                  {r.description ? <p className="mt-0.5 text-[11px] text-ink-500">{r.description}</p> : null}
                  {r.blocking_skills?.length ? <p className="mt-1.5 text-[11px] text-rose-600">Blocked by: {r.blocking_skills.join(', ')} → external hire recommended.</p> : null}
                  {r.train_skills?.length ? <p className="mt-1.5 text-[11px] text-amber-600">Training would close: {r.train_skills.join(', ')}.</p> : null}
                  {r.move_skills?.length ? <p className="mt-1.5 text-[11px] text-sky-600">Internal move could close: {r.move_skills.join(', ')}.</p> : null}

                  {r.top_candidates?.length ? (
                    <div className="mt-2 space-y-1.5">
                      {r.top_candidates.map((c) => (
                        <div key={c.employee_id} className="flex items-center gap-2 rounded-lg border border-ink-200 p-2">
                          <Avatar name={c.name ?? 'Employee'} size={24} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-ink-800">{c.name ?? `Employee #${c.employee_id}`}</p>
                            <p className="truncate text-[10px] text-ink-500">
                              {c.designation} · {c.department}
                              {c.missing?.length ? ` · missing: ${c.missing.join(', ')}` : ' · covers requirements'}
                            </p>
                          </div>
                          <Badge tone={c.score >= 80 ? 'emerald' : c.score >= 65 ? 'sky' : 'amber'}>{Math.round(c.score)}%</Badge>
                          {alreadyProposed(data.assignments, c.employee_id) ? (
                            <Badge tone="slate">Proposed</Badge>
                          ) : (
                            <Button size="sm" variant="secondary" onClick={() => propose(r, c)} loading={busy === `propose-${c.employee_id}`}>
                              <UserPlus size={12} /> Propose
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-[11px] text-ink-400">No internal candidate for this role yet.</p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Assignments for manager review" subtitle={`${proposed.length} awaiting approval · ${approved.length} approved`} icon={ClipboardCheck} />
        {data.assignments.length === 0 ? (
          <EmptyState title="No assignments proposed yet" message="Propose a candidate above, then approve or reject it here." />
        ) : (
          <div className="divide-y divide-ink-100">
            {data.assignments.map((a) => (
              <div key={a.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                <Avatar name={a.full_name} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-900">{a.full_name}</p>
                  <p className="truncate text-[11px] text-ink-500">
                    {a.designation} · {a.department} → <span className="font-medium text-ink-700">{a.role_name}</span>
                  </p>
                </div>
                <Badge tone={FILL_TYPE[a.fill_type]?.tone ?? 'slate'}>{FILL_TYPE[a.fill_type]?.label ?? a.fill_type}</Badge>
                {a.match_score ? <Badge tone="slate">{Math.round(a.match_score)}% match</Badge> : null}
                <Badge tone={a.status === 'approved' ? 'emerald' : a.status === 'rejected' ? 'rose' : 'amber'}>{a.status}</Badge>
                {a.status === 'proposed' ? (
                  <div className="flex gap-1">
                    <Button size="sm" onClick={() => decide(a, 'approved')} loading={busy === `approved-${a.id}`}><Check size={13} /> Approve</Button>
                    <Button size="sm" variant="ghost" onClick={() => decide(a, 'rejected')} loading={busy === `rejected-${a.id}`}><X size={13} /> Reject</Button>
                  </div>
                ) : a.status === 'approved' ? (
                  <span className="text-[11px] text-ink-400">by {a.approved_by}</span>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
