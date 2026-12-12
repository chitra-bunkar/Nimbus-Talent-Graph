import { useRef, useState } from 'react';
import { Check, FileText, Info, Sparkles, Upload, Wand2, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Badge, Button, Card, CardHeader, Select, Textarea } from '../components/ui/primitives.jsx';
import { EmptyState, Toast } from '../components/ui/feedback.jsx';
import { ProficiencyDots } from '../components/skills/SkillBadge.jsx';
import { useSession } from '../context/SessionContext.jsx';
import { SOURCE_LABELS } from '../lib/format.js';

const SAMPLES = {
  'Finance CV (hidden talent)': `Priya Raghavan - Finance Analyst, 5 years experience.
Built a store-level sales forecasting model in Python using Prophet and Pandas for 14 stores, improving forecast accuracy from 71% to 92%.
Wrote complex SQL against the retail warehouse and published weekly forecast vs actual dashboards in Power BI.
Presented results to merchandising leadership.
Certified: Google Data Analytics Professional Certificate.`,
  'Data engineer CV': `Senior data engineer with 6 years building ETL pipelines in Apache Airflow and dbt on Snowflake.
Writes production Python and advanced SQL. Led a migration of 12TB of warehouse data and cut pipeline runtime from 6 hours to 55 minutes.
AWS certified. Comfortable with Docker and CI/CD.`,
  'Frontend CV': `Frontend developer with 4 years of experience building dashboards.
Expert in ReactJS, TypeScript and Tailwind CSS. Strong HTML and CSS fundamentals.
Integrated REST APIs and used Recharts for data visualisation. Mentored two junior developers.`,
};

export default function Discovery() {
  const { currentEmployee } = useSession();
  const [text, setText] = useState('');
  const [source, setSource] = useState('cv');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [accepted, setAccepted] = useState({});
  const [dismissed, setDismissed] = useState({});
  const [targetEmployee, setTargetEmployee] = useState(String(currentEmployee?.id ?? ''));
  const [toast, setToast] = useState(null);
  const [normalizeInput, setNormalizeInput] = useState('ReactJS, React.js, Python Programming, SQL Database, PowerBI');
  const [normalized, setNormalized] = useState(null);
  const fileRef = useRef(null);

  const people = useApi(() => api.get('/employees'));
  const employees = people.data?.employees ?? [];

  const extract = async () => {
    setError(null);
    if (text.trim().length < 20) return setError('Paste at least 20 characters of CV text, a project summary or a work description.');
    setLoading(true);
    setResult(null);
    setAccepted({});
    setDismissed({});
    try {
      const res = await api.post('/extract', { text, defaultSource: source, save: true });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const accept = async (skill) => {
    if (!targetEmployee) return setToast({ type: 'error', message: 'Choose an employee first.' });
    setAccepted((a) => ({ ...a, [skill.skill_id]: 'saving' }));
    try {
      await api.post(`/employees/${targetEmployee}/skills`, {
        skill_id: skill.skill_id,
        proficiency: skill.proficiency_hint ?? 2,
        source_type: skill.source_type === 'certificate' ? 'cv' : skill.source_type,
        evidence_text: skill.evidence_text,
      });
      setAccepted((a) => ({ ...a, [skill.skill_id]: 'done' }));
      setToast({ type: 'success', message: `${skill.canonical_name} added to the employee profile (unverified until certified).` });
    } catch (err) {
      setAccepted((a) => ({ ...a, [skill.skill_id]: null }));
      setToast({ type: 'error', message: err.message });
    }
  };

  const normalize = async () => {
    try {
      const res = await api.post('/skills/normalize', { text: normalizeInput });
      setNormalized(res.results);
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    }
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.(txt|md|csv|json)$/i.test(file.name)) {
      setToast({ type: 'error', message: 'This build reads plain text files. For PDFs, copy the text and paste it above.' });
      return;
    }
    setText(await file.text());
    setToast({ type: 'info', message: `${file.name} loaded.` });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Skill intelligence"
        title="AI skill extraction"
        subtitle="Turn a CV, project summary or work description into evidence-backed skills. Nothing is saved until you accept it."
        actions={<Badge tone={result?.ai_configured ? 'violet' : 'slate'} icon={Sparkles}>{result?.engine_label ?? 'Rule engine ready · AI optional'}</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader title="Source text" subtitle="Paste text or upload a .txt file" icon={FileText} />
          <div className="space-y-3 p-4">
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(SAMPLES).map((k) => (
                <button key={k} onClick={() => setText(SAMPLES[k])} className="chip bg-ink-100 text-ink-600 hover:bg-brand-50 hover:text-brand-700">
                  {k}
                </button>
              ))}
            </div>
            <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste a CV, project description or work summary here…" className="min-h-56 font-mono text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <Select label="Treat as" value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="cv">CV / résumé</option>
                <option value="project">Project summary</option>
                <option value="text">Work description</option>
              </Select>
              <Select label="Add accepted skills to" value={targetEmployee} onChange={(e) => setTargetEmployee(e.target.value)}>
                <option value="">Select employee…</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>{emp.full_name}</option>
                ))}
              </Select>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={extract} loading={loading}>
                <Wand2 size={15} /> Extract skills
              </Button>
              <Button variant="secondary" onClick={() => fileRef.current?.click()}>
                <Upload size={15} /> Upload .txt
              </Button>
              <input ref={fileRef} type="file" accept=".txt,.md,.csv,.json" className="hidden" onChange={onFile} />
            </div>
            {error ? <p className="text-xs text-rose-600">{error}</p> : null}
            <p className="flex items-start gap-1.5 rounded-lg bg-ink-50 px-2.5 py-2 text-[11px] leading-relaxed text-ink-500">
              <Info size={13} className="mt-0.5 shrink-0" />
              Fuzzy matching is limited to long, same-first-letter tokens to avoid false positives. PDF parsing is out of scope for this build.
            </p>
          </div>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader
            title="Extracted skills"
            subtitle={result ? `${result.count} proposed · review each one` : 'Results appear here'}
            icon={Sparkles}
            action={result ? <Badge tone={result.engine === 'gemini' ? 'violet' : 'slate'}>{result.engine === 'gemini' ? 'AI + rules' : 'Rule-based'}</Badge> : null}
          />
          {!result ? (
            <EmptyState icon={Wand2} title="Nothing extracted yet" message="Paste some text and press Extract skills. Every result will come with the sentence that supports it." />
          ) : result.skills.length === 0 ? (
            <EmptyState title="No known skills found" message="The text didn't contain any skill from the vocabulary. Try a longer description." />
          ) : (
            <div className="divide-y divide-ink-100">
              {result.skills.map((s) => {
                const state = accepted[s.skill_id];
                const isDismissed = dismissed[s.skill_id];
                if (isDismissed) return null;
                return (
                  <div key={s.skill_id} className="p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink-900">{s.canonical_name}</span>
                      <Badge tone="slate">{s.category}</Badge>
                      {s.proficiency_hint ? <ProficiencyDots level={s.proficiency_hint} size={6} /> : <span className="text-[11px] text-ink-400">level unclear</span>}
                      <Badge tone={s.source_type === 'certificate' ? 'emerald' : s.source_type === 'self' ? 'slate' : 'sky'}>{SOURCE_LABELS[s.source_type] ?? s.source_type}</Badge>
                      <Badge tone={s.confidence >= 0.75 ? 'emerald' : s.confidence >= 0.55 ? 'amber' : 'rose'}>confidence {(s.confidence * 100).toFixed(0)}%</Badge>
                      {s.ai_assisted ? <Badge tone="violet">AI-assisted</Badge> : null}
                      <span className="ml-auto flex gap-1">
                        {state === 'done' ? (
                          <Badge tone="emerald" icon={Check}>Added</Badge>
                        ) : (
                          <Button size="sm" variant="secondary" onClick={() => accept(s)} loading={state === 'saving'}>
                            <Check size={13} /> Accept
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => setDismissed((d) => ({ ...d, [s.skill_id]: true }))}>
                          <X size={13} /> Dismiss
                        </Button>
                      </span>
                    </div>
                    <p className="mt-1.5 rounded-lg border-l-2 border-brand-300 bg-ink-50 px-3 py-1.5 text-[11px] leading-relaxed text-ink-600">
                      <span className="font-medium text-ink-500">Evidence: </span>“{s.evidence_text}”
                    </p>
                  </div>
                );
              })}
              <div className="bg-ink-50/60 px-4 py-2.5 text-[11px] text-ink-500">{result.note}</div>
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Skill normalisation" subtitle="One skill, many names — resolved to a single standard skill" icon={Wand2} />
        <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto]">
          <Textarea value={normalizeInput} onChange={(e) => setNormalizeInput(e.target.value)} className="min-h-16 text-xs" />
          <Button variant="secondary" onClick={normalize} className="self-start">Normalise</Button>
        </div>
        {normalized ? (
          <div className="flex flex-wrap gap-2 px-4 pb-4">
            {normalized.map((n) => (
              <span key={n.input} className="chip bg-ink-100 text-ink-600">
                {n.input} <span className="text-ink-400">→</span>{' '}
                {n.canonical_name ? <span className="font-semibold text-brand-700">{n.canonical_name}</span> : <span className="text-rose-500">unknown</span>}
                {n.match ? <span className="text-[10px] text-ink-400">({n.match})</span> : null}
              </span>
            ))}
          </div>
        ) : null}
      </Card>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
