import { useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Camera,
  CalendarRange,
  CircleDollarSign,
  FileBarChart,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  ParkingSquare,
  Settings,
  ShieldAlert,
  Sparkles,
  Ticket,
  TriangleAlert,
  UsersRound,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { TEMPLE, formatNumber } from '@shared/index';
import { useAuthStore, canAccess } from '@/store/authStore';
import { useCrowdStore } from '@/store/crowdStore';
import { useClock, useLiveCrowd } from '@/hooks';
import { Badge, Button, LiveDot, TempleLogo } from '@/components/ui';
import { cn } from '@/lib/cn';

interface NavItem {
  to: string;
  label: string;
  Icon: typeof LayoutDashboard;
  end?: boolean;
  children?: Array<{ to: string; label: string }>;
}

const NAV: Array<{ section: string; items: NavItem[] }> = [
  {
    section: 'Command',
    items: [
      { to: '/', label: 'Dashboard', Icon: LayoutDashboard, end: true },
      {
        to: '/crowd',
        label: 'Crowd Management',
        Icon: UsersRound,
        children: [
          { to: '/crowd/alerts', label: 'Alerts' },
          { to: '/crowd/incidents', label: 'Incidents' },
        ],
      },
      {
        to: '/cctv',
        label: 'CCTV',
        Icon: Camera,
        children: [
          { to: '/cctv/playback', label: 'Playback' },
          { to: '/cctv/health', label: 'Camera Health' },
        ],
      },
      {
        to: '/queue',
        label: 'Queue & Tokens',
        Icon: Ticket,
        children: [{ to: '/queue/slots', label: 'Slot Management' }],
      },
      { to: '/parking', label: 'Parking', Icon: ParkingSquare },
    ],
  },
  {
    section: 'Operations',
    items: [
      { to: '/events', label: 'Events', Icon: CalendarRange },
      { to: '/donations', label: 'Donations', Icon: CircleDollarSign },
      { to: '/seva', label: 'Seva Manager', Icon: Sparkles },
      { to: '/annadanam', label: 'Annadanam', Icon: UtensilsCrossed },
      { to: '/staff', label: 'Staff & Volunteers', Icon: ShieldAlert },
    ],
  },
  {
    section: 'System',
    items: [
      { to: '/notifications', label: 'Notifications', Icon: Bell },
      { to: '/reports', label: 'Reports', Icon: FileBarChart },
      { to: '/settings', label: 'Settings', Icon: Settings },
    ],
  },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-admin-navy">
      {/* Desktop rail — Temple Green, per the brand spec */}
      <aside className="hidden w-[15.5rem] shrink-0 bg-rail-gradient shadow-rail lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile rail */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-temple-deep-900/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="absolute left-0 top-0 h-full w-[16rem] overflow-y-auto bg-rail-gradient"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            >
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[100rem] flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  return (
    <div className="scroll-dark flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-temple-deep-600/60 px-4 py-4">
        <TempleLogo size="sm" rounded="rounded-xl" className="ring-1 ring-temple-gold/40" />
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold text-white">Azhagan Murugan</p>
          <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-temple-gold-300">
            Command Centre
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin sections">
        {NAV.map((group) => {
          const visible = group.items.filter((item) => !user || canAccess(user.role, item.to));
          if (visible.length === 0) return null;

          return (
            <div key={group.section} className="mb-5">
              <p className="px-2.5 pb-2 text-[0.625rem] font-bold uppercase tracking-[0.16em] text-temple-deep-500">
                {group.section}
              </p>
              <ul className="space-y-0.5">
                {visible.map((item) => {
                  const expanded =
                    item.children &&
                    (location.pathname === item.to || location.pathname.startsWith(`${item.to}/`));
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          cn(
                            'group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-150',
                            isActive
                              ? 'bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                              : 'text-slate-rail hover:bg-white/5 hover:text-white',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {/* Gold marker on the selected row — the one place
                                Saffron Gold appears in the rail, so it reads. */}
                            <span
                              className={cn(
                                'absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-temple-gold transition-opacity',
                                isActive ? 'opacity-100' : 'opacity-0',
                              )}
                              aria-hidden
                            />
                            <item.Icon
                              className={cn(
                                'h-4 w-4 shrink-0 transition-colors',
                                isActive ? 'text-temple-gold' : 'text-temple-deep-500 group-hover:text-temple-gold-300',
                              )}
                              aria-hidden
                            />
                            {item.label}
                          </>
                        )}
                      </NavLink>

                      {expanded && item.children && (
                        <ul className="ml-[1.4rem] mt-0.5 space-y-0.5 border-l border-temple-deep-600 pl-3">
                          {item.children.map((child) => (
                            <li key={child.to}>
                              <NavLink
                                to={child.to}
                                onClick={onNavigate}
                                className={({ isActive }) =>
                                  cn(
                                    'block rounded-md px-2 py-1.5 text-2xs transition-colors',
                                    isActive
                                      ? 'font-semibold text-temple-gold'
                                      : 'text-slate-rail hover:text-white',
                                  )
                                }
                              >
                                {child.label}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-temple-deep-600/60 px-4 py-3">
        <p className="text-2xs leading-relaxed text-slate-rail">
          {TEMPLE.address.line2} · {TEMPLE.address.pincode}
        </p>
        <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-white/5 px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wider text-temple-deep-500">
          Prototype · simulated data
        </p>
      </div>
    </div>
  );
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { snapshot } = useLiveCrowd();
  const lockdown = useCrowdStore((s) => s.lockdown);
  const liveAlerts = useCrowdStore((s) => s.liveAlerts);
  const now = useClock();

  const openAlerts = liveAlerts.filter((a) => !a.resolvedAt).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-admin-border bg-white/85 px-4 backdrop-blur-md lg:px-6">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="rounded-lg p-2 text-ink-soft transition-colors hover:bg-admin-accent hover:text-ink lg:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden />
      </button>

      <LiveDot />

      <div className="hidden items-center gap-5 sm:flex">
        <Metric label="On premises" value={formatNumber(snapshot.totalCount)} />
        <Metric label="Wait" value={`${snapshot.estimatedWaitMin}m`} />
      </div>

      {lockdown && (
        <Badge tone="crimson" icon={<TriangleAlert className="h-3 w-3" />}>
          LOCKDOWN ACTIVE
        </Badge>
      )}

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <span className="hidden font-mono text-xs tabular text-ink-mute md:block">
          {now.toLocaleTimeString('en-IN', { hour12: false })}
        </span>

        <button
          type="button"
          onClick={() => navigate('/crowd/alerts')}
          aria-label={`${openAlerts} open alerts`}
          className="relative rounded-lg p-2 text-ink-soft transition-colors hover:bg-admin-accent hover:text-ink"
        >
          <Flame className="h-4 w-4" aria-hidden />
          {openAlerts > 0 && (
            <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-temple-crimson px-1 font-mono text-[0.6rem] font-bold text-white ring-2 ring-white">
              {openAlerts > 9 ? '9+' : openAlerts}
            </span>
          )}
        </button>

        {user && (
          <div className="flex items-center gap-2 border-l border-admin-border pl-2 sm:pl-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-temple-deep font-mono text-2xs font-bold text-temple-gold-300">
              {user.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}
            </span>
            <div className="hidden leading-tight sm:block">
              <p className="text-xs font-semibold text-ink">{user.name}</p>
              <p className="text-2xs capitalize text-ink-mute">{user.role.replace('-', ' ')}</p>
            </div>
            <Button
              size="xs"
              variant="ghost"
              aria-label="Sign out"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex flex-col leading-tight">
      <span className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-ink-mute">
        {label}
      </span>
      <span className="font-mono text-sm font-semibold tabular text-ink">{value}</span>
    </span>
  );
}

/** Page title block used at the top of every admin page. */
export function PageTitle({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-admin-border pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-xs leading-relaxed text-ink-mute">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

export { X };
