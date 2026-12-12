import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BriefcaseBusiness, Info, Pencil, Plus, Sparkles, Target, Trash2, UserRound } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Avatar, Badge, Button, Card, CardHeader, ProgressBar } from '../components/ui/primitives.jsx';
import { ConfirmDialog, EmptyState, ErrorState, PageSkeleton, Toast } from '../components/ui/feedback.jsx';
import { ProficiencyDots, SourceBadge } from '../components/skills/SkillBadge.jsx';
import SkillFormModal, { ExperienceFormModal } from '../components/employees/SkillFormModal.jsx';
import LearningPanel from '../components/employees/LearningPanel.jsx';
import { useSession } from '../context/SessionContext.jsx';
import { AVAILABILITY_LABELS, AVAILABILITY_TONE, shortDate } from '../lib/format.js';

export default function Portal() {
  const { currentEmployee, isHr } = useSession();
  const [toast, setToast] = useState(null);
  const [skillModal, setSkillModal] = useState({ open: false, row: null });
  const [expModal, setExpModal] = useState({ open: false, kind: 'project' });
  const [deletingSkill, setDeletingSkill] = useState(null);
  const [busy, setBusy] = useState(false);

  const id = currentEmployee?.id;
  const profile = useApi(() => api.get(`/employees/${id}`), [id], { skip: !id });
  const meta = useApi(() => api.get('/meta'));
  const opportunities = useApi(() => api.get(`/employees/${id}/opportunities`), [id], { skip: !id });
  const learning = useApi(() => api.get(`/employees/${id}/learning`), [id], { skip: !id });

  if (isHr) {
    return (
      <div>
        <PageHeader title="Employee portal" subtitle="This is the self-service view employees get." />
        <Card>
          <EmptyState
            icon={UserRound}
            title="You are in the HR view"
            message="Switch to an employee using the menu at the top right to see the portal as that person."
            action={<Link to="/employees" className="btn-secondary">Go to employees</Link>}
          />
        </Card>
      </div>
    );
  }

  if (profile.loading) return <PageSkeleton />;
  if (profile.error) return <ErrorState error={profile.error} onRetry={profile.refetch} />;

  const e = profile.data;
  const verified = e.skills.filter((s) => s.verified).length;
  const selfReported = e.skills.filter((s) => s.source_type === 'self').length;

  const removeSkill = async () => {
    setBusy(true);
    try {
      await api.del(`/employees/skills/${deletingSkill.id}`);
      setToast({ type: 'success', message: 'Skill removed from your profile.' });
      setDeletingSkill(null);
      profile.refetch();
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setBusy(false);
    }
  };

  const interest = async (projectId) => {
    try {
      await api.post(`/employees/${id}/interests`, { project_id: projectId, level: 'interested' });
      setToast({ type: 'success', message: 'Your interest has been shared with the staffing team.' });
      opportunities.refetch();
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
        <Info size={14} className="mt-0.5 shrink-0" />
        <p>
          You are viewing the portal as <b>{e.full_name}</b> ({e.designation}). Self-reported skills are clearly marked and unverified. You can correct anything inaccurate here.
        </p>
      </div>

      <PageHeader
        title="My profile"
        subtitle="Keep your skills, evidence and availability up to date so the right projects find you."
        actions={<Badge tone={AVAILABILITY_TONE[e.availability]}>{AVAILABILITY_LABELS[e.availability]}</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center p-5 text-center">
            <Avatar name={e.full_name} size={72} tone="emerald" />
            <h2 className="mt-3 text-lg font-semibold text-ink-900">{e.full_name}</h2>
            <p className="text-sm text-ink-500">{e.designation}</p>
            <p className="text-xs text-ink-400">{e.department} · {e.location}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              <Badge tone="emerald">{verified} verified</Badge>
              <Badge tone="amber">{selfReported} self-reported</Badge>
              <Badge tone="slate">{e.skills.length} total</Badge>
            </div>
            <div className="mt-4 w-full rounded-xl bg-ink-50 p-3 text-left text-xs">
              <p className="flex items-center justify-between"><span className="text-ink-500">Employee ID</span><b>{e.emp_code}</b></p>
              <p className="mt-1 flex items-center justify-between"><span className="text-ink-500">Available from</span><b>{e.available_from ? shortDate(e.available_from) : 'Now'}</b></p>
              <p className="mt-1 flex items-center justify-between"><span className="text-ink-500">Capacity</span><b>{e.capacity_pct}%</b></p>
            </div>
            <Link to="/projects" className="btn-secondary mt-3 w-full justify-center"><Target size={14} /> Browse projects</Link>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="My skills" subtitle="Add evidence or correct anything that is wrong" icon={Sparkles} action={<Button size="sm" onClick={() => setSkillModal({ open: true, row: null })}><Plus size={14} /> Add</Button>} />
            <div className="grid gap-2 p-4 sm:grid-cols-2">
              {e.skills.map((s) => (
                <div key={s.id} className={`rounded-xl border p-3 ${s.verified ? 'border-emerald-200 bg-emerald-50/30' : s.source_type === 'self' ? 'border-amber-200 bg-amber-50/20' : 'border-ink-200'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-ink-800">{s.canonical_name}</span>
                      <SourceBadge source={s.source_type} verified={s.verified} />
                    </div>
                    <div className="flex shrink-0">
                      <button onClick={() => setSkillModal({ open: true, row: s })} className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-700" aria-label="Correct skill"><Pencil size={12} /></button>
                      <button onClick={() => setDeletingSkill(s)} className="rounded p-1 text-ink-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove skill"><Trash2 size={12} /></button>
                    </div>
                  </div>
                  <div className="mt-1.5"><ProficiencyDots level={s.proficiency} /></div>
                  <p className="mt-1 text-[11px] leading-snug text-ink-500">“{s.evidence_text}”</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader title="Project experience" icon={BriefcaseBusiness} action={<Button size="sm" variant="secondary" onClick={() => setExpModal({ open: true, kind: 'project' })}><Plus size={14} /></Button>} />
              <div className="divide-y divide-ink-100">
                {e.projects.map((p) => (
                  <div key={p.id} className="p-3">
                    <p className="text-sm font-medium text-ink-800">{p.title}</p>
                    <p className="text-[11px] text-ink-500">{p.role} · {shortDate(p.end_date)}</p>
                  </div>
                ))}
                {e.projects.length === 0 ? <p className="p-4 text-center text-xs text-ink-400">No projects yet.</p> : null}
              </div>
            </Card>
            <Card>
              <CardHeader title="Certificates" icon={Award} action={<Button size="sm" variant="secondary" onClick={() => setExpModal({ open: true, kind: 'certificate' })}><Plus size={14} /></Button>} />
              <div className="divide-y divide-ink-100">
                {e.certificates.map((c) => (
                  <div key={c.id} className="p-3">
                    <p className="text-xs font-medium text-ink-800">{c.name}</p>
                    <p className="text-[11px] text-ink-500">{c.issuer}</p>
                  </div>
                ))}
                {e.certificates.length === 0 ? <p className="p-4 text-center text-xs text-ink-400">No certificates yet.</p> : null}
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader title="Projects that fit you" subtitle="Ranked by how well your skills match" icon={Target} />
            {opportunities.loading ? (
              <p className="p-6 text-sm text-ink-400">Loading…</p>
            ) : opportunities.error ? (
              <ErrorState error={opportunities.error} onRetry={opportunities.refetch} />
            ) : (
              <div className="divide-y divide-ink-100">
                {opportunities.data.opportunities.map((o) => (
                  <div key={o.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <Link to={`/projects/${o.id}`} className="text-sm font-medium text-ink-900 hover:text-brand-700">{o.name}</Link>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {o.matched.slice(0, 3).map((m) => <span key={m.skill} className="chip bg-emerald-50 text-emerald-700">{m.skill}</span>)}
                        {o.missing.slice(0, 2).map((m) => <span key={m.skill} className="chip bg-ink-100 text-ink-500">{m.skill}?</span>)}
                      </div>
                    </div>
                    <div className="w-28">
                      <div className="mb-1 flex justify-between text-[10px] text-ink-400"><span>Fit</span><span className="font-semibold text-ink-700">{o.coverage}%</span></div>
                      <ProgressBar value={o.coverage} tone={o.coverage >= 60 ? 'emerald' : o.coverage >= 35 ? 'amber' : 'rose'} height={6} />
                    </div>
                    {o.interest ? <Badge tone="emerald">Interest sent</Badge> : <Button size="sm" variant="secondary" onClick={() => interest(o.id)}>I'm interested</Button>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {learning.loading ? (
        <Card className="mt-4 p-6 text-sm text-ink-400">Building your learning recommendations…</Card>
      ) : learning.error ? (
        <Card className="mt-4"><ErrorState error={learning.error} onRetry={learning.refetch} /></Card>
      ) : learning.data ? (
        <div className="mt-4">
          <LearningPanel data={learning.data} employeeId={e.id} onChange={learning.refetch} onToast={setToast} />
        </div>
      ) : null}

      <SkillFormModal open={skillModal.open} row={skillModal.row} skillRow={skillModal.row} onClose={() => setSkillModal({ open: false, row: null })} onSaved={profile.refetch} employeeId={e.id} meta={meta.data} toast={setToast} />
      <ExperienceFormModal open={expModal.open} kind={expModal.kind} onClose={() => setExpModal({ open: false, kind: 'project' })} onSaved={profile.refetch} employeeId={e.id} toast={setToast} />
      <ConfirmDialog open={Boolean(deletingSkill)} onClose={() => setDeletingSkill(null)} onConfirm={removeSkill} loading={busy} title="Remove skill?" message={`Remove ${deletingSkill?.canonical_name ?? 'this skill'} and its evidence from your profile?`} />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
