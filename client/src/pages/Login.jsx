import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Check, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, UserRound, Users } from 'lucide-react';
import { useSession } from '../context/SessionContext.jsx';
import { Avatar, Badge, Button, Input, Select } from '../components/ui/primitives.jsx';

const FEATURES = [
  'Evidence-backed skills, not self-reported checkboxes',
  'Hidden talent found by matching skills, never job titles',
  'Train, Move or Hire for every skill gap',
];

export default function Login() {
  const { signedIn, signIn, employees } = useSession();
  const navigate = useNavigate();
  const [email, setEmail] = useState('hr.manager@nimbus-retail.example');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [busy, setBusy] = useState(false);

  if (signedIn) return <Navigate to="/" replace />;

  const enterAsHr = () => {
    signIn({ role: 'hr' });
    navigate('/', { replace: true });
  };

  const enterAsEmployee = () => {
    if (!employeeId) return;
    signIn({ role: 'employee', employeeId });
    navigate('/portal', { replace: true });
  };

  const submit = (e) => {
    e.preventDefault();
    setBusy(true);
    // Demo only: any password is accepted. This is not real authentication.
    setTimeout(() => {
      enterAsHr();
      setBusy(false);
    }, 350);
  };

  return (
    <div className="grid min-h-full lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-900 p-10 text-white lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_10%,rgba(99,102,241,0.35),transparent),radial-gradient(50%_40%_at_90%_90%,rgba(139,92,246,0.25),transparent)]" />
        <div className="relative">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 shadow-lg shadow-brand-500/30">
              <BrainCircuit size={21} />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-semibold">Nimbus</span>
              <span className="block text-[11px] text-ink-400">Talent Graph</span>
            </span>
          </div>
        </div>
        <div className="relative max-w-md">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight">Find the talent you already have.</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-300">
            Nimbus matches your people to new projects using evidence-backed skills, then tells you where to train, move or hire.
          </p>
          <ul className="mt-6 space-y-2.5">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-ink-200">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/20 text-emerald-400">
                  <Check size={12} strokeWidth={3} />
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-[11px] text-ink-500">Nimbus Retail · Human Capital Exchange · all data is synthetic</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-ink-100 px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-5 flex items-center gap-2.5 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 text-white"><BrainCircuit size={18} /></span>
            <span className="text-sm font-semibold text-ink-900">Nimbus Talent Graph</span>
          </div>

          <div className="card p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-ink-900">Sign in</h2>
              <Badge tone="amber" icon={Sparkles}>Demo mode</Badge>
            </div>
            <p className="mt-1 text-sm text-ink-500">Use any of the demo accounts below. No real credentials are checked.</p>

            <form onSubmit={submit} className="mt-5 space-y-3">
              <div className="relative">
                <Mail size={15} className="pointer-events-none absolute left-3 top-[38px] text-ink-400" />
                <Input label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" autoComplete="username" />
              </div>
              <div className="relative">
                <Lock size={15} className="pointer-events-none absolute left-3 top-[38px] text-ink-400" />
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-10"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2 top-[30px] rounded-md p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <Button type="submit" className="w-full justify-center" loading={busy}>
                <ShieldCheck size={15} /> Sign in as HR Manager
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-ink-400">
              <span className="h-px flex-1 bg-ink-200" /> or continue as <span className="h-px flex-1 bg-ink-200" />
            </div>

            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <Select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} aria-label="Choose an employee">
                <option value="">Choose an employee…</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.full_name} — {e.designation}</option>
                ))}
              </Select>
              <Button variant="secondary" onClick={enterAsEmployee} disabled={!employeeId} className="justify-center">
                <UserRound size={15} /> Open portal
              </Button>
            </div>

            <div className="mt-5 grid gap-2">
              <button onClick={enterAsHr} className="flex items-center gap-3 rounded-xl border border-ink-200 p-2.5 text-left transition hover:border-brand-300 hover:bg-brand-50/40">
                <Avatar name="HR Manager" size={34} tone="brand" />
                <span className="flex-1">
                  <span className="block text-sm font-medium text-ink-800">HR / Hiring Manager</span>
                  <span className="block text-[11px] text-ink-500">Full access to every module</span>
                </span>
                <ArrowRight size={15} className="text-ink-400" />
              </button>
              <button onClick={() => { setEmployeeId('2'); }} className="flex items-center gap-3 rounded-xl border border-ink-200 p-2.5 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40">
                <Avatar name="Priya Raghavan" size={34} tone="emerald" />
                <span className="flex-1">
                  <span className="block text-sm font-medium text-ink-800">Priya Raghavan</span>
                  <span className="block text-[11px] text-ink-500">Finance Analyst · the hidden-talent example</span>
                </span>
                <Users size={15} className="text-ink-400" />
              </button>
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-400">
            Demo only: no passwords are stored and no real authentication happens. All employee data is fictional.
          </p>
        </div>
      </div>
    </div>
  );
}
