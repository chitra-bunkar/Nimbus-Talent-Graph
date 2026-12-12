import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const PALETTE = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e', '#14b8a6', '#6366f1', '#ec4899', '#84cc16'];

const TT = {
  contentStyle: {
    borderRadius: 12,
    border: '1px solid #e2e8f0',
    boxShadow: '0 8px 24px -12px rgba(15,23,42,.35)',
    fontSize: 12,
    padding: '8px 10px',
  },
  labelStyle: { fontWeight: 600, color: '#0f172a', marginBottom: 2 },
};

const pretty = (s) =>
  String(s)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

export function CategoryBarChart({ data, height = 240 }) {
  const rows = (data ?? []).map((d) => ({ name: pretty(d.category), count: d.count }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-18} textAnchor="end" height={52} />
        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
        <Tooltip {...TT} />
        <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#4f46e5" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DepartmentBarChart({ data, height = 260 }) {
  const rows = (data ?? []).map((d) => ({ name: d.name, count: d.count }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
        <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={104} tick={{ fontSize: 11, fill: '#64748b' }} />
        <Tooltip {...TT} />
        <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="#0ea5e9" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AvailabilityDonut({ data, height = 260 }) {
  const rows = (data ?? []).map((d) => ({
    name: { available_now: 'Available now', available_4_weeks: 'In 4 weeks', available_8_weeks: 'In 8 weeks', fully_allocated: 'Fully allocated' }[d.name] ?? pretty(d.name),
    value: d.count,
  }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={rows} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2} strokeWidth={0}>
          {rows.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
          ))}
        </Pie>
        <Tooltip {...TT} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#475569' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function TopSkillsChart({ data, height = 280 }) {
  const rows = (data ?? []).map((d) => ({ name: d.name, count: d.count }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
        <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={124} tick={{ fontSize: 11, fill: '#64748b' }} />
        <Tooltip {...TT} />
        <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="#10b981" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ScoreRadar({ result, height = 220 }) {  const rows = [
    { axis: 'Coverage', value: Math.round((result.coverage ?? 0) * 100) },
    { axis: 'Proficiency', value: Math.round((result.proficiency_fit ?? 0) * 100) },
    { axis: 'Evidence', value: Math.round((result.evidence_quality ?? 0) * 100) },
    { axis: 'Availability', value: Math.round((result.availability_score ?? 0) * 100) },
    { axis: 'Domain', value: Math.round((result.domain_fit ?? 0) * 100) },
  ];
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={rows} outerRadius="72%">
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis dataKey="axis" tick={{ fontSize: 10, fill: '#64748b' }} />
        <Radar dataKey="value" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.25} />
        <Tooltip {...TT} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

/** Generic category radar for the employee skill-intelligence panel. */
export function SkillRadar({ data, height = 240 }) {
  const rows = (data ?? []).map((d) => ({ axis: pretty(d.axis), value: d.value }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={rows} outerRadius="70%">
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis dataKey="axis" tick={{ fontSize: 10, fill: "#64748b" }} />
        <Radar dataKey="value" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.28} />
        <Tooltip {...TT} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

/** Horizontal proficiency bars used in the intelligence panel. */
export function CategoryLevels({ data, height = 240 }) {
  const rows = (data ?? []).map((d) => ({ name: pretty(d.category), level: d.avg_level, count: d.count }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, left: 4, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
        <XAxis type="number" domain={[0, 4]} ticks={[1, 2, 3, 4]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
        <YAxis type="category" dataKey="name" width={92} tick={{ fontSize: 11, fill: "#64748b" }} />
        <Tooltip {...TT} />
        <Bar dataKey="level" radius={[0, 6, 6, 0]} fill="#8b5cf6" />
      </BarChart>
    </ResponsiveContainer>
  );
}
