import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, Layout, List } from 'lucide-react';
import { DEMO_ACCOUNTS, useAuthStore } from '@/store/authStore';
import { TempleLogo, Modal } from '@/components/ui';
import { TEMPLE } from '@shared/index';

export default function LoginPage() {
  const { login, user } = useAuthStore();
  const navigate = useNavigate(),
    location = useLocation();
  const [email, setEmail] = useState('');
  const [visible, show] = useState(false);
  const [compact, resize] = useState(false);
  const [swap, flip] = useState(false);
  const [help, open] = useState(false);
  const [busy, submit] = useState(false);
  if (user) return <Navigate to="/" replace />;
  return (
    <main className="login-screen">
      <div className={'login-card ' + (compact ? 'compact ' : '') + (swap ? 'swap' : '')}>
        <section>
          <strong className="flex items-center justify-center gap-3">
            <TempleLogo rounded="rounded-lg" />
            {TEMPLE.name} ERP
          </strong>
          <h1>Login</h1>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              submit(true);
              await login(email.trim() || DEMO_ACCOUNTS[0].email, 'demo');
              navigate(location.state?.from || '/', { replace: true });
            }}
          >
            <label htmlFor="email">Email</label>
            <div>
              <User />
              <input
                type="email"
                id="email"
                placeholder="Enter your email address"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <label htmlFor="password">Password</label>
            <div>
              <Lock />
              <input
                id="password"
                type={visible ? 'text' : 'password'}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              <button
                type="button"
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => show(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
            <footer>
              <button className="solid" disabled={busy}>
                {busy ? 'Signing in…' : 'Sign In'}
              </button>
              <button type="button" onClick={() => open(true)}>
                Forgot Password ?
              </button>
            </footer>
          </form>
          <div className="login-options">
            <button onClick={() => resize(!compact)}>
              <List />
              {compact ? 'Full' : 'Compact'}
            </button>
            {!compact && (
              <button onClick={() => flip(!swap)}>
                <Layout />
                Swap
              </button>
            )}
          </div>
        </section>
        {!compact && (
          <aside>
            <b>Divine Governance • Murugan Temple ERP</b>
            <h2>Unified Temple ERP</h2>
          </aside>
        )}
      </div>
      <Modal open={help} onClose={() => open(false)} title="Demo sign-in">
        <p>No password is needed. Select Sign In for admin access, or choose a demo account.</p>
        {DEMO_ACCOUNTS.map((a) => (
          <button
            className="block mt-3 font-bold"
            key={a.email}
            onClick={() => {
              setEmail(a.email);
              open(false);
            }}
          >
            {a.name} · {a.department}
          </button>
        ))}
      </Modal>
    </main>
  );
}
