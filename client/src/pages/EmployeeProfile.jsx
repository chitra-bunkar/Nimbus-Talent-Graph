import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BriefcaseBusiness,
  CalendarCheck,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import { Avatar, Badge, Button, Card, CardHeader, ProgressBar } from '../components/ui/primitives.jsx';
import { ConfirmDialog, EmptyState, ErrorState, PageSkeleton, Toast } from '../components/ui/feedback.jsx';
import { ProficiencyDots, SourceBadge } from '../components/skills/SkillBadge.jsx';
import SkillFormModal, { ExperienceFormModal } from '../components/employees/SkillFormModal.jsx';
import EmployeeFormModal from '../components/employees/EmployeeFormModal.jsx';
import IntelligencePanel from '../components/employees/IntelligencePanel.jsx';
import LearningPanel from '../components/employees/LearningPanel.jsx';
import ContributionsSection from '../components/employees/ContributionsSection.jsx';
import { AVAILABILITY_LABELS, AVAILABILITY_TONE, shortDate } from '../lib/format.js';

const TABS = ['Overview', 'Skills', 'Intelligence', 'Learning', 'Projects & certificates', 'Opportunities'];

export default function EmployeeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('Overview');
  const [toast, setToast] = useState(null);
  const [skillModal, setSkillModal] = useState({ open: false, row: null });
  const [expModal, setExpModal] = useState({ open: false, kind: 'project' });
  const [editOpen, setEditOpen] = useState(false);
  const [deletingSkill, setDeletingSkill] = useState(null);
  const [busy, setBusy] = useState(false);

  const profile = useApi(() => api.get(`/employees/${id}`), [id]);
  const meta = useApi(() => api.get('/meta'));
  const opportunities = useApi(() => api.get(`/employees/${id}/opportunities`), [id], { skip: tab !== 'Opportunities' });
  const intelligence = useApi(() => api.get(`/employees/${id}/intelligence`), [id], { skip: tab !== 'Intelligence' });
  const learning = useApi(() => api.get(`/employees/${id}/learning`), [id], { skip: tab !== 'Learning' });

  if (profile.loading) return <PageSkeleton />;
  if (profile.error) return <ErrorState error={profile.error} onRetry={profile.refetch} />;

  const e = profile.data;
  const verified = e.skills.filter((s) => s.verified).length;
  const selfReported = e.skills.filter((s) => s.source_type === 'self').length;

  const removeSkill = async () => {
    setBusy(true);
    try {
      await api.del(`/employees/skills/${deletingSkill.id}`);
      setToast({ type: 'success', message: 'Skill removed.' });
      setDeletingSkill(null);
      profile.refetch();
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setBusy(false);
    }
  };

  const expressInterest = async (projectId) => {
    try {
      await api.post(`/employees/${id}/interests`, { project_id: projectId, level: 'interested' });
      setToast({ type: 'success', message: 'Interest recorded.' });
      opportunities.refetch();
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    }
  };

  return (
    <div>
      <button onClick={() => navigate(-1)} className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-ink-800">
        <ArrowLeft size={14} /> Back
      </button>

      <Card className="overflow-hidden">
        <div className="relative bg-gradient-to-r from-brand-600 via-brand-500 to-violet-500 px-5 pb-14 pt-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2 text-white/90">
              <Sparkles size={15} />
              <span className="text-xs font-semibold uppercase tracking-widest">Employee profile</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditOpen(true)} className="rounded-lg bg-white/15 p-2 text-white backdrop-blur hover:bg-white/25" aria-label="Edit employee">
                <Pencil size={15} />
              </button>
            </div>
          </div>
        </div>
        <div className="-mt-10 px-5 pb-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="rounded-full ring-4 ring-white">
                <Avatar name={e.full_name} size={76} tone="brand" />
              </div>
              <div className="pb-1">
                <h1 className="text-xl font-semibold text-ink-900">{e.full_name}</h1>
                <p className="text-sm text-ink-600">{e.designation} · {e.department}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <Badge tone={AVAILABILITY_TONE[e.availability]}>{AVAILABILITY_LABELS[e.availability]}</Badge>
                  <Badge tone="slate">{e.emp_code}</Badge>
                  <Badge tone="emerald">{verified} verified</Badge>
                  <Badge tone="amber">{selfReported} self-reported</Badge>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 pb-1 text-xs text-ink-500">
              <span className="inline-flex items-center gap-1"><Mail size={13} /> {e.email}</span>
              <span className="inline-flex items-center gap-1"><MapPin size={13} /> {e.location}</span>
              <span className="inline-flex items-center gap-1"><CalendarCheck size={13} /> {e.available_from ? `From ${shortDate(e.available_from)}` : 'No date set'}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto border-t border-ink-100 px-3">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition ${tab === t ? 'border-brand-500 text-brand-700' : 'border-transparent text-ink-500 hover:text-ink-800'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </Card>

      <div className="mt-4">
        {tab === 'Overview' ? (
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader title="Skills snapshot" subtitle={`${e.skills.length} skill records · ${verified} verified`} icon={Sparkles} action={<Button size="sm" variant="secondary" onClick={() => setSkillModal({ open: true, row: null })}><Plus size={14} /> Add</Button>} />
              <div className="space-y-2 p-4">
                {e.skills.slice(0, 6).map((s) => (
                  <div key={s.id} className="rounded-xl border border-ink-200 p-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-medium text-ink-800">{s.canonical_name}</span>
                      <ProficiencyDots level={s.proficiency} size={6} />
                      <SourceBadge source={s.source_type} verified={s.verified} />
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink-500">“{s.evidence_text}”</p>
                  </div>
                ))}
                {e.skills.length > 6 ? <button onClick={() => setTab('Skills')} className="text-xs font-medium text-brand-600 hover:underline">View all {e.skills.length} skills →</button> : null}
              </div>
            </Card>
            <div className="space-y-4">
              <Card>
                <CardHeader title="Experience" subtitle={`${e.projects.length} project(s)`} icon={BriefcaseBusiness} />
                <div className="divide-y divide-ink-100">
                  {e.projects.map((p) => (
                    <div key={p.id} className="p-4">
                      <p className="text-sm font-medium text-ink-800">{p.title}</p>
                      <p className="text-[11px] text-ink-500">{p.role} · {shortDate(p.start_date)} – {shortDate(p.end_date)}</p>
                      {p.outcome ? <Badge tone="emerald" className="mt-1.5">{p.outcome}</Badge> : null}
                    </div>
                  ))}
                  {e.projects.length === 0 ? <p className="px-4 py-6 text-center text-xs text-ink-400">No projects recorded.</p> : null}
                </div>
              </Card>
              <Card>
                <CardHeader title="Certificates" subtitle={`${e.certificates.length} on file`} icon={Award} />
                <div className="divide-y divide-ink-100">
                  {e.certificates.map((c) => (
                    <div key={c.id} className="p-3">
                      <p className="text-xs font-medium text-ink-800">{c.name}</p>
                      <p className="text-[11px] text-ink-500">{c.issuer} · {shortDate(c.issued_on)}</p>
                    </div>
                  ))}
                  {e.certificates.length === 0 ? <p className="px-4 py-6 text-center text-xs text-ink-400">No certificates recorded.</p> : null}
                </div>
              </Card>
            </div>
          </div>
        ) : null}

        {tab === 'Skills' ? (
          <Card>
            <CardHeader
              title="All skills & evidence"
              subtitle="Verified = certificate or manager review. Everything else is shown as unverified."
              icon={Sparkles}
              action={<Button size="sm" onClick={() => setSkillModal({ open: true, row: null })}><Plus size={14} /> Add skill</Button>}
            />
            <div className="grid gap-2 p-4 sm:grid-cols-2">
              {e.skills.map((s) => (
                <div key={s.id} className={`rounded-xl border p-3 ${s.verified ? 'border-emerald-200 bg-emerald-50/30' : 'border-ink-200'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-ink-800">{s.canonical_name}</span>
                      <SourceBadge source={s.source_type} verified={s.verified} />
                    </div>
                    <div className="flex shrink-0">
                      <button onClick={() => setSkillModal({ open: true, row: s })} className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-700" aria-label="Edit skill"><Pencil size={12} /></button>
                      <button onClick={() => setDeletingSkill(s)} className="rounded p-1 text-ink-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete skill"><Trash2 size={12} /></button>
                    </div>
                  </div>
                  <div className="mt-1.5"><ProficiencyDots level={s.proficiency} /></div>
                  <p className="mt-1.5 text-[11px] leading-snug text-ink-500">“{s.evidence_text}”</p>
                </div>
              ))}
            </div>
          </Card>
        ) : null}

        {tab === 'Projects & certificates' ? (
          <div className="space-y-4">
            <ContributionsSection contributions={e.contributions ?? []} employeeId={e.id} onChange={profile.refetch} onToast={setToast} />
            <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Project experience" icon={BriefcaseBusiness} action={<Button size="sm" variant="secondary" onClick={() => setExpModal({ open: true, kind: 'project' })}><Plus size={14} /> Add</Button>} />
              <div className="divide-y divide-ink-100">
                {e.projects.map((p) => (
                  <div key={p.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-ink-800">{p.title}</p>
                        <p className="text-[11px] text-ink-500">{p.role} · {shortDate(p.start_date)} – {shortDate(p.end_date)}</p>
                      </div>
                      {p.outcome ? <Badge tone="emerald">{p.outcome}</Badge> : null}
                    </div>
                    {p.description ? <p className="mt-1.5 text-xs leading-relaxed text-ink-600">{p.description}</p> : null}
                    {p.technologies ? <div className="mt-1.5 flex flex-wrap gap-1">{p.technologies.split(/,\s*/).map((t) => <span key={t} className="chip bg-ink-100 text-ink-600">{t}</span>)}</div> : null}
                  </div>
                ))}
                {e.projects.length === 0 ? <EmptyState title="No project experience" message="Add past projects so the matcher can learn about hidden skills." /> : null}
              </div>
            </Card>
            <Card>
              <CardHeader title="Certificates" icon={Award} action={<Button size="sm" variant="secondary" onClick={() => setExpModal({ open: true, kind: 'certificate' })}><Plus size={14} /> Add</Button>} />
              <div className="divide-y divide-ink-100">
                {e.certificates.map((c) => (
                  <div key={c.id} className="flex items-start gap-3 p-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><Award size={16} /></span>
                    <div>
                      <p className="text-sm font-medium text-ink-800">{c.name}</p>
                      <p className="text-[11px] text-ink-500">{c.issuer} · {shortDate(c.issued_on)}</p>
                      {c.skills_covered ? <p className="mt-0.5 text-[11px] text-ink-400">Covers: {c.skills_covered}</p> : null}
                    </div>
                  </div>
                ))}
                {e.certificates.length === 0 ? <EmptyState title="No certificates" message="Certificates upgrade a skill from self-reported to verified." /> : null}
              </div>
            </Card>
            </div>
          </div>
        ) : null}

        {tab === 'Intelligence' ? (
          intelligence.loading ? (
            <Card className="p-6 text-sm text-ink-400">Analysing skills…</Card>
          ) : intelligence.error ? (
            <Card><ErrorState error={intelligence.error} onRetry={intelligence.refetch} /></Card>
          ) : (
            <IntelligencePanel data={intelligence.data} />
          )
        ) : null}

        {tab === 'Learning' ? (
          learning.loading ? (
            <Card className="p-6 text-sm text-ink-400">Building learning recommendations…</Card>
          ) : learning.error ? (
            <Card><ErrorState error={learning.error} onRetry={learning.refetch} /></Card>
          ) : (
            <LearningPanel data={learning.data} employeeId={e.id} onChange={learning.refetch} onToast={setToast} />
          )
        ) : null}

        {tab === 'Opportunities' ? (
          <Card>
            <CardHeader title="Suitable project opportunities" subtitle="Open roles ranked by how well this employee's skills fit" icon={Target} />
            {opportunities.loading ? (
              <div className="p-6 text-sm text-ink-400">Loading…</div>
            ) : opportunities.error ? (
              <ErrorState error={opportunities.error} onRetry={opportunities.refetch} />
            ) : (
              <div className="divide-y divide-ink-100">
                {opportunities.data.opportunities.map((o) => (
                  <div key={o.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <Link to={`/projects/${o.id}`} className="font-medium text-ink-900 hover:text-brand-700">{o.name}</Link>
                      <p className="text-[11px] text-ink-500">{o.client} · {o.duration_weeks} weeks</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {o.matched.slice(0, 4).map((m) => <span key={m.skill} className="chip bg-emerald-50 text-emerald-700">{m.skill}</span>)}
                        {o.missing.slice(0, 3).map((m) => <span key={m.skill} className="chip bg-ink-100 text-ink-500">{m.skill}?</span>)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-24">
                        <div className="mb-1 flex justify-between text-[10px] text-ink-400"><span>Fit</span><span className="font-semibold text-ink-700">{o.coverage}%</span></div>
                        <ProgressBar value={o.coverage} tone={o.coverage >= 60 ? 'emerald' : o.coverage >= 35 ? 'amber' : 'rose'} height={6} />
                      </div>
                      {o.interest ? (
                        <Badge tone="emerald">Interest sent</Badge>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => expressInterest(o.id)}>I'm interested</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        ) : null}
      </div>

      <SkillFormModal open={skillModal.open} row={skillModal.row} skillRow={skillModal.row} onClose={() => setSkillModal({ open: false, row: null })} onSaved={profile.refetch} employeeId={e.id} meta={meta.data} toast={setToast} />
      <ExperienceFormModal open={expModal.open} kind={expModal.kind} onClose={() => setExpModal({ open: false, kind: 'project' })} onSaved={profile.refetch} employeeId={e.id} toast={setToast} />
      <EmployeeFormModal open={editOpen} onClose={() => setEditOpen(false)} onSaved={profile.refetch} employee={e} meta={meta.data} toast={setToast} />
      <ConfirmDialog open={Boolean(deletingSkill)} onClose={() => setDeletingSkill(null)} onConfirm={removeSkill} loading={busy} title="Remove skill?" message={`Remove ${deletingSkill?.canonical_name ?? 'this skill'} and its evidence?`} />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
