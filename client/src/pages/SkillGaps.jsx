import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, GraduationCap, MoveRight, Sparkles, UserPlus, Wrench } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Avatar, Badge, Card, CardHeader, ProgressBar } from '../components/ui/primitives.jsx';
import { EmptyState, ErrorState, PageSkeleton } from '../components/ui/feedback.jsx';
import { ProjectTabs } from './Projects.jsx';
import { Accordion } from '../components/ui/Accordion.jsx';
import { ProgressRing } from '../components/ui/ProgressRing.jsx';
import { AVAILABILITY_LABELS, AVAILABILITY_TONE, RECOMMENDATION, levelName } from '../lib/format.js';

const RECO_ICON = { train: GraduationCap, move: MoveRight, hire: UserPlus, covered: Sparkles };

export default function SkillGaps() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useApi(() => api.get(`/projects/${id}/gaps`), [id]);
  const [filter, setFilter] = useState('all');

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const gaps = data.gaps.filter((g) => filter === 'all' || g.recommendation === filter);
  const st = data.staffing;

  return (
    <div>
      <PageHeader
        eyebrow="Skill gap analysis"
        title="What is missing, and what to do about it"
        subtitle={`${data.requirements_count} required skills compared with who actually holds them today.`}
        actions={<Link to={`/projects/${id}/staffing`} className="btn-primary">Go to staffing <ArrowRight size={15} /></Link>}
      />
      <ProjectTabs id={id} name={data.project.name} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader title="Internal fill" subtitle="Positions that can be filled from inside" icon={Wrench} />
          <div className="flex items-center gap-5 p-5">
            <ProgressRing value={st.internal_fill_rate} size={112} stroke={10} tone={st.internal_fill_rate >= 70 ? 'emerald' : st.internal_fill_rate >= 40 ? 'amber' : 'rose'} sublabel="internal" />
            <div className="flex-1 space-y-2 text-xs">
              <Row label="Total positions" value={st.total_positions} />
              <Row label="Ready / move / train" value={st.ready_positions + st.move_positions + st.train_positions} tone="emerald" />
              <Row label="External hiring" value={st.hire_positions} tone="rose" />
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Recommendation mix" subtitle="Click a card to filter the list below" icon={Sparkles} />
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
            {Object.entries(RECOMMENDATION).map(([key, meta]) => {
              const Icon = RECO_ICON[key];
              const active = filter === key;
              return (
                <button key={key} onClick={() => setFilter(active ? 'all' : key)} className={`rounded-xl border p-3 text-left transition ${active ? 'border-brand-400 bg-brand-50' : 'border-ink-200 hover:border-ink-300'}`}>
                  <div className="flex items-center justify-between"><Icon size={16} className="text-ink-500" /><span className="text-xl font-semibold text-ink-900">{data.summary[key]}</span></div>
                  <p className="mt-1 text-[11px] font-medium text-ink-600">{meta.label}</p>
                </button>
              );
            })}
          </div>
          <p className="px-4 pb-4 text-[11px] leading-relaxed text-ink-400">
            Decision order: enough available people at level → <b>covered</b>. Otherwise someone already at level but allocated elsewhere → <b>move</b>. Otherwise a trainable person → <b>train</b>. Otherwise → <b>hire</b>.
          </p>
        </Card>
      </div>

      <div className="mt-4">
        <Card>
          <CardHeader title={`Gap detail ${filter !== 'all' ? `· ${filter}` : ''}`} subtitle={`${gaps.length} skill(s)`} icon={Wrench} action={filter !== 'all' ? <button onClick={() => setFilter('all')} className="text-xs font-medium text-brand-600 hover:underline">Clear filter</button> : null} />
          {gaps.length === 0 ? <EmptyState title="No gaps in this category" /> : (
            <div className="divide-y divide-ink-100">
              {gaps.map((g) => (
                <Accordion
                  key={g.skill_id}
                  header={
                    <div className="flex flex-1 flex-wrap items-center gap-2 pr-2">
                      <span className="font-medium text-ink-900">{g.skill}</span>
                      <Badge tone={RECOMMENDATION[g.recommendation].tone}>{RECOMMENDATION[g.recommendation].label}</Badge>
                      <span className="text-[11px] text-ink-500">needs {levelName(g.required_level)} · {g.needed} position(s)</span>
                      <span className="ml-auto flex items-center gap-1 text-[11px]">
                        <span className="text-emerald-600">{g.ready_count} ready</span>
                        <span className="text-ink-300">·</span>
                        <span className="text-sky-600">{g.movable_count} move</span>
                        <span className="text-ink-300">·</span>
                        <span className="text-amber-600">{g.trainable_count} train</span>
                      </span>
                    </div>
                  }
                >
                  <div className="grid gap-3 lg:grid-cols-2">
                    <div>
                      <p className="text-xs leading-relaxed text-ink-600">{g.rationale}</p>
                      <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[11px]">
                        <div className="rounded-lg bg-ink-50 p-2"><p className="text-ink-400">Best level</p><p className="font-semibold text-ink-800">{g.best_level_name}</p></div>
                        <div className="rounded-lg bg-ink-50 p-2"><p className="text-ink-400">Holders</p><p className="font-semibold text-ink-800">{g.holders}</p></div>
                        <div className="rounded-lg bg-ink-50 p-2"><p className="text-ink-400">Est. training</p><p className="font-semibold text-ink-800">{g.est_weeks ? `${g.est_weeks}w` : '—'}</p></div>
                      </div>
                      <div className="mt-2">
                        <div className="mb-1 flex justify-between text-[11px] text-ink-500"><span>Ready vs needed</span><span>{g.ready_count}/{g.needed}</span></div>
                        <ProgressBar value={(g.ready_count / (g.needed || 1)) * 100} tone={g.ready_count >= g.needed ? 'emerald' : g.ready_count > 0 ? 'amber' : 'rose'} height={6} />
                      </div>
                    </div>
                    <div>
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-500">People who could close it</p>
                      <div className="space-y-1.5">
                        {g.options.length === 0 ? <p className="text-xs text-ink-400">Nobody in the company holds this skill.</p> : null}
                        {g.options.map((o) => (
                          <div key={o.employee_id} className="flex items-center gap-2 rounded-lg border border-ink-200 p-2">
                            <Avatar name={o.name} size={26} tone={o.action === 'ready' ? 'emerald' : o.action === 'move' ? 'brand' : 'amber'} />
                            <div className="min-w-0 flex-1">
                              <Link to={`/employees/${o.employee_id}`} className="block truncate text-xs font-medium text-ink-800 hover:text-brand-700">{o.name}</Link>
                              <p className="truncate text-[10px] text-ink-500">{o.designation} · {o.department}</p>
                            </div>
                            <Badge tone={o.action === 'ready' ? 'emerald' : o.action === 'move' ? 'sky' : 'amber'}>{o.action}</Badge>
                            <Badge tone={AVAILABILITY_TONE[o.availability]} className="hidden sm:inline-flex">{AVAILABILITY_LABELS[o.availability]}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Accordion>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value, tone }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-500">{label}</span>
      <span className={`font-semibold ${tone === 'emerald' ? 'text-emerald-600' : tone === 'rose' ? 'text-rose-500' : 'text-ink-800'}`}>{value}</span>
    </div>
  );
}
