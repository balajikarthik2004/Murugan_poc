import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Copy,
  Eye,
  Plus,
  Search,
  Wallet,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { formatINR, type TempleEvent } from '@shared/index';
import { getEvents } from '@/lib/services';
import {
  type CampaignStore,
  type Campaign,
  campaignStatus,
  coverOf,
  dateInIndia,
  eventMismatch,
  festivalDate,
  total,
} from '@/lib/campaigns';

export default function CampaignLibrary({
  store,
  now,
  view,
  start,
  copy,
}: {
  store: CampaignStore;
  now: Date;
  view: (id: string, preview?: boolean) => void;
  start: (e: TempleEvent) => void;
  copy: (c: Campaign) => void;
}) {
  const [query, search] = useState('');
  const [filter, setFilter] = useState('');
  const [sort, order] = useState('Festival date');
  const today = dateInIndia(now);
  const events = getEvents();
  const unplanned = events.filter(
    (e) =>
      !e.cancelled &&
      e.type !== 'maintenance' &&
      format(e.date, 'yyyy-MM-dd') >= today &&
      !store.campaigns.some((c) => c.id === e.id),
  );
  const status = (c: Campaign) =>
    eventMismatch(
      c,
      events.find((e) => e.id === c.id),
    )
      ? 'Review needed'
      : campaignStatus(c, store.notices, now);
  const active = store.campaigns.filter((c) => c.date >= today && status(c) !== 'Review needed');
  const list = store.campaigns
    .filter(
      (c) =>
        (!filter || filter === status(c)) &&
        (c.name + ' ' + c.tamil).toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'Budget'
        ? total(b) - total(a)
        : sort === 'Name'
          ? a.name.localeCompare(b.name)
          : Number(a.date < today) - Number(b.date < today) || a.date.localeCompare(b.date),
    );
  const next = active.sort((a, b) => a.date.localeCompare(b.date))[0];
  const budget = active.reduce((n, c) => n + total(c), 0);
  const pledged = active.reduce((n, c) => n + c.pledged, 0);
  const shortfall = active.reduce((n, c) => n + Math.max(0, total(c) - c.pledged), 0);
  return (
    <div className="library">
      {next && (
        <div className="feature-row">
          <section
            className="featured"
            style={{
              backgroundImage:
                'linear-gradient(90deg,#072c24 1%,#072c24ed 30%,#072c2422 92%),url(/images/events/' +
                next.cover +
                '.jpg)',
            }}
          >
            <span>
              Next campaign &nbsp; / &nbsp; {status(next)}
              {next.sample ? ' · Sample' : ''}
            </span>
            <h2>{next.name}</h2>
            {next.tamil && <div lang="ta">{next.tamil}</div>}
            <p>
              <CalendarDays />
              {festivalDate(next)}
            </p>
            <div className="fest-actions">
              <button className="fest-btn" onClick={() => view(next.id)}>
                Open campaign <ArrowRight />
              </button>
              <button className="fest-btn" onClick={() => view(next.id, true)}>
                <Eye />
                Preview
              </button>
            </div>
          </section>
          <section className="fest-box fund-report">
            <h2>
              <Wallet />
              Upcoming budgets
            </h2>
            <strong>{formatINR(budget)}</strong>
            <p>
              Across {active.length} upcoming campaign{active.length === 1 ? '' : 's'}
            </p>
            <progress value={budget - shortfall} max={budget || 1} />
            <div className="fest-line">
              <div>
                Pledged<b>{formatINR(pledged)}</b>
              </div>
              <div>
                Still needed<b>{formatINR(shortfall)}</b>
              </div>
            </div>
          </section>
        </div>
      )}
      <div className="event-layout">
        <section className="fest-box collection">
          <div className="fest-line">
            <h2>
              All campaigns <small>{store.campaigns.length}</small>
            </h2>
            <button
              className="back"
              onClick={() => {
                search('');
                setFilter(filter === 'Scheduled' ? '' : 'Scheduled');
              }}
            >
              <Clock />
              {store.campaigns.filter((c) => status(c) === 'Scheduled').length} scheduled
            </button>
          </div>
          <div className="planner-tools">
            <label className="plan-search">
              <Search />
              <input
                type="search"
                placeholder="Search campaigns"
                aria-label="Search campaigns"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <select
              aria-label="Filter campaigns by status"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              {['Draft', 'Revised draft', 'Scheduled', 'Announced', 'Review needed', 'Ended'].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
            <select
              aria-label="Sort campaigns"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              <option>Festival date</option>
              <option>Budget</option>
              <option>Name</option>
            </select>
          </div>
          {list.map((c) => (
            <article className="campaign-item" key={c.id}>
              <button className="event-row" onClick={() => view(c.id)}>
                <img alt="" src={'/images/events/' + c.cover + '.jpg'} />
                <div>
                  <b>{c.name}</b>
                  <span>{format(new Date(c.date + 'T12:00'), 'd MMM yyyy')}</span>
                </div>
                <span className="phase">{status(c)}</span>
                <ChevronRight />
              </button>
              <div className="fest-line plan-cost">
                <div>
                  Estimated cost<b>{formatINR(total(c))}</b>
                </div>
                <div>
                  Pledged<b>{formatINR(c.pledged)}</b>
                </div>
                <div>
                  Activities<b>{c.programme.length}</b>
                </div>
              </div>
              <div className="fest-actions">
                <button className="back" onClick={() => view(c.id, true)}>
                  <Eye />
                  Preview
                </button>
                <button className="back" onClick={() => copy(c)}>
                  <Copy />
                  Duplicate
                </button>
                <button className="back" onClick={() => view(c.id)}>
                  Manage <ArrowRight />
                </button>
              </div>
            </article>
          ))}
          {!list.length && (
            <div className="empty-plan">
              <Search />
              <h2>
                {store.campaigns.length ? 'No matching campaigns' : 'Create your first campaign'}
              </h2>
              {store.campaigns.length ? (
                <button
                  className="back"
                  onClick={() => {
                    search('');
                    setFilter('');
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <p>Start with an upcoming event or create a new plan.</p>
              )}
            </div>
          )}
        </section>
        <section className="fest-box opportunity">
          <h2>
            <CalendarDays />
            Upcoming events
          </h2>
          <p>Start a campaign from the calendar.</p>
          {unplanned.slice(0, 5).map((e) => (
            <button className="event-row" key={e.id} onClick={() => start(e)}>
              <img src={'/images/events/' + coverOf(e) + '.jpg'} alt="" />
              <div>
                <b>{e.name}</b>
                <span>{format(e.date, 'd MMM yyyy')}</span>
              </div>
              <Plus />
            </button>
          ))}
          {!unplanned.length && (
            <p>
              <CheckCircle2 />
              All upcoming events have campaigns.
            </p>
          )}
          <Link to="/events" className="back">
            Full calendar <ArrowRight />
          </Link>
        </section>
      </div>
    </div>
  );
}
