import { useState, useEffect, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  Flame,
  Home,
  IndianRupee,
  Landmark,
  LogOut,
  Menu,
  Megaphone,
  Sun,
  Ticket,
  Utensils,
  X,
} from 'lucide-react';
import { TEMPLE } from '@shared/index';
import { TempleLogo } from '@/components/ui';
import { useAuthStore, canAccess } from '@/store/authStore';
import { useClock, useLiveCrowd } from '@/hooks';
import { useCrowdStore } from '@/store/crowdStore';
import { getActiveAlerts } from '@/lib/services';

const menu = [
  ['/', 'Dashboard', Home],
  ['/crowd', 'AI Heatmap', Flame],
  ['/cctv', 'CCTV Monitor', Camera],
  ['/operations', 'Temple Operations', Landmark],
  ['/events', 'Events', CalendarDays],
  ['/campaigns', 'Campaigns', Megaphone],
  ['/bookings', 'Bookings', Ticket],
  ['/donations', 'Donations & Funds', IndianRupee],
  ['/annadanam', 'Annadhanam', Utensils],
] as const;
const tools = [
  ['/overview', 'Operations overview'],
  ['/crowd/alerts', 'Alerts'],
  ['/crowd/incidents', 'Incidents'],
  ['/queue', 'Queue & Tokens'],
  ['/queue/slots', 'Slot Management'],
  ['/seva', 'Seva Manager'],
  ['/notifications', 'Notifications'],
  ['/reports', 'Reports'],
  ['/settings', 'Settings'],
];
export function AdminShell({ children }: { children: ReactNode }) {
  const { user, logout: clearSession } = useAuthStore();
  const navigate = useNavigate();
  function logout() {
    clearSession();
    navigate('/login', { replace: true });
  }
  const [small, collapse] = useState(false);
  const [mobile, show] = useState(false);
  const [panel, set] = useState('');
  const { pathname } = useLocation();
  const now = useClock();
  useLiveCrowd();
  const live = useCrowdStore((s) => s.liveAlerts);
  const resolved = useCrowdStore((s) => s.resolvedSeeded);
  const alerts = [...live, ...getActiveAlerts()].filter(
    (a) => !a.resolvedAt && !resolved.has(a.id),
  );
  useEffect(() => {
    show(false);
    set('');
    window.scrollTo(0, 0);
  }, [pathname]);
  if (!user) return null;
  const initial = user.name[0];
  return (
    <div
      className={'portal ' + (small ? 'mini ' : '') + (mobile ? 'reveal' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          set('');
          show(false);
        }
      }}
    >
      {mobile && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => show(false)}
        />
      )}
      <aside className="rail">
        <header>
          <TempleLogo size="sm" />
          <div>
            Murugan<small>ADMIN PORTAL</small>
          </div>
          <button
            className="hidden md:block"
            aria-label={small ? 'Expand navigation' : 'Collapse navigation'}
            aria-expanded={!small}
            onClick={() => collapse(!small)}
          >
            {small ? <ChevronRight /> : <ChevronLeft />}
          </button>
          <button className="md:hidden" aria-label="Close navigation" onClick={() => show(false)}>
            <X />
          </button>
        </header>
        <nav aria-label="Admin navigation">
          {menu
            .filter(([path]) => canAccess(user.role, path))
            .map(([path, label, Icon]) => (
              <NavLink
                key={path}
                to={path}
                title={label}
                aria-label={label}
                onClick={() => show(false)}
              >
                <Icon />
                <span>{label}</span>
              </NavLink>
            ))}
        </nav>
        <footer>
          <div className="flex gap-3 items-center">
            <strong>{initial}</strong>
            <span>
              {user.name}
              <small>{user.role === 'super-admin' ? 'Admin' : user.department}</small>
            </span>
          </div>
          <button onClick={logout} aria-label="Logout">
            <LogOut />
            <span>Logout</span>
          </button>
        </footer>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="portal-top">
          <button className="md:hidden" onClick={() => show(true)} aria-label="Open navigation">
            <Menu />
          </button>
          <b className="live-chip">● &nbsp; LIVE</b>
          <span className="pill">
            <Landmark />
            {TEMPLE.name}
          </span>
          <div className="grow" />
          <span className="hidden sm:flex gap-2 items-center">
            <CalendarDays />
            <b>
              {now.toLocaleTimeString('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'Asia/Kolkata',
              })}
            </b>
            {now.toLocaleDateString('en-GB', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              timeZone: 'Asia/Kolkata',
            })}
          </span>
          <span className="pill hidden lg:flex" title="Demo weather">
            Hosur <b>29°C</b> <Sun />
          </span>
          <button
            aria-label="Notifications"
            className="relative"
            onClick={() => set(panel === 'alerts' ? '' : 'alerts')}
          >
            <Bell />
            <sup>{alerts.length}</sup>
          </button>
          <button
            className="avatar"
            aria-label="Admin tools"
            onClick={() => set(panel === 'tools' ? '' : 'tools')}
          >
            {initial}
          </button>
          {panel && (
            <>
              <button
                className="fixed inset-0 cursor-default"
                aria-label="Close panel"
                onClick={() => set('')}
              />
              <div className="portal-menu box">
                {panel === 'alerts' ? (
                  <>
                    <h2>Active alerts</h2>
                    {alerts.slice(0, 5).map((a) => (
                      <Link to="/crowd/alerts" key={a.id}>
                        <b>{a.zoneName}</b>
                        <p>{a.message}</p>
                      </Link>
                    ))}
                    <Link to="/crowd/alerts">View all alerts</Link>
                  </>
                ) : (
                  <>
                    <h2>{user.name}</h2>
                    {tools
                      .filter(([p]) => canAccess(user.role, p))
                      .map(([p, l]) => (
                        <Link key={p} onClick={() => set('')} to={p}>
                          {l}
                        </Link>
                      ))}
                    <button onClick={logout}>Logout</button>
                  </>
                )}
              </div>
            </>
          )}
        </header>
        <main className="portal-main">{children}</main>
      </div>
    </div>
  );
}
export function PageTitle({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  const { pathname } = useLocation();
  const Icon = menu.find(([p]) => p === pathname)?.[2] ?? Landmark;
  return (
    <header className="page-banner">
      <Icon />
      <div className="flex-1">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </header>
  );
}
export { X };
