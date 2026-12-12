import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Eye, Sparkles, XCircle } from 'lucide-react';
import { Avatar, Badge, ProgressBar } from '../ui/primitives.jsx';
import { ProgressRing } from '../ui/ProgressRing.jsx';
import { ProficiencyDots, SourceBadge } from '../skills/SkillBadge.jsx';
import { AVAILABILITY_LABELS, AVAILABILITY_TONE, levelName, scoreTone, compatibilityBand } from '../../lib/format.js';

export function HiddenTalentBadge({ reason, compact = false }) {
  if (compact)
    return (
      <Badge tone="violet" icon={Sparkles}>
        Hidden talent
      </Badge>
    );
  return (
    <div className="flex gap-2 rounded-xl border border-violet-200 bg-violet-50/70 p-2.5">
      <Sparkles size={15} className="mt-0.5 shrink-0 text-violet-600" />
      <div>
        <p className="text-xs font-semibold text-violet-800">Hidden talent discovered</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-violet-700">{reason}</p>
      </div>
    </div>
  );
}

export function ScoreBreakdown({ result }) {
  const rows = [
    { label: 'Skill coverage', value: result.coverage, weight: '40%', hint: 'How many required skills they have' },
    { label: 'Proficiency fit', value: result.proficiency_fit, weight: '25%', hint: 'Level vs the level required' },
    { label: 'Evidence quality', value: result.evidence_quality, weight: '20%', hint: 'Certificates/projects beat self-reports' },
    { label: 'Availability', value: result.availability_score, weight: '10%', hint: 'Can they actually start?' },
    { label: 'Domain fit', value: result.domain_fit, weight: '5%', hint: 'Department relevance to the role' },
  ];
  return (
    <div className="space-y-2.5">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-medium text-ink-700">
              {r.label} <span className="text-ink-400">· weight {r.weight}</span>
            </span>
            <span className="font-semibold text-ink-800">{Math.round((r.value ?? 0) * 100)}%</span>
          </div>
          <ProgressBar value={(r.value ?? 0) * 100} tone={r.value >= 0.75 ? 'emerald' : r.value >= 0.5 ? 'brand' : r.value >= 0.25 ? 'amber' : 'rose'} height={6} />
          <p className="mt-0.5 text-[10px] text-ink-400">{r.hint}</p>
        </div>
      ))}
    </div>
  );
}

export function MatchCard({ result, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const emp = result.employee;
  const matched = result.matched_skills ?? [];
  const missing = result.missing_skills ?? [];

  return (
    <div className={`card overflow-hidden ${result.is_hidden_talent ? 'ring-1 ring-violet-200' : ''}`}>
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-100 text-xs font-bold text-ink-600">{result.rank}</span>
          <Avatar name={emp.full_name} size={44} tone={result.is_hidden_talent ? 'violet' : 'brand'} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link to={`/employees/${emp.id}`} className="truncate font-semibold text-ink-900 hover:text-brand-700">
                {emp.full_name}
              </Link>
              {result.is_hidden_talent ? <HiddenTalentBadge compact /> : null}
            </div>
            <p className="truncate text-xs text-ink-500">
              {emp.designation} · {emp.department}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge tone={AVAILABILITY_TONE[emp.availability] ?? 'slate'}>{AVAILABILITY_LABELS[emp.availability]}</Badge>
              {result.best_role ? <Badge tone="indigo">Best fit: {result.best_role}</Badge> : null}
              <Badge tone={(result.compatibility ?? compatibilityBand(result.score)).tone}>
                {result.compatibility?.label ?? compatibilityBand(result.score).label} fit
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-wide text-ink-400">Matched</p>
            <p className="text-sm font-semibold text-emerald-600">
              {matched.length}
              <span className="text-ink-400">·</span>
              <span className="text-rose-500">{missing.length}</span>
            </p>
          </div>
          <ProgressRing value={result.score} size={64} stroke={6} tone={scoreTone(result.score)} sublabel="match" />
          <button onClick={() => setOpen((o) => !o)} className="btn-secondary h-9 w-9 !px-0" aria-label={open ? 'Hide details' : 'Show details'}>
            {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-ink-100 bg-ink-50/40 p-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-500">Why this person</p>
              <p className="rounded-xl border border-ink-200 bg-white p-3 text-xs leading-relaxed text-ink-600">{result.rationale}</p>
              {result.is_hidden_talent ? <div className="mt-2"><HiddenTalentBadge reason={result.hidden_reason} /></div> : null}
            </div>
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-500">Score breakdown</p>
              <ScoreBreakdown result={result} />
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
                <CheckCircle2 size={13} /> Matching skills ({matched.length})
              </p>
              <div className="space-y-1.5">
                {matched.length === 0 ? <p className="text-xs text-ink-400">No required skill matched.</p> : null}
                {matched.map((m) => (
                  <div key={m.skill_id} className="rounded-lg border border-ink-200 bg-white p-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-ink-800">{m.skill}</span>
                      <ProficiencyDots level={m.employee_level} size={5} />
                      <span className="text-[10px] text-ink-400">vs required {levelName(m.required_level)}</span>
                      {!m.meets_level ? <Badge tone="amber">below level</Badge> : null}
                      <SourceBadge source={m.source_type} verified={m.verified} />
                    </div>
                    {m.evidence ? <p className="mt-1 line-clamp-2 text-[11px] text-ink-500">“{m.evidence}”</p> : null}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-500">
                <XCircle size={13} /> Missing skills ({missing.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {missing.length === 0 ? (
                  <p className="text-xs text-emerald-600">None — fully covers the requirements.</p>
                ) : (
                  missing.map((m) => (
                    <Badge key={m.skill_id} tone={m.priority === 'must' ? 'rose' : 'slate'} icon={m.priority === 'must' ? AlertTriangle : undefined}>
                      {m.skill} · {levelName(m.required_level)}
                    </Badge>
                  ))
                )}
              </div>
              {missing.some((m) => m.priority === 'must') ? (
                <p className="mt-2 text-[11px] text-ink-500">Must-have gaps should be covered by training or by pairing with another team member.</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function ReadinessLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-500">
      <span className="inline-flex items-center gap-1"><Eye size={12} /> Expand any card for the full breakdown</span>
    </div>
  );
}
