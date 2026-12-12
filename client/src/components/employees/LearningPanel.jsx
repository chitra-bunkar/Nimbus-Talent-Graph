import { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, ExternalLink, GraduationCap, PlayCircle, Sparkles } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Badge, Button, Card, CardHeader, ProgressBar } from '../ui/primitives.jsx';
import { EmptyState } from '../ui/feedback.jsx';
import { levelName } from '../../lib/format.js';

const STATUS = {
  planned: { label: 'Planned', tone: 'slate' },
  in_progress: { label: 'In progress', tone: 'amber' },
  completed: { label: 'Completed', tone: 'emerald' },
};

/**
 * Personalised learning panel. Used on the employee profile and in the
 * employee portal. All actions persist through /api/learning.
 */
export default function LearningPanel({ data, employeeId, onChange, onToast }) {
  const [busy, setBusy] = useState(null);

  const setStatus = async (resourceId, status) => {
    setBusy(resourceId);
    try {
      const existing = data.enrolled.find((e) => e.resource_id === resourceId);
      if (existing) await api.patch(`/learning/enrollments/${existing.id}`, { status });
      else await api.post('/learning/enrollments', { employee_id: employeeId, resource_id: resourceId, status });
      onToast?.({ type: 'success', message: status === 'completed' ? 'Marked as completed.' : 'Learning path updated.' });
      onChange?.();
    } catch (err) {
      onToast?.({ type: 'error', message: err.message });
    } finally {
      setBusy(null);
    }
  };

  const s = data.summary;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Mini label="Open paths" value={s.open_paths} icon={BookOpen} />
        <Mini label="In progress" value={s.in_progress} icon={PlayCircle} tone="text-amber-600" />
        <Mini label="Completed" value={s.completed} icon={CheckCircle2} tone="text-emerald-600" />
        <Mini label="Suggested hours" value={s.total_hours} icon={Clock} tone="text-sky-600" />
      </div>

      <Card>
        <CardHeader
          title="Recommended for you"
          subtitle="Derived from live project requirements, your current levels and your interests"
          icon={GraduationCap}
        />
        {data.recommendations.length === 0 ? (
          <EmptyState icon={GraduationCap} title="Nothing to recommend" message="Your skills already cover the open project requirements." />
        ) : (
          <div className="divide-y divide-ink-100">
            {data.recommendations.map((r) => (
              <div key={r.skill_id} className="p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-ink-900">{r.skill}</span>
                  <Badge tone="slate">{levelName(r.current_level)} → {levelName(r.target_level)}</Badge>
                  {r.reasons.map((reason) => (
                    <Badge key={reason.key} tone={reason.key === 'missing_skill' ? 'rose' : reason.key === 'below_level' ? 'amber' : reason.key === 'needs_verification' ? 'sky' : 'violet'}>
                      {reason.label}
                    </Badge>
                  ))}
                  <span className="ml-auto flex items-center gap-2 text-[11px] text-ink-400">
                    <span className="inline-flex items-center gap-1"><Clock size={12} /> {r.hours_total}h</span>
                    <span className="inline-flex items-center gap-1"><Sparkles size={12} /> priority {r.priority}</span>
                  </span>
                </div>
                {r.projects.length ? <p className="mt-1 text-[11px] text-ink-500">Needed for: {r.projects.join(', ')}</p> : null}

                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {r.resources.length === 0 ? (
                    <p className="text-[11px] text-ink-400">No catalogue resource for this skill yet.</p>
                  ) : (
                    r.resources.map((res) => {
                      const status = res.enrollment?.status;
                      return (
                        <div key={res.id} className="flex items-center gap-2 rounded-lg border border-ink-200 p-2">
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600"><BookOpen size={14} /></span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-ink-800">{res.title}</p>
                            <p className="truncate text-[10px] text-ink-500">{res.provider} · {res.hours}h · {res.cost_type}</p>
                          </div>
                          {status ? <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge> : null}
                          {res.url ? (
                            <a href={res.url} target="_blank" rel="noreferrer" className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-700" aria-label="Open resource">
                              <ExternalLink size={13} />
                            </a>
                          ) : null}
                          {status !== 'completed' ? (
                            <Button size="sm" variant="secondary" onClick={() => setStatus(res.id, status === 'in_progress' ? 'completed' : 'in_progress')} loading={busy === res.id}>
                              {status === 'in_progress' ? 'Complete' : 'Start'}
                            </Button>
                          ) : null}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <CardHeader title="My learning" subtitle={`${data.enrolled.length} resource(s) tracked`} icon={BookOpen} />
        {data.enrolled.length === 0 ? (
          <EmptyState icon={BookOpen} title="No learning started yet" message="Press Start on a recommended resource to track it." />
        ) : (
          <div className="divide-y divide-ink-100">
            {data.enrolled.map((e) => (
              <div key={e.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-800">{e.title}</p>
                  <p className="truncate text-[11px] text-ink-500">{e.provider} · {e.skill_name ?? 'General'} · {e.hours}h</p>
                  <ProgressBar className="mt-1.5" value={e.status === 'completed' ? 100 : e.status === 'in_progress' ? 55 : 10} tone={e.status === 'completed' ? 'emerald' : e.status === 'in_progress' ? 'amber' : 'slate'} height={5} />
                </div>
                <Badge tone={STATUS[e.status].tone}>{STATUS[e.status].label}</Badge>
                <div className="flex gap-1">
                  {e.status !== 'completed' ? (
                    <Button size="sm" variant="secondary" onClick={() => setStatus(e.resource_id, e.status === 'planned' ? 'in_progress' : 'completed')} loading={busy === e.resource_id}>
                      {e.status === 'planned' ? 'Start' : 'Complete'}
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function Mini({ label, value, icon: Icon, tone = 'text-brand-600' }) {
  return (
    <div className="card p-3">
      <Icon size={15} className={tone} />
      <p className="mt-1.5 text-xl font-semibold text-ink-900">{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-ink-400">{label}</p>
    </div>
  );
}
