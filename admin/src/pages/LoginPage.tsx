import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Camera, LogIn, ShieldCheck, UsersRound } from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { DEMO_ACCOUNTS, useAuthStore } from '@/store/authStore';
import { Badge, Button, Input, TempleLogo } from '@/components/ui';

interface FormValues {
  email: string;
  password: string;
}

/**
 * Split login. The left panel is Temple Green and carries the brand; the right
 * is the Warm Ivory workspace the operator is about to enter, so the sign-in
 * already looks like the product rather than a gate in front of it.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    defaultValues: { email: 'admin@azhaganmurugan.org', password: 'demo' },
  });

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      const signedIn = await login(values.email, values.password);
      toast.success(`Signed in as ${signedIn.name}`);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from !== '/login' ? from : '/', { replace: true });
    } catch {
      toast.error('Enter a valid email address and any password');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* ------------------------------------------------------ Brand panel */}
      <aside className="relative hidden overflow-hidden bg-rail-gradient p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -right-24 top-16 h-[30rem] w-[30rem] rounded-full bg-temple-gold/10 blur-3xl" />
          <span className="absolute -bottom-10 -left-6 font-display text-[22rem] leading-none text-white/[0.035]">
            ௐ
          </span>
          {/* Hill silhouettes — the temple sits on one. */}
          <svg
            viewBox="0 0 800 300"
            className="absolute bottom-0 left-0 w-full"
            preserveAspectRatio="none"
          >
            <path d="M0 190 L180 96 L340 176 L520 78 L660 158 L800 104 L800 300 L0 300 Z" fill="#06201A" opacity="0.75" />
            <path d="M0 236 L200 168 L420 228 L600 160 L800 224 L800 300 L0 300 Z" fill="#051A14" />
          </svg>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <TempleLogo size="md" rounded="rounded-xl" className="ring-1 ring-temple-gold/40" />
          <div>
            <p className="font-display text-base font-semibold text-white">{TEMPLE.name}</p>
            <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-temple-gold-300">
              Command Centre
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-4xl font-semibold leading-tight text-white">
            Every zone, every camera, one screen.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-rail">
            Live crowd density across seven zones, fourteen cameras and the hilltop bottleneck —
            watched continuously so staff can act before a queue becomes a crush.
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-4">
            <Highlight Icon={UsersRound} value="7" label="Monitored zones" />
            <Highlight Icon={Camera} value="14" label="CCTV cameras" />
          </dl>
        </div>

        <p className="relative z-10 text-2xs text-temple-deep-500">
          {TEMPLE.address.line2} · Hosur {TEMPLE.address.pincode}
        </p>
      </aside>

      {/* ------------------------------------------------------------ Form */}
      <main className="flex items-center justify-center bg-admin-navy p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          {/* Compact brand lockup, shown only where the panel is hidden. */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <TempleLogo size="md" rounded="rounded-xl" className="ring-1 ring-temple-gold/40" />
            <div>
              <p className="font-display text-base font-semibold text-ink">{TEMPLE.name}</p>
              <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-temple-gold-700">
                Command Centre
              </p>
            </div>
          </div>

          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Sign in</h1>
          <p className="mt-1.5 text-xs text-ink-mute">
            Temple staff, security and committee access.
          </p>

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="username"
              placeholder="you@azhaganmurugan.org"
              error={form.formState.errors.email?.message}
              {...form.register('email', {
                required: 'Required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              error={form.formState.errors.password?.message}
              {...form.register('password', { required: 'Required' })}
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              loading={submitting}
              leftIcon={<LogIn className="h-4 w-4" />}
            >
              Sign in to command centre
            </Button>
          </form>

          <div className="mt-7 rounded-xl border border-admin-border bg-white p-3.5 shadow-panel">
            <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-wider text-ink-mute">
              <ShieldCheck className="h-3.5 w-3.5 text-temple-green" aria-hidden />
              Prototype accounts — any password works
            </p>
            <ul className="mt-2.5 space-y-1">
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.email}>
                  <button
                    type="button"
                    onClick={() => {
                      form.setValue('email', account.email);
                      form.setValue('password', 'demo');
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-admin-accent"
                  >
                    <span className="truncate font-mono text-2xs text-ink-soft">
                      {account.email}
                    </span>
                    <Badge tone="gold">{account.role}</Badge>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 text-center text-2xs text-ink-mute">
            No real authentication — this is a demonstration build.
          </p>
        </motion.div>
      </main>
    </div>
  );
}

function Highlight({
  Icon,
  value,
  label,
}: {
  Icon: typeof Camera;
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
      <Icon className="h-4 w-4 text-temple-gold" aria-hidden />
      <dd className="mt-2 font-mono text-2xl font-semibold tabular text-white">{value}</dd>
      <dt className="text-2xs uppercase tracking-wider text-slate-rail">{label}</dt>
    </div>
  );
}
