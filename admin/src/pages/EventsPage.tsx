import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  eachDayOfInterval,
  format,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  List,
  MapPin,
  Megaphone,
  Pencil,
  Plus,
  Search,
  UsersRound,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { type TempleEvent, saveCalendarEvent } from '@shared/index';
import { getEvents } from '@/lib/services';
import { loadCampaigns, dateInIndia, coverOf, clock } from '@/lib/campaigns';
import { Modal } from '@/components/ui';
import EventEditor, { eventTypes, newEvent } from './EventEditor';
import './CampaignsPage.css';
import './Planning.css';

const keyOf = (d: Date) => format(d, 'yyyy-MM-dd');
const onDay = (e: TempleEvent, key: string) =>
  keyOf(e.date) <= key && keyOf(e.endDate ?? e.date) >= key;
const gap = (e: TempleEvent) =>
  Math.max(0, (e.volunteersNeeded ?? 0) - (e.volunteersAssigned ?? 0));
const dateLabel = (e: TempleEvent) =>
  format(e.date, 'd MMM yyyy · h:mm a') +
  (e.endDate
    ? ' – ' +
      format(e.endDate, keyOf(e.date) === keyOf(e.endDate) ? 'h:mm a' : 'd MMM yyyy · h:mm a')
    : '');
const cover = (e: TempleEvent) => '/images/events/' + coverOf(e) + '.jpg';
const busy = (e: TempleEvent) => ['high', 'very-high', 'extreme'].includes(e.expectedCrowd);

export default function EventsPage() {
  const [params, setParams] = useSearchParams();
  const today = dateInIndia(),
    now = new Date(today + 'T12:00:00');
  const [events, setEvents] = useState(getEvents);
  const [store] = useState(() => {
    try {
      return loadCampaigns();
    } catch {
      return null;
    }
  });
  const linked = (e: TempleEvent) => store?.campaigns.some((c) => c.id === e.id);
  const scheduled = (e: TempleEvent) =>
    store?.notices.some((n) => n.campaignId === e.id && n.at > Date.now()) ?? false;
  const initial = events.find((e) => e.id === params.get('id'));
  const [focus, setFocus] = useState(initial?.date ?? now);
  const [day, choose] = useState(initial ? keyOf(initial.date) : '');
  const [selectedId, select] = useState(initial?.id);
  const [agenda, toggle] = useState(false);
  const [query, search] = useState('');
  const [category, filter] = useState('');
  const [scope, range] = useState(initial?.cancelled ? 'Cancelled' : 'Active');
  const [editor, edit] = useState<TempleEvent | null>(null);
  const [confirm, ask] = useState(false);
  const filtered = events.filter(
    (e) =>
      (!category || e.type === category) &&
      [e.name, e.nameTA, e.venue].join(' ').toLowerCase().includes(query.trim().toLowerCase()) &&
      (scope === 'Cancelled'
        ? e.cancelled
        : !e.cancelled &&
          (scope === 'Needs volunteers'
            ? gap(e) > 0
            : scope === 'High attendance'
              ? busy(e)
              : true)),
  );
  const from = startOfMonth(focus),
    to = endOfMonth(focus);
  const days = eachDayOfInterval({ start: startOfWeek(from), end: endOfWeek(to) });
  const visible = filtered.filter((e) =>
    agenda
      ? scope === 'Past'
        ? keyOf(e.endDate ?? e.date) < today
        : scope === 'Cancelled' || keyOf(e.endDate ?? e.date) >= today
      : day
        ? onDay(e, day)
        : e.date <= to && (e.endDate ?? e.date) >= from,
  );
  const selected =
    visible.find((e) => e.id === selectedId) ??
    visible.find((e) => keyOf(e.endDate ?? e.date) >= today) ??
    visible[0];
  const upcoming = events.filter((e) => !e.cancelled && keyOf(e.endDate ?? e.date) >= today);
  const details = selected && linked(selected),
    locked = selected && scheduled(selected);
  function reset() {
    filter('');
    search('');
    range('Active');
    choose('');
    select(undefined);
    setParams({}, { replace: true });
  }
  function setMonth(d: Date) {
    setFocus(d);
    choose('');
    select(undefined);
    setParams({}, { replace: true });
  }
  function showEvent(e: TempleEvent) {
    select(e.id);
    if (agenda) setFocus(e.date);
    setParams({ id: e.id }, { replace: true });
  }
  function save(e: TempleEvent) {
    try {
      setEvents(saveCalendarEvent(e));
      edit(null);
      ask(false);
      reset();
      range(e.cancelled ? 'Cancelled' : 'Active');
      toggle(false);
      choose(keyOf(e.date));
      setFocus(e.date);
      showEvent(e);
      toast.success(e.cancelled ? 'Event cancelled' : 'Event saved');
    } catch {
      toast.error('Unable to save in this browser. Check local storage.');
    }
  }
  function duplicate(e: TempleEvent) {
    const date = addDays(keyOf(e.date) < today ? now : e.date, 1);
    date.setHours(e.date.getHours(), e.date.getMinutes());
    edit({
      ...e,
      id: 'evt-' + crypto.randomUUID(),
      name: e.name + ' (copy)',
      cancelled: false,
      date,
      endDate: e.endDate ? new Date(+date + (+e.endDate - +e.date)) : undefined,
      volunteersAssigned: 0,
    });
  }
  function create() {
    edit(newEvent(day ? focus : keyOf(from) > today ? from : now));
  }
  return (
    <div className="festival planning">
      <header className="fest-head">
        <div>
          <h1>Event management</h1>
          <p>Temple calendar, special hours and volunteer coverage · IST</p>
        </div>
        <div className="fest-actions">
          <Link to="/campaigns" className="fest-btn">
            <Megaphone />
            Campaigns
          </Link>
          <button className="fest-btn primary" onClick={create}>
            <Plus />
            New event
          </button>
        </div>
      </header>
      <div className="plan-stats">
        {[
          {
            label: 'Upcoming events',
            value: upcoming.length,
            Icon: CalendarDays,
            target: 'Active',
          },
          {
            label: 'High attendance',
            value: upcoming.filter(busy).length,
            Icon: UsersRound,
            target: 'High attendance',
          },
          {
            label: 'Needs volunteers',
            value: upcoming.filter((e) => gap(e)).length,
            Icon: Clock,
            target: 'Needs volunteers',
          },
        ].map(({ label, value, Icon, target }) => (
          <button
            key={label}
            onClick={() => {
              reset();
              toggle(true);
              range(target);
            }}
            aria-pressed={agenda && scope === target}
          >
            <Icon />
            <div>
              {label}
              <strong>{value}</strong>
            </div>
            <ChevronRight />
          </button>
        ))}
      </div>
      <div className="planner-tools">
        <div className="plan-switch">
          {['Calendar', 'Agenda'].map((v, i) => (
            <button
              key={v}
              aria-pressed={agenda === !!i}
              onClick={() => {
                toggle(!!i);
                choose('');
                if (scope === 'Past') range('Active');
              }}
            >
              {i ? <List /> : <CalendarDays />}
              {v}
            </button>
          ))}
        </div>
        <label className="plan-search">
          <Search />
          <input
            type="search"
            aria-label="Search events"
            placeholder="Search events or venues"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              choose('');
              toggle(true);
            }}
          />
        </label>
        <select
          aria-label="Event category"
          value={category}
          onChange={(e) => {
            filter(e.target.value);
            choose('');
          }}
        >
          <option value="">All categories</option>
          {Object.entries(eventTypes).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Event filter"
          value={scope}
          onChange={(e) => {
            range(e.target.value);
            choose('');
            if (['Past', 'Cancelled'].includes(e.target.value)) toggle(true);
          }}
        >
          <option value="Active">{agenda ? 'Upcoming' : 'All events'}</option>
          <option>Needs volunteers</option>
          <option>High attendance</option>
          <option>Past</option>
          <option>Cancelled</option>
        </select>
        {(query || category || scope !== 'Active') && (
          <button className="back" onClick={reset}>
            <X />
            Clear
          </button>
        )}
      </div>
      <div className="event-layout">
        <div className="event-main">
          {!agenda && (
            <section className="fest-box calendar">
              <div className="fest-line">
                <h2>{format(focus, 'MMMM yyyy')}</h2>
                <div className="fest-actions">
                  <button
                    className="fest-btn"
                    aria-label="Previous month"
                    onClick={() => setMonth(addMonths(from, -1))}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    className="fest-btn"
                    onClick={() => {
                      reset();
                      setMonth(now);
                      choose(today);
                    }}
                  >
                    Today
                  </button>
                  <button
                    className="fest-btn"
                    aria-label="Next month"
                    onClick={() => setMonth(addMonths(from, 1))}
                  >
                    <ChevronRight />
                  </button>
                </div>
              </div>
              <div className="month-grid">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => (
                  <strong key={w}>{w}</strong>
                ))}
                {days.map((d) => {
                  const key = keyOf(d);
                  const entries = filtered.filter((e) => onDay(e, key));
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        setMonth(d);
                        choose(day === key ? '' : key);
                      }}
                      className={
                        (key === today ? 'today ' : '') +
                        (d.getMonth() !== focus.getMonth() ? 'outside' : '')
                      }
                      aria-label={format(d, 'd MMMM yyyy') + ', ' + entries.length + ' events'}
                      aria-pressed={key === day}
                    >
                      <b>{d.getDate()}</b>
                      {entries.slice(0, 2).map((e) => (
                        <span className={'event-chip ' + e.type} key={e.id} title={e.name}>
                          {e.name}
                        </span>
                      ))}
                      {entries.length > 2 && <small>+{entries.length - 2}</small>}
                    </button>
                  );
                })}
              </div>
              <div className="legend">
                {Object.entries(eventTypes).map(([k, v]) => (
                  <span className={k} key={k}>
                    {v}
                  </span>
                ))}
              </div>
            </section>
          )}
          <section className="fest-box event-list">
            <div className="fest-line">
              <h2>
                {agenda ? 'Event agenda' : day ? format(focus, 'EEEE, d MMMM') : 'This month'}{' '}
                <small>{visible.length}</small>
              </h2>
              {day && !agenda && (
                <button className="back" onClick={() => choose('')}>
                  Show month
                </button>
              )}
            </div>
            {visible.map((e) => (
              <button
                key={e.id}
                className="event-row"
                aria-pressed={selected?.id === e.id}
                onClick={() => {
                  showEvent(e);
                  if (window.innerWidth < 1050)
                    document
                      .getElementById('event-details')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                <img src={cover(e)} alt="" />
                <div>
                  <b>{e.name}</b>
                  <span>{dateLabel(e)}</span>
                </div>
                <span className={'event-chip ' + e.type}>{eventTypes[e.type]}</span>
                {linked(e) && <Megaphone aria-label="Linked campaign" />}
                <ChevronRight />
              </button>
            ))}
            {!visible.length && <p>No events match this view.</p>}
          </section>
        </div>

        <aside className="fest-box event-detail" id="event-details">
          {day && !agenda && visible.length > 1 && (
            <div className="day-picker">
              <label>
                {visible.length} events on {format(focus, 'd MMM')}
                <select
                  aria-label="Events on selected day"
                  value={selected?.id}
                  onChange={(e) => {
                    const row = visible.find((v) => v.id === e.target.value);
                    if (row) showEvent(row);
                  }}
                >
                  {visible.map((e) => (
                    <option key={e.id} value={e.id}>
                      {format(e.date, 'h:mm a')} · {e.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {selected ? (
            <>
              <div
                className="event-cover"
                style={{
                  backgroundImage:
                    'linear-gradient(0deg,#072c24 0%,#092e2355 68%,#0001),url(' +
                    cover(selected) +
                    ')',
                }}
              >
                <span>{selected.cancelled ? 'Cancelled' : eventTypes[selected.type]}</span>
                <h2>{selected.name}</h2>
                <div lang="ta">{selected.nameTA}</div>
              </div>
              <div className="event-body">
                <div className="fest-line">
                  <h3>Event details</h3>
                  <button className="back" onClick={() => duplicate(selected)}>
                    <Copy />
                    Duplicate
                  </button>
                </div>
                <p>
                  <CalendarDays />
                  {dateLabel(selected)}
                </p>
                <p>
                  <MapPin />
                  {selected.venue || 'Azhagan Murugan Temple, Hosur'}
                </p>
                {selected.specialTimings && (
                  <p>
                    <Clock />
                    Temple hours · {clock(selected.specialTimings.open)} –{' '}
                    {clock(selected.specialTimings.close)}
                  </p>
                )}
                <div className="event-description">{selected.description}</div>
                {selected.descriptionTA && (
                  <details>
                    <summary>Tamil description</summary>
                    <p lang="ta">{selected.descriptionTA}</p>
                  </details>
                )}
                <div className="fest-line crowd-info">
                  <b>Expected crowd</b>
                  <span>
                    {selected.expectedCrowd.replace('-', ' ')} · {selected.crowdMultiplier}×
                  </span>
                </div>
                <div className="coverage">
                  <div className="fest-line">
                    <b>Volunteer coverage</b>
                    <b>
                      {selected.volunteersAssigned ?? 0} / {selected.volunteersNeeded ?? 0}
                    </b>
                  </div>
                  <progress
                    value={selected.volunteersAssigned ?? 0}
                    max={selected.volunteersNeeded || 1}
                  />
                  <div className="fest-line">
                    <span>
                      {gap(selected)
                        ? gap(selected) + ' still needed'
                        : selected.volunteersNeeded
                          ? 'Fully assigned'
                          : 'None requested'}
                    </span>
                    {!!gap(selected) && !selected.cancelled && (
                      <button
                        className="back"
                        onClick={() =>
                          save({
                            ...selected,
                            volunteersAssigned:
                              (selected.volunteersAssigned ?? 0) + Math.min(gap(selected), 5),
                          })
                        }
                      >
                        + Assign {Math.min(gap(selected), 5)}
                      </button>
                    )}
                  </div>
                </div>
                {locked && (
                  <p className="event-note">
                    An announcement is scheduled. Cancel it in Campaigns before rescheduling or
                    cancelling this event.
                  </p>
                )}
                <div className="fest-actions">
                  {!selected.cancelled && (
                    <button className="fest-btn" onClick={() => edit(selected)}>
                      <Pencil />
                      Edit event
                    </button>
                  )}
                  {(details || (!selected.cancelled && selected.type !== 'maintenance')) && (
                    <Link
                      className="fest-btn primary"
                      to={details ? '/campaigns?id=' + selected.id : '/campaigns'}
                      state={details ? null : { festival: selected }}
                    >
                      {details ? <Eye /> : <Megaphone />}
                      {details ? 'View campaign' : 'Plan campaign'}
                    </Link>
                  )}
                </div>
                <button className="back danger" disabled={locked} onClick={() => ask(true)}>
                  {selected.cancelled ? 'Restore event' : 'Cancel event'}
                </button>
              </div>
            </>
          ) : (
            <div className="empty-plan">
              <CalendarPlus />
              <h2>{day ? 'No events on this date' : 'No events in this view'}</h2>
              <p>Choose another date or add an event.</p>
              <button className="fest-btn" onClick={create}>
                Create event
              </button>
            </div>
          )}
        </aside>
      </div>
      <Modal
        open={!!editor}
        title={editor && events.some((e) => e.id === editor.id) ? 'Edit event' : 'New event'}
        size="lg"
        onClose={() => edit(null)}
      >
        {editor && (
          <EventEditor
            event={editor}
            events={events}
            save={save}
            locked={scheduled(editor)}
            close={() => edit(null)}
          />
        )}
      </Modal>
      <Modal
        open={confirm}
        title={selected?.cancelled ? 'Restore event' : 'Cancel event'}
        onClose={() => ask(false)}
      >
        {selected && (
          <div className="festival">
            <p>
              {selected.name}{' '}
              {selected.cancelled
                ? 'will return to the calendar.'
                : 'will move to Cancelled. The campaign and its announcement history will be retained.'}
            </p>
            <div className="fest-actions mt-4">
              <button className="fest-btn" onClick={() => ask(false)}>
                Go back
              </button>
              <button
                className="fest-btn primary"
                onClick={() => save({ ...selected, cancelled: !selected.cancelled })}
              >
                Confirm
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
