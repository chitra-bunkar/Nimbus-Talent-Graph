import { useState } from 'react';
import { BarChart3, FlaskConical, Gauge, Info, Sparkles, Target, TrendingUp } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Badge, Card, CardHeader, ProgressBar } from '../components/ui/primitives.jsx';
import { ErrorState, PageSkeleton } from '../components/ui/feedback.jsx';
import { ProgressRing } from '../components/ui/ProgressRing.jsx';

function Metric({ label, value, sub, tone = 'brand', tag }) {
  const tones = { brand: 'text-brand-600', emerald: 'text-emerald-600', amber: 'text-amber-600', rose: 'text-rose-500' };
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-500">{label}</p>
        {tag ? <Badge tone={tag.tone}>{tag.label}</Badge> : null}
      </div>
      <p className={`mt-2 text-3xl font-semibold ${tones[tone]}`}>{value}</p>
      {sub ? <p className="mt-1 text-[11px] leading-relaxed text-ink-500">{sub}</p> : null}
    </div>
  );
}

export default function Metrics() {
  const { data, loading, error, refetch } = useApi(() => api.get('/metrics'));
  const [showSamples, setShowSamples] = useState(false);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const x = data.extraction;

  return (
    <div>
      <PageHeader
        eyebrow="Success metrics"
        title="Does it actually work?"
        subtitle="Every number below is labelled with how it was produced: measured, computed, or simulated."
        actions={<Badge tone={data.ai.configured ? 'violet' : 'slate'} icon={Sparkles}>{data.ai.label}</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric
          label="Extraction F1"
          value={x.f1.toFixed(2)}
          sub={`Precision ${x.precision.toFixed(2)} · Recall ${x.recall.toFixed(2)} on ${x.samples} labelled snippets`}
          tone="brand"
          tag={{ label: 'Measured', tone: 'indigo' }}
        />
        <Metric
          label="Internal fill rate"
          value={`${data.fill?.internal_fill_rate ?? 0}%`}
          sub={data.fill ? `${data.fill.internal_positions} of ${data.fill.total_positions} positions for the primary open project` : 'No open project'}
          tone="emerald"
          tag={{ label: 'Computed', tone: 'emerald' }}
        />
        <Metric
          label="Hidden talent rate"
          value={`${data.hidden.rate_pct}%`}
          sub={`${data.hidden.count} employees with evidence outside their job family`}
          tone="amber"
          tag={{ label: 'Computed', tone: 'amber' }}
        />
        <Metric
          label="Match quality"
          value={`${data.match_quality.avg_top5_score}`}
          sub={`Average score of the top-5 candidates · ${data.match_quality.candidates_with_non_self_evidence}/${data.match_quality.evaluated} have non-self evidence`}
          tone="brand"
          tag={{ label: 'Computed', tone: 'emerald' }}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Skill extraction accuracy" subtitle="Rule engine vs a small labelled evaluation set" icon={FlaskConical} />
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-6">
              <ProgressRing value={x.f1 * 100} size={104} stroke={9} tone="brand" label={x.f1.toFixed(2)} sublabel="F1" />
              <div className="min-w-[180px] flex-1 space-y-3">
                <div>
                  <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-ink-700">Precision</span><span className="font-semibold text-ink-800">{x.precision.toFixed(3)}</span></div>
                  <ProgressBar value={x.precision * 100} tone="emerald" />
                  <p className="mt-0.5 text-[10px] text-ink-400">Of the skills we extracted, how many were correct.</p>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-ink-700">Recall</span><span className="font-semibold text-ink-800">{x.recall.toFixed(3)}</span></div>
                  <ProgressBar value={x.recall * 100} tone="sky" />
                  <p className="mt-0.5 text-[10px] text-ink-400">Of the skills that should be found, how many we found.</p>
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><p className="text-lg font-semibold">{x.true_positives}</p><p className="text-[10px]">correct</p></div>
              <div className="rounded-lg bg-amber-50 p-2 text-amber-700"><p className="text-lg font-semibold">{x.false_positives}</p><p className="text-[10px]">wrong extra</p></div>
              <div className="rounded-lg bg-rose-50 p-2 text-rose-700"><p className="text-lg font-semibold">{x.false_negatives}</p><p className="text-[10px]">missed</p></div>
            </div>
            <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-ink-50 px-3 py-2 text-[11px] leading-relaxed text-ink-500">
              <Info size={13} className="mt-0.5 shrink-0" />
              {x.method} This is a small sample: treat it as a sanity check, not a production claim.
            </p>
            <button onClick={() => setShowSamples((v) => !v)} className="mt-2 text-xs font-medium text-brand-600 hover:underline">
              {showSamples ? 'Hide' : 'Show'} per-snippet results
            </button>
            {showSamples ? (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead className="table-head"><tr><th className="px-2 py-1.5">Snippet</th><th className="px-2 py-1.5">Expected</th><th className="px-2 py-1.5">Found</th><th className="px-2 py-1.5">P</th><th className="px-2 py-1.5">R</th></tr></thead>
                  <tbody className="divide-y divide-ink-100">
                    {x.per_sample.map((s) => (
                      <tr key={s.id}>
                        <td className="px-2 py-1.5 font-medium text-ink-700">{s.id}</td>
                        <td className="px-2 py-1.5 text-ink-500">{s.expected.join(', ') || '—'}</td>
                        <td className="px-2 py-1.5 text-ink-500">{s.found.join(', ') || '—'}</td>
                        <td className="px-2 py-1.5">{s.precision.toFixed(2)}</td>
                        <td className="px-2 py-1.5">{s.recall.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Hidden talent discovery" subtitle="Evidence beyond the job title" icon={Gauge} />
            <div className="p-5">
              <div className="mb-3 flex items-center gap-4">
                <ProgressRing value={data.hidden.rate_pct} size={80} stroke={8} tone="amber" />
                <div><p className="text-2xl font-semibold text-ink-900">{data.hidden.count}</p><p className="text-xs text-ink-500">employees flagged</p></div>
              </div>
              <p className="text-[11px] leading-relaxed text-ink-500">{data.hidden.method}</p>
              <div className="mt-3 space-y-1.5">
                {data.hidden.examples.map((e) => (
                  <div key={e.id} className="flex items-center gap-2 rounded-lg bg-ink-50 px-2 py-1.5">
                    <span className="text-xs font-medium text-ink-800">{e.full_name}</span>
                    <span className="truncate text-[10px] text-ink-400">{e.designation}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Match quality" subtitle="Latest matching run" icon={Target} />
            <div className="p-5 text-xs text-ink-600">
              <div className="flex items-center justify-between"><span>Average top-5 score</span><b className="text-lg text-ink-900">{data.match_quality.avg_top5_score}</b></div>
              <div className="mt-1 flex items-center justify-between"><span>With non-self evidence</span><b>{data.match_quality.candidates_with_non_self_evidence}/{data.match_quality.evaluated}</b></div>
              <p className="mt-2 text-[11px] leading-relaxed text-ink-400">{data.match_quality.method}</p>
              {data.match_quality.note ? <p className="mt-1 text-[11px] text-amber-600">{data.match_quality.note}</p> : null}
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-4">
        <CardHeader title="How to read these numbers" subtitle="Honesty beats a big unverifiable claim" icon={BarChart3} />
        <div className="grid gap-3 p-5 text-[11px] leading-relaxed text-ink-500 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-ink-50 p-3"><Badge tone="indigo" className="mb-1.5">Measured</Badge><p>{data.simulation_labels.extraction}</p></div>
          <div className="rounded-lg bg-ink-50 p-3"><Badge tone="emerald" className="mb-1.5">Computed</Badge><p>{data.simulation_labels.fill}</p></div>
          <div className="rounded-lg bg-ink-50 p-3"><Badge tone="amber" className="mb-1.5">Computed</Badge><p>{data.simulation_labels.hidden}</p></div>
          <div className="rounded-lg bg-ink-50 p-3"><Badge tone="emerald" className="mb-1.5">Computed</Badge><p>{data.simulation_labels.match}</p></div>
        </div>
        <div className="border-t border-ink-100 px-5 py-3 text-[11px] text-ink-400">{data.data_notice}</div>
      </Card>

      <div className="mt-4 flex items-center gap-2 text-[11px] text-ink-400"><TrendingUp size={13} /> Metrics recompute from the live database on every load.</div>
    </div>
  );
}
