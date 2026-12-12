import { Award, BadgeCheck, Building2, FileText, UserCheck } from 'lucide-react';
import { Badge } from '../ui/primitives.jsx';
import { SOURCE_LABELS, levelName } from '../../lib/format.js';

const SOURCE_TONE = { certificate: 'emerald', manager: 'emerald', project: 'sky', cv: 'violet', self: 'slate' };
const SOURCE_ICON = { certificate: Award, manager: UserCheck, project: Building2, cv: FileText, self: FileText };

export function SourceBadge({ source, verified }) {
  return (
    <Badge tone={verified ? 'emerald' : SOURCE_TONE[source] ?? 'slate'} icon={verified ? BadgeCheck : SOURCE_ICON[source]}>
      {SOURCE_LABELS[source] ?? source}
      {verified ? ' · verified' : ''}
    </Badge>
  );
}

export function ProficiencyDots({ level, size = 7 }) {
  const tone = level >= 4 ? 'bg-emerald-500' : level >= 3 ? 'bg-brand-500' : level >= 2 ? 'bg-sky-500' : 'bg-amber-500';
  return (
    <span className="inline-flex items-center gap-1" title={`${levelName(level)} (${level}/4)`}>
      {[1, 2, 3, 4].map((i) => (
        <span key={i} className={`rounded-full ${i <= level ? tone : 'bg-ink-200'}`} style={{ width: size, height: size }} />
      ))}
      <span className="ml-1 text-[11px] font-medium text-ink-500">{levelName(level)}</span>
    </span>
  );
}

export function SkillBadge({ skill, level, source, verified, evidence, compact = false }) {
  return (
    <div className={`group rounded-xl border bg-white px-2.5 py-2 ${verified ? 'border-emerald-200' : 'border-ink-200'}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-sm font-medium text-ink-800">{skill}</span>
        {level ? <ProficiencyDots level={level} size={6} /> : null}
        {source ? <SourceBadge source={source} verified={verified} /> : null}
      </div>
      {!compact && evidence ? <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink-500">“{evidence}”</p> : null}
    </div>
  );
}

export function EvidencePanel({ evidence, source, verified, level, skill }) {
  return (
    <div className="rounded-xl border border-ink-200 bg-ink-50/60 p-3">
      <div className="mb-1.5 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-ink-800">{skill}</span>
        {level ? <ProficiencyDots level={level} /> : null}
        <SourceBadge source={source} verified={verified} />
      </div>
      <p className="text-xs leading-relaxed text-ink-600">
        <span className="font-medium text-ink-500">Evidence: </span>“{evidence}”
      </p>
    </div>
  );
}
