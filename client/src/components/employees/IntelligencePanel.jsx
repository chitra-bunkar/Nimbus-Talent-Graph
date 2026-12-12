import { Activity, Award, Sparkles, Target, TrendingUp } from 'lucide-react';
import { Badge, Card, CardHeader, ProgressBar } from '../ui/primitives.jsx';
import { EmptyState } from '../ui/feedback.jsx';
import { CategoryLevels, SkillRadar } from '../charts/Charts.jsx';
import { proficiencyTone } from '../../lib/format.js';

export default function IntelligencePanel({ data }) {
  const t = data.totals;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="grid grid-cols-2 gap-3 lg:col-span-1">
        <Metric label="Skills" value={t.skills} icon={Sparkles} tone="text-brand-600" />
        <Metric label="Verified" value={t.verified} icon={Award} tone="text-emerald-600" />
        <Metric label="Self-reported" value={t.self_reported} icon={Activity} tone="text-amber-600" />
        <Metric label="Demand coverage" value={`${t.demand_coverage}%`} icon={Target} tone="text-sky-600" />

        <Card className="col-span-2 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">Evidence quality</p>
          <div className="mt-2 flex items-end gap-3">
            <p className="text-3xl font-semibold text-ink-900">{Math.round(t.avg_evidence * 100)}%</p>
            <Badge tone={t.avg_evidence >= 0.75 ? 'emerald' : t.avg_evidence >= 0.55 ? 'amber' : 'rose'}>
              {t.avg_evidence >= 0.75 ? 'Strong' : t.avg_evidence >= 0.55 ? 'Moderate' : 'Weak'}
            </Badge>
          </div>
          <ProgressBar value={t.avg_evidence * 100} tone={t.avg_evidence >= 0.75 ? 'emerald' : 'amber'} className="mt-2" />
          <p className="mt-2 text-[11px] leading-relaxed text-ink-500">
            Average of certificate (1.0), manager review (1.0), project (0.85), CV (0.6) and self-report (0.45) across every skill.
          </p>
        </Card>

        {data.is_hidden_talent ? (
          <Card className="col-span-2 border-violet-200 bg-violet-50/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-violet-800"><Sparkles size={14} /> Hidden talent</p>
            <p className="mt-1 text-[11px] leading-relaxed text-violet-700">
              Strong evidence in {data.hidden_categories.join(', ')} outside the usual profile for this department.
            </p>
          </Card>
        ) : null}
      </div>

      <Card className="lg:col-span-2">
        <CardHeader title="Capability profile" subtitle="Average proficiency by skill category (1–4)" icon={TrendingUp} />
        <div className="grid gap-2 p-4 sm:grid-cols-2">
          <SkillRadar data={data.radar} />
          <CategoryLevels data={data.categories} />
        </div>
      </Card>

      <Card>
        <CardHeader title="Strongest skills" subtitle="Level weighted by evidence quality" icon={Award} />
        <div className="divide-y divide-ink-100">
          {data.strongest.map((s) => (
            <div key={s.skill} className="flex items-center justify-between gap-2 px-4 py-2.5">
              <span className="text-sm font-medium text-ink-800">{s.skill}</span>
              <div className="flex items-center gap-1.5">
                <Badge tone={proficiencyTone(s.level)}>L{s.level}</Badge>
                <Badge tone={s.verified ? 'emerald' : s.source_type === 'self' ? 'amber' : 'sky'}>{s.verified ? 'verified' : s.source_type}</Badge>
              </div>
            </div>
          ))}
          {data.strongest.length === 0 ? <EmptyState title="No skills yet" /> : null}
        </div>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader title="Growth areas" subtitle="Low level or self-reported only" icon={TrendingUp} />
        <div className="grid gap-2 p-4 sm:grid-cols-2">
          {data.growth_areas.length === 0 ? <p className="text-sm text-ink-400">Nothing flagged.</p> : null}
          {data.growth_areas.map((g) => (
            <div key={g.skill} className="rounded-xl border border-ink-200 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink-800">{g.skill}</span>
                <Badge tone={g.source_type === 'self' ? 'amber' : 'slate'}>{g.verified ? 'verified' : g.source_type}</Badge>
              </div>
              <ProgressBar value={(g.level / 4) * 100} tone={g.level <= 2 ? 'amber' : 'sky'} height={6} className="mt-2" />
              <p className="mt-1 text-[11px] text-ink-500">Level {g.level} of 4</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Metric({ label, value, icon: Icon, tone }) {
  return (
    <div className="card p-4">
      <Icon size={16} className={tone} />
      <p className="mt-2 text-2xl font-semibold text-ink-900">{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-ink-400">{label}</p>
    </div>
  );
}
