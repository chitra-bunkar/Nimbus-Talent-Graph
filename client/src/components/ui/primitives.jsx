import { forwardRef } from 'react';
import { Loader2, Search } from 'lucide-react';
import { initials } from '../../lib/format.js';

export const TONES = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15',
  sky: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/15',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/15',
  rose: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/15',
  violet: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/15',
  indigo: 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-600/15',
  slate: 'bg-ink-100 text-ink-700 ring-1 ring-inset ring-ink-500/15',
};

export function Badge({ tone = 'slate', children, className = '', icon: Icon, ...rest }) {
  return (
    <span className={`chip ${TONES[tone] ?? TONES.slate} ${className}`} {...rest}>
      {Icon ? <Icon size={12} strokeWidth={2.4} /> : null}
      {children}
    </span>
  );
}

export function Card({ className = '', children, ...rest }) {
  return (
    <div className={`card ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, icon: Icon }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink-100 px-5 py-4">
      <div className="flex items-start gap-3">
        {Icon ? (
          <span className="mt-0.5 grid h-8 w-8 place-items-center rounded-xl bg-brand-50 text-brand-600">
            <Icon size={16} />
          </span>
        ) : null}
        <div>
          <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
          {subtitle ? <p className="mt-0.5 text-xs text-ink-500">{subtitle}</p> : null}
        </div>
      </div>
      {action}
    </div>
  );
}

export function Button({ variant = 'primary', size = 'md', loading = false, className = '', children, ...rest }) {
  const variants = { primary: 'btn-primary', secondary: 'btn-secondary', ghost: 'btn-ghost', danger: 'btn-danger' };
  const sizes = { sm: 'px-2.5 py-1.5 text-xs', md: '', lg: 'px-4 py-2.5 text-sm' };
  return (
    <button className={`${variants[variant]} ${sizes[size]} ${className}`} disabled={loading || rest.disabled} {...rest}>
      {loading ? <Loader2 size={15} className="animate-spin" /> : null}
      {children}
    </button>
  );
}

export const Input = forwardRef(function Input({ label, hint, error, className = '', ...rest }, ref) {
  return (
    <label className="block">
      {label ? <span className="label">{label}</span> : null}
      <input ref={ref} className={`input ${error ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''} ${className}`} {...rest} />
      {error ? <span className="mt-1 block text-xs text-rose-600">{error}</span> : hint ? <span className="mt-1 block text-xs text-ink-400">{hint}</span> : null}
    </label>
  );
});

export function SearchInput({ value, onChange, placeholder = 'Search…', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input pl-9" />
    </div>
  );
}

export function Select({ label, children, className = '', ...rest }) {
  return (
    <label className="block">
      {label ? <span className="label">{label}</span> : null}
      <select className={`input ${className}`} {...rest}>
        {children}
      </select>
    </label>
  );
}

export function Textarea({ label, hint, className = '', ...rest }) {
  return (
    <label className="block">
      {label ? <span className="label">{label}</span> : null}
      <textarea className={`input min-h-24 resize-y ${className}`} {...rest} />
      {hint ? <span className="mt-1 block text-xs text-ink-400">{hint}</span> : null}
    </label>
  );
}

export function Avatar({ name, size = 40, tone = 'brand', className = '' }) {
  const palette = {
    brand: 'bg-brand-100 text-brand-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    violet: 'bg-violet-100 text-violet-700',
    amber: 'bg-amber-100 text-amber-700',
  };
  const s = { width: size, height: size, fontSize: size * 0.36 };
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-semibold ${palette[tone] ?? palette.brand} ${className}`} style={s} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function ProgressBar({ value = 0, tone = 'brand', height = 8, className = '' }) {
  const colors = { brand: 'bg-brand-500', emerald: 'bg-emerald-500', amber: 'bg-amber-500', rose: 'bg-rose-500', sky: 'bg-sky-500' };
  return (
    <div className={`w-full overflow-hidden rounded-full bg-ink-200/70 ${className}`} style={{ height }}>
      <div className={`h-full rounded-full ${colors[tone] ?? colors.brand} transition-all duration-700`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Spinner({ className = '' }) {
  return <Loader2 className={`animate-spin text-brand-500 ${className}`} />;
}

export function Stat({ label, value, hint, icon: Icon, tone = 'brand' }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    sky: 'bg-sky-50 text-sky-600',
    violet: 'bg-violet-50 text-violet-600',
  };
  return (
    <div className="card card-hover p-5">
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-500">{label}</p>
        {Icon ? (
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}>
            <Icon size={17} />
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-ink-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-ink-500">{hint}</p> : null}
    </div>
  );
}
