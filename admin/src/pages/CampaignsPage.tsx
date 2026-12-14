import CampaignEntry from './CampaignEntry';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  CalendarDays,
  Check,
  Clock,
  Copy,
  Eye,
  IndianRupee,
  MapPin,
  Megaphone,
  Pencil,
  Plus,
  Printer,
  Send,
  Trash2,
  ArrowLeft,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatINR, TEMPLE, type TempleEvent, type NotificationChannel } from '@shared/index';
import { Modal } from '@/components/ui';
import { getEvents } from '@/lib/services';
import { useClock } from '@/hooks';
import {
  type Campaign,
  type CampaignStore,
  type Announcement,
  loadCampaigns,
  storageKey,
  announcementText,
  clock,
  dateInIndia,
  festivalDate,
  fromEvent,
  total,
} from '@/lib/campaigns';
import CampaignLibrary from './CampaignLibrary';
import { campaignStatus, eventMismatch, exportBudget } from '@/lib/campaigns';
import { Download } from 'lucide-react';
import { format } from 'date-fns';
import './Planning.css';
import CampaignEditor from './CampaignEditor';
import './CampaignsPage.css';

function Schedule({ campaign: c }: { campaign: Campaign }) {
  return (
    <section className="fest-box">
      <div className="fest-line">
        <h2>
          <Clock />
          Festival programme
        </h2>
        <small>IST</small>
      </div>
      <ol className="programme">
        {c.programme.map((a, i) => (
          <li key={i}>
            <time>{clock(a.time)}</time>
            <div>
              <strong>{a.name}</strong>
              <span>{a.place}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
function Budget({ campaign: c, preview }: { campaign: Campaign; preview: boolean }) {
  const amount = total(c);
  const percent = amount ? Math.min(100, Math.round((100 * c.pledged) / amount)) : 0;
  return (
    <section className="fest-box budget">
      <h2>
        <IndianRupee />
        Estimated budget
      </h2>
      <div className="fest-line budget-top">
        <div>
          <strong>{formatINR(amount)}</strong>
          <p>Total festival cost</p>
        </div>
        {!preview && amount > 0 && (
          <div
            className="pledge-ring"
            style={{ background: 'conic-gradient(#198362 ' + percent + '%,#ece8dd 0)' }}
          >
            <div>
              <b>{percent}%</b>pledged
            </div>
          </div>
        )}
      </div>
      {!preview && (
        <div className="funds">
          <div>
            Pledged<strong>{formatINR(c.pledged)}</strong>
          </div>
          <div>
            {amount < c.pledged ? 'Surplus' : 'Still needed'}
            <strong>{formatINR(Math.abs(amount - c.pledged))}</strong>
          </div>
        </div>
      )}
      <h3>Cost breakdown</h3>
      {c.costs.map((r, i) => (
        <div className="fest-line cost-item" key={i}>
          <div>
            <b>{r.item}</b>
            <span>
              {r.quantity} × {formatINR(r.price)}
            </span>
          </div>
          <strong>{formatINR(r.price * r.quantity)}</strong>
        </div>
      ))}
      <div className="fest-line total">
        <b>Estimated total</b>
        <strong>{formatINR(amount)}</strong>
      </div>
    </section>
  );
}

const timestamp = (at: number) =>
  new Date(at).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }) + ' IST';
function Announce({ campaign, submit }: { campaign: Campaign; submit: (n: Announcement) => void }) {
  const [channel, choose] = useState<NotificationChannel>('in-app');
  const [when, schedule] = useState('');
  const [later, toggle] = useState(false);
  return (
    <form
      className="festival fest-send"
      onSubmit={(e) => {
        e.preventDefault();
        const at = later ? Date.parse(when + ':00+05:30') : Date.now();
        if (!Number.isFinite(at) || (later && at <= Date.now()))
          return toast.error('Choose a future time in India.');
        if (dateInIndia(new Date(at)) > campaign.date)
          return toast.error('Choose a time on or before the festival.');
        submit({
          id: crypto.randomUUID(),
          campaignId: campaign.id,
          title: campaign.name,
          tamil: campaign.tamil,
          body: announcementText(campaign),
          channel,
          at,
        });
      }}
    >
      <p>
        This demo records the announcement in the local notification log. No messages will be sent.
      </p>
      <label>
        Channel
        <select value={channel} onChange={(e) => choose(e.target.value as NotificationChannel)}>
          <option value="in-app">In-app announcement</option>
          <option value="push">Push notification</option>
          <option value="sms">SMS</option>
        </select>
      </label>
      <label>
        Delivery
        <select
          value={later ? 'later' : 'now'}
          onChange={(e) => toggle(e.target.value === 'later')}
        >
          <option value="now">Announce now</option>
          <option value="later">Schedule for later</option>
        </select>
      </label>
      {later && (
        <label>
          Date and time (IST)
          <input
            required
            type="datetime-local"
            min={dateInIndia() + 'T00:00'}
            max={campaign.date + 'T23:59'}
            value={when}
            onChange={(e) => schedule(e.target.value)}
          />
        </label>
      )}
      <div className="message-preview">{announcementText(campaign)}</div>
      <button className="fest-btn primary">
        <Send />
        {later ? 'Schedule announcement' : 'Announce now'} · Demo
      </button>
    </form>
  );
}

export default function CampaignsPage() {
  const [store, update] = useState<CampaignStore | null>(() => {
    try {
      return loadCampaigns();
    } catch {
      return null;
    }
  });
  const [dialog, show] = useState('');
  const [editing, edit] = useState<Campaign | null>(null);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate(),
    location = useLocation();
  const now = useClock();
  const today = dateInIndia(now);
  const preview = params.has('preview');
  const campaigns = store?.campaigns ?? [];
  const current = campaigns.find((c) => c.id === params.get('id'));
  const event = getEvents().find((e) => e.id === current?.id);
  const conflict = current && eventMismatch(current, event);
  const library = !current;
  const notices = store?.notices.filter((n) => n.campaignId === current?.id) ?? [];
  const pending = notices.find((n) => n.at > +now);
  function select(id: string, view = false) {
    setParams(view ? { id, preview: '1' } : { id });
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const event = location.state?.festival as TempleEvent | undefined;
    if (!event) return;
    const existing = store?.campaigns.find((c) => c.id === event.id);
    if (!existing) edit(fromEvent(event));
    navigate('/campaigns?id=' + encodeURIComponent(event.id), { replace: true, state: null });
  }, [location.state, navigate, store]);
  function persist(next: CampaignStore) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      update(next);
      show('');
      return true;
    } catch {
      toast.error('Could not save in this browser. Check local storage.');
      return false;
    }
  }
  if (!store)
    return (
      <section className="fest-box">
        Campaigns could not be loaded. Check browser storage and reload.
      </section>
    );
  function start(event?: TempleEvent) {
    const existing = campaigns.find((c) => c.id === event?.id);
    show('');
    if (existing) select(existing.id);
    else {
      edit(fromEvent(event));
      window.scrollTo(0, 0);
    }
  }
  function duplicate(c: Campaign) {
    edit({ ...c, id: crypto.randomUUID(), name: c.name + ' (copy)', date: '', pledged: 0 });
    window.scrollTo(0, 0);
  }
  if (editing)
    return (
      <CampaignEditor
        initial={editing}
        cancel={() => {
          edit(null);
          if (!current) setParams({});
        }}
        save={(draft) => {
          if (!draft.entry.trim() && !draft.entryOptions?.length)
            return toast.error('Add entry instructions or an entry type.');
          if (!draft.message.trim()) return toast.error('Enter an announcement.');
          const list = campaigns.some((c) => c.id === draft.id)
            ? campaigns.map((c) => (c.id === draft.id ? draft : c))
            : [draft, ...campaigns];
          if (persist({ ...store, campaigns: list })) {
            edit(null);
            select(draft.id);
            toast.success('Campaign saved on this device');
          }
        }}
      />
    );
  const expired = !!current && current.date < today;
  const status = conflict ? 'Review needed' : current ? campaignStatus(current, notices, now) : '';
  const add = (
    <button className="fest-btn primary" onClick={() => show('New campaign')}>
      <Plus />
      New campaign
    </button>
  );
  const send = (
    <button
      className="fest-btn primary"
      disabled={expired || !!pending || conflict}
      onClick={() => show('Announce festival')}
    >
      <Megaphone />
      {pending ? 'Scheduled' : expired ? 'Festival ended' : 'Announce'}
    </button>
  );
  const days = current ? Math.round((Date.parse(current.date) - Date.parse(today)) / 86400000) : 0;
  return (
    <div className={'festival ' + (preview ? 'fest-preview' : '')}>
      <header className="fest-head">
        {preview && current ? (
          <>
            <button className="back" onClick={() => select(current.id)}>
              <ArrowLeft />
              Back to campaigns
            </button>
            <div className="fest-actions">
              <button
                className="fest-btn"
                disabled={conflict}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(announcementText(current));
                    toast.success('Announcement copied');
                  } catch {
                    show('Copy announcement');
                  }
                }}
              >
                <Copy />
                Copy text
              </button>
              <button className="fest-btn" disabled={conflict} onClick={() => window.print()}>
                <Printer />
                Print / PDF
              </button>
              {send}
            </div>
          </>
        ) : (
          <>
            <div>
              {!library && (
                <button className="back" onClick={() => setParams({})}>
                  <ArrowLeft />
                  All campaigns
                </button>
              )}
              <h1>{library ? 'Festival campaigns' : 'Campaign details'}</h1>
              {library && <p>Manage festival programmes, funding and devotee announcements.</p>}
            </div>
            <div className="fest-actions">
              <Link className="fest-btn" to="/events">
                <CalendarDays />
                Event calendar
              </Link>
              {add}
            </div>
          </>
        )}
      </header>
      {!current ? (
        <CampaignLibrary store={store} view={select} start={start} now={now} copy={duplicate} />
      ) : (
        <>
          {!preview && (
            <div className="fest-toolbar">
              <select
                aria-label="Select campaign"
                value={current.id}
                onChange={(e) => select(e.target.value)}
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {festivalDate(c).split(', ')[1]}
                  </option>
                ))}
              </select>
              <div className="fest-actions">
                <button
                  className="fest-btn"
                  aria-label="Edit campaign"
                  disabled={!!pending}
                  onClick={() => {
                    edit(current);
                    window.scrollTo(0, 0);
                  }}
                >
                  <Pencil />
                  <span>
                    Edit<span className="long-label"> campaign</span>
                  </span>
                </button>
                <button
                  className="fest-btn"
                  aria-label="Devotee preview"
                  onClick={() => select(current.id, true)}
                >
                  <Eye />
                  <span>
                    <span className="long-label">Devotee </span>preview
                  </span>
                </button>
                {send}
              </div>
            </div>
          )}
          {!preview && (
            <div className="campaign-utilities">
              {event && (
                <Link className="back" to={'/events?id=' + event.id}>
                  <CalendarDays />
                  View event
                </Link>
              )}
              <button className="back" onClick={() => duplicate(current)}>
                <Copy />
                Duplicate
              </button>
              <button className="back" onClick={() => exportBudget(current)}>
                <Download />
                Budget CSV
              </button>
            </div>
          )}
          {conflict && preview && (
            <div className="scheduled">
              This event has changed. Return to the campaign to review it before sharing.
            </div>
          )}
          {conflict && event && !preview && (
            <div className="fest-line scheduled">
              {event.cancelled
                ? 'This event is cancelled. Restore it in Events to enable announcements.'
                : 'The calendar date has changed to ' +
                  format(event.date, 'd MMM yyyy') +
                  '. Review the programme before announcing.'}
              {!event.cancelled && !pending && (
                <button
                  className="fest-btn"
                  onClick={() => edit({ ...current, date: format(event.date, 'yyyy-MM-dd') })}
                >
                  Review new date
                </button>
              )}
            </div>
          )}
          {!preview && pending && (
            <div className="fest-line scheduled">
              <span>Scheduled for {timestamp(pending.at)} · Cancel to edit this campaign.</span>
              <button className="fest-btn" onClick={() => show('Cancel schedule')}>
                Cancel schedule
              </button>
            </div>
          )}
          <div className="fest-layout">
            <div className="fest-column">
              <section className="fest-box fest-story">
                <div
                  className="fest-hero"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg,rgba(5,37,28,.99),rgba(5,37,28,.92) 30%,rgba(5,37,28,.08) 90%),url(/images/events/' +
                      current.cover +
                      '.jpg)',
                  }}
                >
                  <div className="fest-flags">
                    {!preview && <span>{status}</span>}
                    {current.sample && <span>Sample plan</span>}
                  </div>
                  <h2>{current.name}</h2>
                  {current.tamil && <p lang="ta">{current.tamil}</p>}
                  <div>
                    <CalendarDays />
                    {festivalDate(current)}
                  </div>
                  <div>
                    <MapPin />
                    {TEMPLE.name}, Hosur
                  </div>
                  {!preview && days >= 0 && (
                    <b className="countdown">
                      {days ? days + ' day' + (days === 1 ? '' : 's') + ' to go' : 'Today'}
                    </b>
                  )}
                </div>
                <div className="fest-intro">
                  <p>{current.message}</p>
                  <CampaignEntry
                    key={current.id}
                    campaign={current}
                    onChange={
                      preview || pending
                        ? undefined
                        : (entryOptions) => {
                            const campaigns = store.campaigns.map((c) =>
                              c.id === current.id ? { ...c, entryOptions } : c,
                            );
                            if (persist({ ...store, campaigns }))
                              toast.success('Entry options saved');
                          }
                    }
                  />
                </div>
              </section>
              <Schedule campaign={current} />
            </div>
            <div className="fest-column">
              <Budget campaign={current} preview={preview} />
              {preview ? (
                <section className="fest-box">
                  <h2>Plan your visit</h2>
                  <p>
                    {TEMPLE.address.line1}, {TEMPLE.address.line2} · {TEMPLE.address.pincode}
                  </p>
                  <a href={'tel:' + TEMPLE.phone}>{TEMPLE.phone}</a>
                </section>
              ) : (
                <section className="fest-box">
                  <h2>
                    <Megaphone />
                    Announcements
                  </h2>
                  {!notices.length && (
                    <p>Preview the invitation before sending or scheduling a demo announcement.</p>
                  )}
                  {notices.map((n) => (
                    <div className="notice" key={n.id}>
                      <Check />
                      <div>
                        <b>
                          {n.at > +now ? 'Scheduled' : 'Announced'} · {n.channel}
                        </b>
                        <p>{timestamp(n.at)}</p>
                      </div>
                    </div>
                  ))}
                  <small>Demo only · Saved in this browser</small>
                </section>
              )}
            </div>
          </div>
          {!preview && !notices.length && (
            <button className="back danger" onClick={() => show('Delete draft')}>
              <Trash2 />
              Delete draft
            </button>
          )}
        </>
      )}
      <Modal open={!!dialog} title={dialog} onClose={() => show('')}>
        {dialog === 'New campaign' && (
          <div className="festival fest-picker">
            <button className="fest-btn primary" onClick={() => start()}>
              <Plus />
              Start from scratch
            </button>
            <h3>From the event calendar</h3>
            {getEvents()
              .filter(
                (e) =>
                  !e.cancelled &&
                  e.type !== 'maintenance' &&
                  e.date >= new Date(today + 'T00:00:00'),
              )
              .map((e) => (
                <button key={e.id} onClick={() => start(e)}>
                  <div>
                    <strong>{e.name}</strong>
                    <p>
                      {e.date.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  {campaigns.some((c) => c.id === e.id) ? 'Open' : <Plus />}
                </button>
              ))}
          </div>
        )}
        {dialog === 'Announce festival' && current && (
          <Announce
            campaign={current}
            submit={(n) => {
              if (persist({ ...store, notices: [n, ...store.notices] })) {
                select(current.id);
                toast.success('Demo announcement saved');
              }
            }}
          />
        )}
        {dialog === 'Copy announcement' && current && (
          <textarea
            className="w-full"
            readOnly
            rows={14}
            onFocus={(e) => e.target.select()}
            value={announcementText(current)}
          />
        )}
        {dialog === 'Cancel schedule' && pending && (
          <button
            className="fest-btn primary"
            onClick={() =>
              persist({ ...store, notices: store.notices.filter((n) => n.id !== pending.id) })
            }
          >
            Cancel {timestamp(pending.at)} announcement
          </button>
        )}
        {dialog === 'Delete draft' && current && (
          <div className="festival">
            <p>Delete the draft for {current.name}? This cannot be undone.</p>
            <button
              className="fest-btn danger"
              onClick={() => {
                if (persist({ ...store, campaigns: campaigns.filter((c) => c.id !== current.id) }))
                  setParams({});
              }}
            >
              Delete draft
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
